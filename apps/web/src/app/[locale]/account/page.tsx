import Link from "next/link";
import { resolveLocale } from "@dkc/content";
import { PLAN_DEFINITIONS, remainingQuota, type Plan } from "@dkc/entitlements";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { changePlan, devSetPlan, resumeSubscription, uncancelSubscription } from "@/lib/billing-actions";
import { readBillingState } from "@/lib/billing";
import { currentEntitlement } from "@/lib/entitlements";
import { getSession } from "@/lib/session";
import { isStripeConfigured } from "@/lib/stripe";
import { isAuthConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

const PLAN_LABEL: Record<Plan, string> = {
  free: "Free", member: "Member", all_access: "All Access", team: "Team",
};

const COPY = {
  ja: {
    title: "マイページ",
    signin: "ログインしてください。",
    devHint: "開発中は下のボタンでプランを切り替えて、課金導線の見え方を確認できます。",
    plan: "プラン", status: "状態", renews: "次回更新", ends: "利用できる期限",
    payment: "支払い方法・請求書", change: "プランを変更", pause: "一時停止する", resume: "停止を解除する",
    cancel: "解約する", uncancel: "解約を取り消す",
    usage: "今月の利用", features: "使える機能",
    pastDue: "お支払いの確認が取れていません。権限はそのままにしてありますので、支払い方法を更新してください。",
    paused: (d: string, until: string) => `一時停止中です。${d} に自動で再開します。請求は止まっています。会員向けの記事とアプリは、すでにお支払いいただいた ${until} まで読めます。`,
    canceling: (d: string) => `解約の手続きが済んでいます。${d} まで使えます。`,
    manual: "運営が付与した権限です。決済とは独立しています。",
    portalNote: "カード情報はこちらでは保持していません。",
  },
  en: {
    title: "Account",
    signin: "Please sign in.",
    devHint: "In development, switch plans below to see how the billing surfaces behave.",
    plan: "Plan", status: "Status", renews: "Renews", ends: "Access until",
    payment: "Payment method and invoices", change: "Change plan", pause: "Pause", resume: "Resume",
    cancel: "Cancel", uncancel: "Keep my membership",
    usage: "This month", features: "Your features",
    pastDue: "We could not confirm your payment. Your access is untouched — please update your payment method.",
    paused: (d: string, until: string) => `Paused. Billing resumes on ${d}. Member articles and apps stay available until ${until}, the end of the period you already paid for.`,
    canceling: (d: string) => `Your cancellation is scheduled. You keep access until ${d}.`,
    manual: "This access was granted by us and is independent of billing.",
    portalNote: "We never hold your card details.",
  },
} as const;

function Notice({ tone, children }: { tone: "warn" | "info"; children: React.ReactNode }) {
  return (
    <div style={{
      border: `1px solid ${tone === "warn" ? "var(--shu)" : "var(--rule)"}`,
      background: "var(--surface)", padding: "1rem 1.2rem", fontSize: ".86rem",
      color: tone === "warn" ? "var(--shu)" : "var(--ink-2)",
    }}>
      {children}
    </div>
  );
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const session = await getSession();

  if (!session) {
    return (
      <>
        <Masthead locale={locale} />
        <section className="wrap-narrow" style={{ padding: "3rem 3rem 4rem" }}>
          <h1 style={{ margin: "0 0 1rem", fontSize: "1.9rem" }}>{c.title}</h1>
          <p className="muted">{c.signin}</p>
          <p style={{ marginTop: "1.2rem" }}>
            <Link href={`/${locale}/signin?next=${encodeURIComponent(`/${locale}/account`)}`} className="btn">
              {locale === "ja" ? "サインインする" : "Sign in"}
            </Link>
          </p>
          {!isAuthConfigured && (
            <>
              <p className="dim" style={{ fontSize: ".82rem", marginTop: "2rem" }}>{c.devHint}</p>
              <form action={devSetPlan} style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: ".6rem" }}>
                {(["member", "all_access", "team"] as Plan[]).map((p) => (
                  <button key={p} className="btn-outline" name="plan" value={p} type="submit"
                    style={{ padding: ".55rem 1rem", fontSize: ".8rem", cursor: "pointer", fontFamily: "inherit", borderRadius: 2 }}>
                    {PLAN_LABEL[p]} として見る
                  </button>
                ))}
              </form>
            </>
          )}
        </section>
        <Footer locale={locale} />
      </>
    );
  }

  const billing = await readBillingState(session.userId);
  const ent = await currentEntitlement(session);
  const def = PLAN_DEFINITIONS[billing.plan];
  const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "—");

  return (
    <>
      <Masthead locale={locale} />
      <section className="wrap-narrow" style={{ padding: "3rem 3rem 4rem", display: "flex", flexDirection: "column", gap: "1.6rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.9rem" }}>{c.title}</h1>

        {billing.status === "past_due" && <Notice tone="warn">{c.pastDue}</Notice>}
        {billing.status === "paused" && billing.pausedUntil && (
          <Notice tone="info">{c.paused(day(billing.pausedUntil), day(billing.currentPeriodEnd))}</Notice>
        )}
        {billing.cancelAtPeriodEnd && (
          <Notice tone="info">
            {c.canceling(day(billing.currentPeriodEnd))}
            <form action={uncancelSubscription} style={{ marginTop: ".8rem" }}>
              <button className="btn" type="submit" style={{ cursor: "pointer", fontFamily: "inherit" }}>{c.uncancel}</button>
            </form>
          </Notice>
        )}

        <div style={{ border: "1px solid var(--rule)", background: "var(--surface)", padding: "1.6rem" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: ".8rem", flexWrap: "wrap" }}>
            <span className="serif" style={{ fontSize: "1.5rem", fontWeight: 700 }}>{PLAN_LABEL[billing.plan]}</span>
            <span className="muted" style={{ fontSize: ".84rem" }}>{billing.status}</span>
            {billing.source !== "stripe" && (
              <span className="meta" style={{ border: "1px solid var(--rule)", padding: ".15rem .5rem" }}>
                {billing.source}
              </span>
            )}
            <span className="dim" style={{ fontSize: ".8rem", marginLeft: "auto" }}>
              {billing.cancelAtPeriodEnd ? c.ends : c.renews}: {day(billing.currentPeriodEnd)}
            </span>
          </div>

          {billing.source !== "stripe" && (
            <p className="dim" style={{ margin: ".8rem 0 0", fontSize: ".78rem" }}>{c.manual}</p>
          )}

          <div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap", marginTop: "1.4rem" }}>
            <form action={`/api/stripe/portal?locale=${locale}`} method="post">
              <button className="btn-outline" type="submit"
                style={{ padding: ".6rem 1.1rem", fontSize: ".8rem", cursor: "pointer", fontFamily: "inherit", borderRadius: 2 }}>
                {c.payment}
              </button>
            </form>

            {billing.status === "paused" ? (
              <form action={resumeSubscription}>
                <button className="btn" type="submit" style={{ cursor: "pointer", fontFamily: "inherit" }}>{c.resume}</button>
              </form>
            ) : billing.plan !== "free" && (
              <Link href={`/${locale}/account/cancel`} className="btn-outline"
                style={{ padding: ".6rem 1.1rem", fontSize: ".8rem", borderRadius: 2, display: "inline-flex", alignItems: "center" }}>
                {c.cancel}
              </Link>
            )}
          </div>
          {!isStripeConfigured && (
            <p className="dim" style={{ margin: "1rem 0 0", fontSize: ".76rem" }}>
              Stripe が未設定のため、決済側の操作は行われず権限だけが動きます。
            </p>
          )}
          <p className="dim" style={{ margin: ".6rem 0 0", fontSize: ".76rem" }}>{c.portalNote}</p>
        </div>

        {/* プラン変更 */}
        <div>
          <div className="eyebrow" style={{ marginBottom: ".8rem" }}>{c.change}</div>
          <form action={changePlan} style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
            <input type="hidden" name="locale" value={locale} />
            {(["member", "all_access", "team"] as Plan[]).filter((p) => p !== billing.plan).map((p) => (
              <button key={p} name="plan" value={p} type="submit" className="btn-outline"
                style={{ padding: ".6rem 1.1rem", fontSize: ".8rem", cursor: "pointer", fontFamily: "inherit", borderRadius: 2 }}>
                {PLAN_LABEL[p]} へ
              </button>
            ))}
          </form>
          <p className="dim" style={{ margin: ".7rem 0 0", fontSize: ".76rem" }}>
            {locale === "ja"
              ? "上位への変更は日割りで即時に反映します。下位への変更は、いま払っている期間の終わりから適用します。"
              : "Upgrades apply immediately and are prorated. Downgrades take effect at the end of the period you have already paid for."}
          </p>
        </div>

        {/* 使用量 */}
        <div>
          <div className="eyebrow" style={{ marginBottom: ".8rem" }}>{c.usage}</div>
          {Object.entries(ent.quotas).map(([key, q]) => (
            <div key={key} style={{ marginBottom: ".9rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".82rem", marginBottom: ".35rem" }}>
                <span>{key}</span>
                <span className="muted">{q.used} / {q.limit}（{locale === "ja" ? "残り" : "left"} {remainingQuota(ent, key)}）</span>
              </div>
              <div style={{ height: 5, background: "var(--rule)" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (q.used / q.limit) * 100)}%`, background: "var(--accent)" }} />
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="eyebrow" style={{ marginBottom: ".8rem" }}>{c.features}</div>
          <div style={{ display: "flex", gap: ".45rem", flexWrap: "wrap" }}>
            {def.features.map((f) => (
              <span key={f} style={{ border: "1px solid var(--rule)", padding: ".3rem .7rem", fontSize: ".76rem" }}>{f}</span>
            ))}
          </div>
        </div>
      </section>
      <Footer locale={locale} />
    </>
  );
}
