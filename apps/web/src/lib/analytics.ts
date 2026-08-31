import { hasSupabase, serviceClient, type AnalyticsEvent } from "@dkc/db";

/**
 * 04-economics.md の KPI 6本を取るための最小イベント。
 * インプレッションとフォロワー数は意図的に取らない（判断を歪めるため）。
 */
export const EVENTS = [
  "lp_view",          // 2. プロフィールクリック → LP 訪問
  "signup",           // 3. 無料登録
  "checkout_start",
  "subscribe",        // 4. 無料→有料 転換
  "churn",            // 5. 月次チャーン
  "paywall_hit",      // 記事のペイウォール到達
  "app_limit_hit",    // アプリ内で制限に到達（最も転換率が高い接点）
  "upgrade_click",
  "consulting_lead",
  "onboarding_goal_selected",
  "product_value_viewed",
  "article_save",
  "save_signup_cta",
  "saved_library_view",
] as const;

export type EventName = (typeof EVENTS)[number];

export async function track(event: AnalyticsEvent & { name: EventName }): Promise<void> {
  if (!hasSupabase) {
    console.info("[analytics]", event.name, event.src ?? "-", event.props ?? {});
    return;
  }
  await serviceClient().from("events").insert({
    name: event.name,
    user_id: event.userId ?? null,
    anon_id: event.anonId ?? null,
    locale: event.locale ?? null,
    src: event.src ?? null,
    campaign: event.campaign ?? null,
    props: event.props ?? {},
  });
}
