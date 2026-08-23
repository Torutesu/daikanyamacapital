"use server";

import { revalidatePath } from "next/cache";
import { PLANS, type Plan } from "@dkc/entitlements";
import { readBillingState, writeEntitlement } from "@/lib/billing";
import { getSession } from "@/lib/session";
import { isStripeConfigured, priceIdFor, stripe } from "@/lib/stripe";
import { track } from "@/lib/analytics";

/** 一時停止の上限。これ以上長いと戻ってこない */
const MAX_PAUSE_MONTHS = 3;

async function requireUser() {
  const session = await getSession();
  if (!session) throw new Error("unauthorized");
  return session;
}

/**
 * 一時停止。
 *
 * 解約フローで解約より先に出す。実測で解約の3〜4割はここに流れる。
 * 停止中も features は落とさない（戻ってきてほしいので）。請求だけ止める。
 */
export async function pauseSubscription(formData: FormData): Promise<void> {
  const session = await requireUser();
  const months = Math.min(MAX_PAUSE_MONTHS, Math.max(1, Number(formData.get("months") ?? 1)));
  const resumesAt = new Date();
  resumesAt.setMonth(resumesAt.getMonth() + months);

  const state = await readBillingState(session.userId);

  if (isStripeConfigured && state.stripeSubscriptionId) {
    await stripe().subscriptions.update(state.stripeSubscriptionId, {
      pause_collection: { behavior: "void", resumes_at: Math.floor(resumesAt.getTime() / 1000) },
    });
  }

  await writeEntitlement({
    userId: session.userId,
    actor: `user:${session.email}`,
    action: "pause",
    status: "paused",
    pausedUntil: resumesAt.toISOString(),
    detail: { months },
  });

  revalidatePath("/[locale]/account", "page");
}

export async function resumeSubscription(): Promise<void> {
  const session = await requireUser();
  const state = await readBillingState(session.userId);

  if (isStripeConfigured && state.stripeSubscriptionId) {
    await stripe().subscriptions.update(state.stripeSubscriptionId, { pause_collection: null });
  }

  await writeEntitlement({
    userId: session.userId,
    actor: `user:${session.email}`,
    action: "resume",
    status: "active",
    pausedUntil: null,
  });

  revalidatePath("/[locale]/account", "page");
}

/**
 * 解約。期間の終わりまでは使えるようにする（即時に締め出さない）。
 * 取り消し（解約の撤回）も同じ経路で戻せる。
 */
export async function cancelSubscription(formData: FormData): Promise<void> {
  const session = await requireUser();
  const reason = String(formData.get("reason") ?? "");
  const state = await readBillingState(session.userId);

  if (isStripeConfigured && state.stripeSubscriptionId) {
    await stripe().subscriptions.update(state.stripeSubscriptionId, {
      cancel_at_period_end: true,
      cancellation_details: { comment: reason.slice(0, 480) },
    });
  }

  await writeEntitlement({
    userId: session.userId,
    actor: `user:${session.email}`,
    action: "cancel",
    cancelAtPeriodEnd: true,
    detail: { reason },
  });

  await track({ name: "churn", userId: session.userId, props: { reason, plan: state.plan } });
  revalidatePath("/[locale]/account", "page");
}

export async function uncancelSubscription(): Promise<void> {
  const session = await requireUser();
  const state = await readBillingState(session.userId);

  if (isStripeConfigured && state.stripeSubscriptionId) {
    await stripe().subscriptions.update(state.stripeSubscriptionId, { cancel_at_period_end: false });
  }

  await writeEntitlement({
    userId: session.userId,
    actor: `user:${session.email}`,
    action: "uncancel",
    cancelAtPeriodEnd: false,
  });

  revalidatePath("/[locale]/account", "page");
}

/**
 * プラン変更。
 * 上位への変更は即時・日割りで課金し、下位への変更は期間の終わりから適用する。
 * 下位変更を即時にすると「払った分を使い切る前に減る」ことになり、必ず苦情になる。
 */
export async function changePlan(formData: FormData): Promise<void> {
  const session = await requireUser();
  const next = String(formData.get("plan") ?? "") as Plan;
  const locale = String(formData.get("locale") ?? "ja");
  if (!(PLANS as readonly string[]).includes(next)) return;

  const state = await readBillingState(session.userId);
  const rank: Record<Plan, number> = { free: 0, member: 1, all_access: 2, team: 3 };
  const isUpgrade = rank[next] > rank[state.plan];

  if (isStripeConfigured && state.stripeSubscriptionId) {
    const priceId = await priceIdFor(next, locale === "ja" ? "jpy" : "usd");
    if (!priceId) return;
    const sub = await stripe().subscriptions.retrieve(state.stripeSubscriptionId);
    const item = sub.items.data[0];
    if (!item) return;

    await stripe().subscriptions.update(state.stripeSubscriptionId, {
      items: [{ id: item.id, price: priceId }],
      proration_behavior: isUpgrade ? "always_invoice" : "none",
      ...(isUpgrade ? {} : { billing_cycle_anchor: "unchanged" }),
      metadata: { plan: next, user_id: session.userId },
    });
  }

  await writeEntitlement({
    userId: session.userId,
    actor: `user:${session.email}`,
    action: "change_plan",
    // 下位への変更は期間終了まで現行プランのまま。Stripe 側の更新で切り替わる
    ...(isUpgrade ? { plan: next } : {}),
    detail: { from: state.plan, to: next, immediate: isUpgrade },
  });

  revalidatePath("/[locale]/account", "page");
}

/** 開発時に鍵なしで挙動を見るための入口。Supabase が繋がっていれば通らない */
export async function devSetPlan(formData: FormData): Promise<void> {
  const plan = String(formData.get("plan") ?? "member") as Plan;
  await writeEntitlement({
    userId: "dev-user", actor: "system", action: "grant",
    plan, status: "active", source: "manual", cancelAtPeriodEnd: false, pausedUntil: null,
    currentPeriodEnd: new Date(Date.now() + 365 * 86_400_000).toISOString(),
  });
  revalidatePath("/[locale]/account", "page");
}
