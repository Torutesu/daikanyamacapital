import { hasSupabase, serviceClient } from "@dkc/db";
import {
  ANONYMOUS, PLAN_DEFINITIONS, buildEntitlement, type Entitlement,
} from "@dkc/entitlements";
import { readBillingState } from "./billing";
import { getSession, type Session } from "./session";

/**
 * 権限の解決はこの1関数だけ。
 * 記事サイトも会員ページも管理画面も、Stripe を直接見に行かない。
 */
export async function currentEntitlement(session?: Session): Promise<Entitlement> {
  const s = session === undefined ? await getSession() : session;
  if (!s) return ANONYMOUS;

  if (!hasSupabase) {
    // 開発時は課金状態のスタブから組む。一時停止や解約予定の見え方もここで再現される
    const billing = await readBillingState(s.userId);
    const def = PLAN_DEFINITIONS[billing.plan];
    return {
      userId: s.userId,
      plan: billing.plan,
      status: billing.status,
      features: def.features,
      quotas: Object.fromEntries(Object.entries(def.quotas).map(([k, v]) => [k, { ...v, used: 0 }])),
      expiresAt: billing.currentPeriodEnd,
      cacheTtl: 60,
    };
  }

  const { data } = await serviceClient()
    .from("entitlements")
    .select("user_id, plan, status, features, quotas, current_period_end")
    .eq("user_id", s.userId)
    .maybeSingle();

  if (!data) return { ...ANONYMOUS, userId: s.userId };
  return buildEntitlement(data);
}
