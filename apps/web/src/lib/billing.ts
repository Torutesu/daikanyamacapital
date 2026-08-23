import { cookies } from "next/headers";
import { hasSupabase, serviceClient } from "@dkc/db";
import { PLAN_DEFINITIONS, type EntitlementStatus, type Plan } from "@dkc/entitlements";

/**
 * 課金の状態。
 *
 * entitlements テーブルが唯一の真実源で、Stripe はそこへ書き写す入力のひとつでしかない。
 * 手で付けた権限（創業会員、既存有料ユーザーの引き継ぎ）も同じテーブルに入る。
 */
export type BillingSource = "stripe" | "manual" | "grandfathered";

export type BillingState = {
  plan: Plan;
  status: EntitlementStatus;
  source: BillingSource;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  pausedUntil: string | null;
  stripeSubscriptionId: string | null;
  note: string | null;
};

export const EMPTY_BILLING: BillingState = {
  plan: "free",
  status: "active",
  source: "stripe",
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  pausedUntil: null,
  stripeSubscriptionId: null,
  note: null,
};

// ------------------------------------------------------------------
// 開発時のスタブ
//   Stripe と Supabase が無くても課金導線を一通り触れるようにする。
//   本番では hasSupabase が true になるのでここは通らない。
// ------------------------------------------------------------------
const DEV_COOKIE = "dkc_dev_billing";

export async function readDevBilling(): Promise<BillingState | null> {
  if (hasSupabase) return null;
  const jar = await cookies();
  const raw = jar.get(DEV_COOKIE)?.value;
  const legacyPlan = jar.get("dkc_dev_plan")?.value as Plan | undefined;

  if (!raw) {
    if (!legacyPlan) return null;
    return { ...EMPTY_BILLING, plan: legacyPlan };
  }
  try {
    return { ...EMPTY_BILLING, ...(JSON.parse(raw) as Partial<BillingState>) };
  } catch {
    return null;
  }
}

export async function writeDevBilling(patch: Partial<BillingState>): Promise<void> {
  const current = (await readDevBilling()) ?? EMPTY_BILLING;
  const next = { ...current, ...patch };
  const jar = await cookies();
  jar.set(DEV_COOKIE, JSON.stringify(next), { path: "/", maxAge: 60 * 60 * 24 * 30 });
}

// ------------------------------------------------------------------
// 読み出し
// ------------------------------------------------------------------
export async function readBillingState(userId: string): Promise<BillingState> {
  const dev = await readDevBilling();
  if (dev) return dev;
  if (!hasSupabase) return EMPTY_BILLING;

  const { data } = await serviceClient()
    .from("entitlements")
    .select("plan, status, source, current_period_end, cancel_at_period_end, paused_until, stripe_subscription_id, note")
    .eq("user_id", userId)
    .maybeSingle();

  if (!data) return EMPTY_BILLING;
  return {
    plan: data.plan as Plan,
    status: data.status as EntitlementStatus,
    source: (data.source ?? "stripe") as BillingSource,
    currentPeriodEnd: data.current_period_end,
    cancelAtPeriodEnd: Boolean(data.cancel_at_period_end),
    pausedUntil: data.paused_until,
    stripeSubscriptionId: data.stripe_subscription_id,
    note: data.note,
  };
}

// ------------------------------------------------------------------
// 書き込み — entitlements に触るのはこの関数だけ
// ------------------------------------------------------------------
export type WriteInput = {
  userId: string;
  actor: string;                 // 'stripe' | 'admin:<email>' | 'system'
  action: string;                // grant | revoke | pause | resume | cancel | change_plan | payment_failed
  plan?: Plan;
  status?: EntitlementStatus;
  source?: BillingSource;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  pausedUntil?: string | null;
  stripeSubscriptionId?: string | null;
  note?: string | null;
  detail?: Record<string, unknown>;
};

/**
 * 手で付けた権限を Stripe に消させない。
 *
 * 創業会員の永年価格や、既存有料ユーザーへの引き継ぎ付与は manual / grandfathered で入る。
 * その人の Stripe 側で解約が起きても、権限は運営が外すまで残す。
 * ここを守らないと「返金対応の途中で権限が消える」類の事故が必ず起きる。
 */
export async function writeEntitlement(input: WriteInput): Promise<{ applied: boolean; reason?: string }> {
  if (!hasSupabase) {
    await writeDevBilling({
      ...(input.plan !== undefined && { plan: input.plan }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.source !== undefined && { source: input.source }),
      ...(input.cancelAtPeriodEnd !== undefined && { cancelAtPeriodEnd: input.cancelAtPeriodEnd }),
      ...(input.pausedUntil !== undefined && { pausedUntil: input.pausedUntil }),
      ...(input.currentPeriodEnd !== undefined && { currentPeriodEnd: input.currentPeriodEnd }),
    });
    return { applied: true };
  }

  const db = serviceClient();
  const before = await readBillingState(input.userId);

  if (input.actor === "stripe" && (before.source === "manual" || before.source === "grandfathered")) {
    await db.from("entitlement_audit").insert({
      user_id: input.userId, actor: input.actor, action: `${input.action}:ignored`,
      from_plan: before.plan, to_plan: input.plan ?? before.plan,
      from_status: before.status, to_status: input.status ?? before.status,
      detail: { reason: "manual grant takes precedence", ...(input.detail ?? {}) },
    });
    return { applied: false, reason: "manual_grant_wins" };
  }

  const plan = input.plan ?? before.plan;
  const def = PLAN_DEFINITIONS[plan];

  await db.from("entitlements").upsert({
    user_id: input.userId,
    plan,
    status: input.status ?? before.status,
    features: def.features,
    source: input.source ?? before.source,
    current_period_end: input.currentPeriodEnd ?? before.currentPeriodEnd,
    cancel_at_period_end: input.cancelAtPeriodEnd ?? before.cancelAtPeriodEnd,
    paused_until: input.pausedUntil !== undefined ? input.pausedUntil : before.pausedUntil,
    stripe_subscription_id: input.stripeSubscriptionId ?? before.stripeSubscriptionId,
    note: input.note !== undefined ? input.note : before.note,
    granted_by: input.actor,
    updated_at: new Date().toISOString(),
  });

  await db.from("entitlement_audit").insert({
    user_id: input.userId, actor: input.actor, action: input.action,
    from_plan: before.plan, to_plan: plan,
    from_status: before.status, to_status: input.status ?? before.status,
    detail: input.detail ?? {},
  });

  return { applied: true };
}

/** Stripe のサブスク状態を、こちらの status に写す */
export function mapStripeStatus(status: string): EntitlementStatus {
  if (status === "active" || status === "trialing") return "active";
  // 支払い失敗で即座に切らない。past_due は features を維持する
  if (status === "past_due" || status === "unpaid") return "past_due";
  if (status === "paused") return "paused";
  return "canceled";
}
