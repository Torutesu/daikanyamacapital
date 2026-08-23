import { hasSupabase, serviceClient } from "@dkc/db";
import { onEvent } from "@dkc/crm";
import { PLAN_DEFINITIONS } from "@dkc/entitlements";
import { track } from "./analytics";

/**
 * 初回ログイン時に一度だけ通る道。
 *
 * 会員（app_users）・連絡先（contacts）・権限（entitlements の free 行）を揃え、
 * ようこそシーケンスに入れる。ここを通っていない人が現れると、
 * 「登録したのにメールが来ない」「権限の行が無い」という形で必ず後から効いてくる。
 */
export async function ensureUserRecords(input: {
  userId: string;
  email: string;
  locale: "ja" | "en";
  src?: string | null;
  campaign?: string | null;
}): Promise<{ created: boolean }> {
  if (!hasSupabase) return { created: false };

  const db = serviceClient();
  const { data: existing } = await db
    .from("app_users").select("id").eq("id", input.userId).maybeSingle();
  if (existing) return { created: false };

  await db.from("app_users").insert({
    id: input.userId, email: input.email, locale: input.locale,
  });

  // 無料の権限行を先に作る。行が無い状態を「権限なし」と読み替える実装にしない
  await db.from("entitlements").insert({
    user_id: input.userId,
    plan: "free",
    status: "active",
    features: PLAN_DEFINITIONS.free.features,
    source: "stripe",
    granted_by: "system",
  });

  await db.from("contacts").upsert(
    {
      email: input.email,
      user_id: input.userId,
      locale: input.locale,
      src: input.src ?? null,
      campaign: input.campaign ?? null,
      stage: "subscriber",
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  );

  await track({
    name: "signup", userId: input.userId, locale: input.locale,
    src: input.src ?? null, campaign: input.campaign ?? null,
  });

  // ようこそ4通に入れる。stopOn: subscribe なので課金した時点で止まる
  await onEvent(input.email, "signup");

  return { created: true };
}

/** ログインのたびに最終接触を更新する。休眠の判定に使う */
export async function touchContact(email: string): Promise<void> {
  if (!hasSupabase) return;
  await serviceClient().from("contacts")
    .update({ last_seen_at: new Date().toISOString() }).eq("email", email);
}
