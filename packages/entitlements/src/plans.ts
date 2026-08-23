/**
 * プランと features の定義。
 *
 * 重要な制約（05-architecture.md 4-(6)）:
 *   features に locale を混ぜない。`articles.full` はよいが `articles.ja` は作らない。
 *   言語の出し分けは表示層の責務。ここを混ぜると多言語展開のたびに権限設計が壊れる。
 */

export const PLANS = ["free", "member", "all_access", "team"] as const;
export type Plan = (typeof PLANS)[number];

export const STATUSES = ["active", "past_due", "paused", "canceled"] as const;
export type EntitlementStatus = (typeof STATUSES)[number];

/** アプリ側は必ず feature 名で分岐する。プラン名で分岐しない。 */
export const FEATURES = [
  "articles.full",      // 記事全文・アーカイブ
  "data.csv",           // 週次データの全順位・時系列・CSV
  "data.api",           // データ API
  "apps.pro",           // 自社アプリの Pro 機能
  "community.discord",  // コミュニティ
  "live.replay",        // ライブのアーカイブ
  "live.officehours",   // 少人数オフィスアワー
  "perks.all",          // Partner Perks 全部
  "apps.early",         // 新アプリ先行アクセス
  "team.console",       // 法人管理コンソール
] as const;
export type Feature = (typeof FEATURES)[number];

export type Quota = { limit: number; used: number; period: "month" | "year"; unit?: string };

export type PlanDefinition = {
  plan: Plan;
  features: Feature[];
  quotas: Record<string, Omit<Quota, "used">>;
  /** 表示用。実際の課金は Stripe の Price に持たせる（コードに price id を焼かない） */
  price: { jpy: number | null; usd: number | null; interval: "month" | "year" | null };
};

export const PLAN_DEFINITIONS: Record<Plan, PlanDefinition> = {
  free: {
    plan: "free",
    features: [],
    quotas: { api_calls: { limit: 20, period: "month" } },
    price: { jpy: 0, usd: 0, interval: null },
  },
  member: {
    plan: "member",
    features: ["articles.full", "data.csv", "apps.pro", "community.discord", "live.replay"],
    quotas: { api_calls: { limit: 1_000, period: "month" } },
    price: { jpy: 2_480, usd: 19, interval: "month" },
  },
  all_access: {
    plan: "all_access",
    features: [
      "articles.full", "data.csv", "data.api", "apps.pro", "community.discord",
      "live.replay", "live.officehours", "perks.all", "apps.early",
    ],
    quotas: {
      api_calls: { limit: 10_000, period: "month" },
      ai_credits: { limit: 5_000, period: "month", unit: "jpy" },
    },
    price: { jpy: 98_000, usd: 690, interval: "year" },
  },
  team: {
    plan: "team",
    features: [
      "articles.full", "data.csv", "data.api", "apps.pro", "community.discord",
      "live.replay", "live.officehours", "perks.all", "apps.early", "team.console",
    ],
    quotas: {
      api_calls: { limit: 50_000, period: "month" },
      ai_credits: { limit: 25_000, period: "month", unit: "jpy" },
    },
    price: { jpy: 298_000, usd: 2_200, interval: "year" },
  },
};

/**
 * Stripe Price の metadata から plan を引く。
 * price id をコードに書かないための唯一の入口（05-architecture.md 3）。
 */
export function planFromPriceMetadata(metadata: Record<string, string> | null | undefined): Plan {
  const raw = metadata?.plan;
  return (PLANS as readonly string[]).includes(raw ?? "") ? (raw as Plan) : "free";
}
