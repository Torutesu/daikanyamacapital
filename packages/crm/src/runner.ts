import { serviceClient } from "@dkc/db";
import { resolveSender } from "./email";
import { findSequence, render, type Locale, type SequenceContext } from "./sequences";

/**
 * シーケンスの実行。1時間ごとに叩かれる想定。
 *
 * 守っているのは4つだけ。ここを緩めると配信は必ず嫌われる。
 *   1. 配信停止した人には絶対に送らない
 *   2. 1人あたり1日1通まで（複数シーケンスが同時に走っても）
 *   3. 静穏時間（JST 21:00〜07:00）には送らず、翌朝に回す
 *   4. 同じ手紙は二度送らない（messages_sent の unique 制約が最後の砦）
 */

const MAX_PER_RUN = 200;
const QUIET_START_JST = 21;
const QUIET_END_JST = 7;

function jstHour(d: Date): number {
  return (d.getUTCHours() + 9) % 24;
}

/** 静穏時間なら、翌朝 7:00 JST に回した時刻を返す */
function nextSendableTime(now: Date): Date | null {
  const hour = jstHour(now);
  if (hour >= QUIET_END_JST && hour < QUIET_START_JST) return null;
  const next = new Date(now);
  next.setUTCHours(QUIET_END_JST - 9 < 0 ? QUIET_END_JST + 15 : QUIET_END_JST - 9, 0, 0, 0);
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}

export type TickResult = { sent: number; deferred: number; skipped: number; errors: string[] };

export async function runCrmTick(baseUrl: string, now = new Date()): Promise<TickResult> {
  const db = serviceClient();
  const sender = resolveSender();
  const result: TickResult = { sent: 0, deferred: 0, skipped: 0, errors: [] };

  const { data: due } = await db
    .from("sequence_enrollments")
    .select("id, contact_id, sequence_key, step_index, contacts!inner(id, email, locale, unsubscribed_at, last_email_at)")
    .eq("status", "active")
    .lte("next_run_at", now.toISOString())
    .limit(MAX_PER_RUN);

  for (const row of due ?? []) {
    const contact = (row as unknown as { contacts: {
      id: string; email: string; locale: Locale;
      unsubscribed_at: string | null; last_email_at: string | null;
    } }).contacts;

    // 1. 配信停止
    if (contact.unsubscribed_at) {
      await db.from("sequence_enrollments")
        .update({ status: "stopped", stopped_reason: "unsubscribed" }).eq("id", row.id);
      result.skipped++;
      continue;
    }

    // 2. 1日1通
    if (contact.last_email_at) {
      const hours = (now.getTime() - new Date(contact.last_email_at).getTime()) / 3_600_000;
      if (hours < 24) {
        await db.from("sequence_enrollments")
          .update({ next_run_at: new Date(now.getTime() + 3_600_000 * (24 - hours)).toISOString() })
          .eq("id", row.id);
        result.deferred++;
        continue;
      }
    }

    // 3. 静穏時間
    const deferTo = nextSendableTime(now);
    if (deferTo) {
      await db.from("sequence_enrollments")
        .update({ next_run_at: deferTo.toISOString() }).eq("id", row.id);
      result.deferred++;
      continue;
    }

    const sequence = findSequence(row.sequence_key);
    const step = sequence?.steps[row.step_index];
    if (!sequence || !step) {
      await db.from("sequence_enrollments")
        .update({ status: "completed" }).eq("id", row.id);
      continue;
    }

    const unsubscribeUrl = `${baseUrl}/api/unsubscribe?c=${contact.id}`;
    const ctx: SequenceContext = {
      email: contact.email,
      locale: contact.locale,
      vars: {
        unsubscribe_url: unsubscribeUrl,
        pricing_url: `${baseUrl}/${contact.locale}/pricing`,
        preferences_url: `${baseUrl}/${contact.locale}/account`,
      },
    };

    // 4. 二度送らない — 先に台帳へ書き、unique 衝突なら送信しない
    const { error: ledgerError } = await db.from("messages_sent").insert({
      contact_id: contact.id,
      sequence_key: sequence.key,
      step_key: step.key,
    });
    if (ledgerError) {
      await advance(db, row.id, row.step_index, sequence.steps.length, now, sequence.steps[row.step_index + 1]?.delayHours);
      result.skipped++;
      continue;
    }

    const sent = await sender.send({
      to: contact.email,
      subject: render(step.subject[contact.locale], ctx),
      text: render(step.body[contact.locale], ctx),
      unsubscribeUrl,
    });

    if (!sent.ok) {
      result.errors.push(`${contact.email}/${sequence.key}/${step.key}: ${sent.error}`);
      await db.from("messages_sent").delete()
        .match({ contact_id: contact.id, sequence_key: sequence.key, step_key: step.key });
      continue;
    }

    await db.from("contacts").update({ last_email_at: now.toISOString() }).eq("id", contact.id);
    await advance(db, row.id, row.step_index, sequence.steps.length, now, sequence.steps[row.step_index + 1]?.delayHours);
    result.sent++;
  }

  return result;
}

async function advance(
  db: ReturnType<typeof serviceClient>,
  enrollmentId: string,
  stepIndex: number,
  totalSteps: number,
  now: Date,
  nextDelayHours: number | undefined,
) {
  const next = stepIndex + 1;
  if (next >= totalSteps || nextDelayHours === undefined) {
    await db.from("sequence_enrollments").update({ status: "completed" }).eq("id", enrollmentId);
    return;
  }
  await db.from("sequence_enrollments").update({
    step_index: next,
    next_run_at: new Date(now.getTime() + nextDelayHours * 3_600_000).toISOString(),
  }).eq("id", enrollmentId);
}

/** イベント発生時に呼ぶ。目的を達したシーケンスは止め、対象のシーケンスへ登録する */
export async function onEvent(email: string, eventName: string, now = new Date()): Promise<void> {
  const db = serviceClient();
  const { data: contact } = await db.from("contacts").select("id").eq("email", email).maybeSingle();
  if (!contact) return;

  const { SEQUENCES } = await import("./sequences");

  for (const sequence of SEQUENCES) {
    if (sequence.stopOn.includes(eventName)) {
      await db.from("sequence_enrollments")
        .update({ status: "stopped", stopped_reason: eventName })
        .eq("contact_id", contact.id).eq("sequence_key", sequence.key).eq("status", "active");
    }

    if (sequence.trigger.kind === "event" && sequence.trigger.event === eventName) {
      // minCount / withinDays は events テーブルを数えて判定する
      if (sequence.trigger.minCount && sequence.trigger.minCount > 1) {
        const since = new Date(
          now.getTime() - (sequence.trigger.withinDays ?? 14) * 86_400_000,
        ).toISOString();
        const { count } = await db.from("events").select("id", { count: "exact", head: true })
          .eq("name", eventName).gte("ts", since);
        if ((count ?? 0) < sequence.trigger.minCount) continue;
      }
      await db.from("sequence_enrollments").upsert(
        {
          contact_id: contact.id,
          sequence_key: sequence.key,
          step_index: 0,
          next_run_at: new Date(now.getTime() + sequence.steps[0]!.delayHours * 3_600_000).toISOString(),
          status: "active",
        },
        { onConflict: "contact_id,sequence_key", ignoreDuplicates: true },
      );
    }
  }
}
