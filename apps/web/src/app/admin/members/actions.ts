"use server";

import { revalidatePath } from "next/cache";
import type { Plan } from "@dkc/entitlements";
import { writeEntitlement } from "@/lib/billing";
import { getSession, isAdmin } from "@/lib/session";

async function assertAdmin() {
  const session = await getSession();
  if (!(await isAdmin(session))) throw new Error("forbidden");
  return session;
}

/**
 * 手で権限を付ける。
 *
 * 創業会員、既存の有料ユーザーの引き継ぎ、返金対応中の据え置き、法人の試用など、
 * 決済とは別の理由で権限を持たせたい場面は必ず出る。
 * source を manual にしておくと、以後 Stripe の webhook がこの行を書き換えない。
 */
export async function grantPlan(formData: FormData): Promise<void> {
  const session = await assertAdmin();
  const userId = String(formData.get("user_id") ?? "");
  const plan = String(formData.get("plan") ?? "member") as Plan;
  const note = String(formData.get("note") ?? "");
  const months = Number(formData.get("months") ?? 12);
  if (!userId) return;

  const until = new Date();
  until.setMonth(until.getMonth() + months);

  await writeEntitlement({
    userId,
    actor: `admin:${session?.email ?? "unknown"}`,
    action: "grant",
    plan,
    status: "active",
    source: "manual",
    currentPeriodEnd: until.toISOString(),
    cancelAtPeriodEnd: false,
    pausedUntil: null,
    note: note || null,
    detail: { months },
  });

  revalidatePath("/admin/members");
}

/** 手で付けた権限を外す。決済由来の権限はここでは触らない */
export async function revokePlan(formData: FormData): Promise<void> {
  const session = await assertAdmin();
  const userId = String(formData.get("user_id") ?? "");
  if (!userId) return;

  await writeEntitlement({
    userId,
    actor: `admin:${session?.email ?? "unknown"}`,
    action: "revoke",
    plan: "free",
    status: "canceled",
    source: "manual",
    note: String(formData.get("note") ?? "") || null,
  });

  revalidatePath("/admin/members");
}
