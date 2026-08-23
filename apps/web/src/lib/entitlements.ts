import { hasSupabase, serviceClient } from "@dkc/db";
import {
  ANONYMOUS, PLAN_DEFINITIONS, buildEntitlement, type Entitlement, type Plan,
} from "@dkc/entitlements";
import { devPlanOverride, getSession, type Session } from "./session";

/**
 * 権限の解決はこの1関数だけ。
 * 記事サイトも会員ページも管理画面も、Stripe を直接見に行かない。
 */
export async function currentEntitlement(session?: Session): Promise<Entitlement> {
  const s = session === undefined ? await getSession() : session;
  if (!s) return ANONYMOUS;

  if (!hasSupabase) {
    const plan: Plan = (await devPlanOverride()) ?? "free";
    const def = PLAN_DEFINITIONS[plan];
    return {
      userId: s.userId,
      plan,
      status: "active",
      features: def.features,
      quotas: Object.fromEntries(
        Object.entries(def.quotas).map(([k, v]) => [k, { ...v, used: 0 }]),
      ),
      expiresAt: null,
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
