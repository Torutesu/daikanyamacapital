import { resolveLocale } from "@dkc/content";
import { PLAN_DEFINITIONS, type Plan } from "@dkc/entitlements";

export const dynamic = "force-dynamic";

const ORDER: Plan[] = ["free", "member", "all_access", "team"];

const LABELS = {
  ja: {
    free: "Free", member: "Member", all_access: "All Access", team: "Team",
    month: "月", year: "年", cta: "登録する", note:
      "海外向けは当面 Member と All Access のみ。コミュニティと深掘り記事は日本語のみで、週次データは日英で提供します。",
  },
  en: {
    free: "Free", member: "Member", all_access: "All Access", team: "Team",
    month: "mo", year: "yr", cta: "Subscribe", note:
      "For readers outside Japan: weekly data ships in English; the community and long-form essays are Japanese-only for now.",
  },
} as const;

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const l = LABELS[locale];

  return (
    <main className="wrap wrap-wide">
      <h1>{locale === "ja" ? "プラン" : "Pricing"}</h1>
      <div className="grid">
        {ORDER.map((plan) => {
          const def = PLAN_DEFINITIONS[plan];
          const amount =
            locale === "ja"
              ? def.price.jpy === null ? "—" : `¥${def.price.jpy.toLocaleString("ja-JP")}`
              : def.price.usd === null ? "—" : `$${def.price.usd.toLocaleString("en-US")}`;
          const per = def.price.interval === "year" ? l.year : def.price.interval === "month" ? l.month : "";

          return (
            <section className="card" key={plan}>
              <h2 style={{ marginTop: 0 }}>{l[plan]}</h2>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, margin: ".25rem 0" }}>
                {amount}
                {per && <span className="muted" style={{ fontSize: ".9rem" }}> / {per}</span>}
              </p>
              <ul className="muted" style={{ paddingLeft: "1.1rem", fontSize: ".9rem" }}>
                {def.features.length === 0 && <li>{locale === "ja" ? "無料記事とアプリ無料枠" : "Free articles and app free tier"}</li>}
                {def.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              {plan !== "free" && (
                <form action="/api/stripe/checkout" method="post">
                  <input type="hidden" name="plan" value={plan} />
                  <input type="hidden" name="locale" value={locale} />
                  <button className="btn" type="submit">{l.cta}</button>
                </form>
              )}
            </section>
          );
        })}
      </div>
      <p className="muted" style={{ marginTop: "2rem", fontSize: ".9rem" }}>{l.note}</p>
    </main>
  );
}
