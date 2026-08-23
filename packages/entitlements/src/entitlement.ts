import { PLAN_DEFINITIONS, type Feature, type Plan, type EntitlementStatus, type Quota } from "./plans";

export type Entitlement = {
  userId: string;
  plan: Plan;
  status: EntitlementStatus;
  features: Feature[];
  quotas: Record<string, Quota>;
  team?: { orgId: string; role: "owner" | "admin" | "member" };
  expiresAt: string | null;
  /** アプリ側はこの秒数だけローカルキャッシュで動いてよい（オフライン耐性） */
  cacheTtl: number;
};

export const ANONYMOUS: Entitlement = {
  userId: "anonymous",
  plan: "free",
  status: "active",
  features: [],
  quotas: {},
  expiresAt: null,
  cacheTtl: 300,
};

/**
 * 支払い失敗で即座に権限を切らない（01-membership.md / 05-architecture.md 3）。
 * past_due は features を維持する。これだけで回収率が大きく変わる。
 */
const GRACE_STATUSES: EntitlementStatus[] = ["active", "past_due"];

export function isEntitled(ent: Entitlement, feature: Feature): boolean {
  if (!GRACE_STATUSES.includes(ent.status)) return false;
  return ent.features.includes(feature);
}

export function remainingQuota(ent: Entitlement, key: string): number {
  const q = ent.quotas[key];
  if (!q) return 0;
  return Math.max(0, q.limit - q.used);
}

/** DB 行 → Entitlement。features が空なら plan の既定値で補う */
export function buildEntitlement(row: {
  user_id: string;
  plan: Plan;
  status: EntitlementStatus;
  features: string[] | null;
  quotas: Record<string, Partial<Quota>> | null;
  current_period_end: string | null;
}): Entitlement {
  const def = PLAN_DEFINITIONS[row.plan] ?? PLAN_DEFINITIONS.free;
  const features = (row.features?.length ? row.features : def.features) as Feature[];

  const quotas: Record<string, Quota> = {};
  for (const [key, base] of Object.entries(def.quotas)) {
    quotas[key] = { ...base, used: Number(row.quotas?.[key]?.used ?? 0) };
  }

  return {
    userId: row.user_id,
    plan: row.plan,
    status: row.status,
    features,
    quotas,
    expiresAt: row.current_period_end,
    cacheTtl: 3600,
  };
}
