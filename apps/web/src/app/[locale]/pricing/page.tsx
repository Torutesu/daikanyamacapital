import Link from "next/link";
import { resolveLocale, type Locale } from "@dkc/content";
import { PLAN_DEFINITIONS, type Plan } from "@dkc/entitlements";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";

export const dynamic = "force-dynamic";

const ORDER: Plan[] = ["free", "member", "all_access", "team"];

const PLAN_COPY: Record<Plan, { name: string; sub: Record<Locale, string>; feats: Record<Locale, string[]>; note?: Record<Locale, string> }> = {
  free: {
    name: "Free",
    sub: { ja: "まず読む・まず使う。", en: "Read and try, first." },
    feats: {
      ja: ["制作ログを全文", "定点観測の TOP5", "アプリ無料枠（月20回）"],
      en: ["The Build Log in full", "Top 5 from The Watch", "App free tier (20/mo)"],
    },
  },
  member: {
    name: "Member",
    sub: { ja: "毎週の全部と、アプリの Pro。", en: "Everything weekly, plus Pro." },
    feats: {
      ja: ["全記事・全アーカイブ", "定点観測の全順位・時系列・CSV", "全アプリの Pro 機能", "コミュニティと月2回のライブ"],
      en: ["Every piece and the archive", "Full rankings, history and CSV", "Pro features in every app", "Community and two live sessions a month"],
    },
    note: { ja: "年払い ¥24,800（実質2ヶ月ぶん無料）", en: "$190 billed annually" },
  },
  all_access: {
    name: "All Access",
    sub: { ja: "作る側に回る人へ。", en: "For people who build." },
    feats: {
      ja: ["Member の全部", "データ API", "月次オフィスアワー", "Partner Perks 全部", "新アプリの先行アクセス"],
      en: ["Everything in Member", "Data API", "Monthly office hours", "All Partner Perks", "Early access to new apps"],
    },
    note: { ja: "Perks の額面合計 [¥◯◯万円相当]", en: "Perks worth [$X,XXX]" },
  },
  team: {
    name: "Team",
    sub: { ja: "チームで読む・使う。", en: "For teams." },
    feats: {
      ja: ["All Access の全部", "法人管理コンソール", "請求書払い・稟議用資料", "社内共有権"],
      en: ["Everything in All Access", "Admin console", "Invoicing and procurement docs", "Internal sharing rights"],
    },
    note: { ja: "6席目以降は1席 [¥◯◯]", en: "[$X] per additional seat" },
  },
};

const TABLE: { label: Record<Locale, string>; cells: Record<Locale, [string, string, string, string]> }[] = [
  { label: { ja: "制作ログ（毎週金曜）", en: "Build Log (Fridays)" }, cells: { ja: ["全文", "全文", "全文", "全文"], en: ["Full", "Full", "Full", "Full"] } },
  { label: { ja: "定点観測（毎週火曜）", en: "The Watch (Tuesdays)" }, cells: { ja: ["要約と TOP5", "全文・全順位", "全文・全順位", "全文・全順位"], en: ["Summary + top 5", "Full", "Full", "Full"] } },
  { label: { ja: "時系列と CSV", en: "History and CSV" }, cells: { ja: ["—", "○", "○", "○"], en: ["—", "✓", "✓", "✓"] } },
  { label: { ja: "測定用タスクセットの公開", en: "The task set we measure with" }, cells: { ja: ["—", "○", "○", "○"], en: ["—", "✓", "✓", "✓"] } },
  { label: { ja: "アプリ", en: "Apps" }, cells: { ja: ["無料枠", "全アプリ Pro", "全アプリ Pro", "全アプリ Pro"], en: ["Free tier", "All Pro", "All Pro", "All Pro"] } },
  { label: { ja: "コミュニティ", en: "Community" }, cells: { ja: ["—", "○", "○ 非公開チャンネル", "○ 社内チャンネル"], en: ["—", "✓", "✓ private channel", "✓ team channel"] } },
  { label: { ja: "月2回のライブ", en: "Live sessions" }, cells: { ja: ["告知のみ", "参加・アーカイブ", "＋ 月次オフィスアワー", "＋ 年1回の社内回"], en: ["Announcements", "Join + replay", "+ office hours", "+ annual team session"] } },
  { label: { ja: "データ API", en: "Data API" }, cells: { ja: ["—", "—", "○", "○"], en: ["—", "—", "✓", "✓"] } },
  { label: { ja: "Partner Perks", en: "Partner Perks" }, cells: { ja: ["—", "一部", "全部", "全部"], en: ["—", "Some", "All", "All"] } },
  { label: { ja: "請求書払い・稟議用資料", en: "Invoicing and procurement" }, cells: { ja: ["—", "—", "—", "○"], en: ["—", "—", "—", "✓"] } },
];

const FAQ: Record<Locale, [string, string][]> = {
  ja: [
    ["なぜ制作ログは無料なのですか？", "私たちが本当に作っていることの証明であり、いちばん広がるものだからです。ここを有料にすると、広がりも証明も同時に閉じます。"],
    ["アプリだけ使いたいのですが。", "無料枠のままずっと使えます。上限に当たったときだけ購読を検討してください。"],
    ["解約するとどうなりますか？", "その期間の終わりまで使えます。解約の前に、最大3ヶ月の一時停止も選べます。"],
    ["定点観測の数字は信用できますか？", "各記事に測定日・分母・提携関係を必ず併記しています。測定に使ったタスクセットもメンバーに公開しています。"],
  ],
  en: [
    ["Why is the Build Log free?", "It is the proof that we actually build, and it is what travels. Charging for it would close both at once."],
    ["I only want the apps.", "Stay on the free tier as long as you like. Consider a membership when you hit the limit."],
    ["What happens if I cancel?", "You keep access to the end of the period. You can also pause for up to three months instead."],
    ["Can I trust the numbers?", "Every piece states its measurement date, denominator and any partnership. Members can see the task set we measure with."],
  ],
};

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const ja = locale === "ja";

  return (
    <>
      <Masthead locale={locale} />
      <section className="wrap" style={{ padding: "3.5rem 3.5rem 0" }}>
        <div style={{ maxWidth: "50ch", marginBottom: "2.5rem" }}>
          <h1 style={{ margin: "0 0 .9rem", fontSize: "2.6rem", lineHeight: 1.35 }}>
            {ja ? "ひとつの購読で、記事とアプリとコミュニティ。" : "One subscription: articles, apps, community."}
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: "1.03rem", lineHeight: 1.9 }}>
            {ja
              ? "束に入るアプリは四半期に1本ずつ増えます。価格は上げません。値上げせずに価値を増やす方法は、これしかないからです。"
              : "We add one app to the bundle every quarter and hold the price. It is the only way to grow value without raising it."}
          </p>
        </div>

        <div className="grid4" style={{ gap: "1.25rem", alignItems: "stretch" }}>
          {ORDER.map((plan) => {
            const def = PLAN_DEFINITIONS[plan];
            const copy = PLAN_COPY[plan];
            const primary = plan === "member";
            const amount = ja
              ? def.price.jpy === null ? "—" : `¥${def.price.jpy.toLocaleString("ja-JP")}`
              : def.price.usd === null ? "—" : `$${def.price.usd.toLocaleString("en-US")}`;
            const per = def.price.interval === "year" ? (ja ? "/ 年" : "/ yr")
              : def.price.interval === "month" ? (ja ? "/ 月" : "/ mo") : "";

            return (
              <div key={plan} style={{
                border: primary ? "2px solid var(--ink)" : "1px solid var(--rule)",
                background: primary ? "var(--card)" : "transparent",
                padding: "1.75rem", display: "flex", flexDirection: "column", gap: ".9rem",
              }}>
                <div className="kicker" style={{ color: primary ? "var(--shu)" : "transparent" }}>
                  {ja ? "いちばん選ばれています" : "Most chosen"}
                </div>
                <div className="serif" style={{ fontSize: "1.2rem", fontWeight: 700, letterSpacing: ".04em" }}>{copy.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: ".45rem" }}>
                  <span className="serif" style={{ fontSize: "2.1rem", fontWeight: 800 }}>{amount}</span>
                  <span className="muted" style={{ fontSize: ".8rem" }}>{per}</span>
                </div>
                <p className="muted" style={{ margin: 0, fontSize: ".8rem", minHeight: "3.2em" }}>{copy.sub[locale]}</p>
                <ul className="muted" style={{ margin: 0, padding: 0, listStyle: "none", fontSize: ".84rem", flexGrow: 1 }}>
                  {copy.feats[locale].map((f) => (
                    <li key={f} style={{ marginBottom: ".55rem", display: "flex", gap: ".55rem" }}>
                      <span style={{ color: "var(--ai)" }}>—</span><span>{f}</span>
                    </li>
                  ))}
                </ul>
                {plan === "free" ? (
                  <Link href={`/${locale}`} className="btn btn-ghost" style={{ width: "100%" }}>
                    {ja ? "無料で始める" : "Start free"}
                  </Link>
                ) : (
                  <form action="/api/stripe/checkout" method="post">
                    <input type="hidden" name="plan" value={plan} />
                    <input type="hidden" name="locale" value={locale} />
                    <button className="btn" type="submit" style={{ width: "100%" }}>{ja ? "購読する" : "Subscribe"}</button>
                  </form>
                )}
                {copy.note && <p className="dim" style={{ margin: 0, fontSize: ".72rem" }}>{copy.note[locale]}</p>}
              </div>
            );
          })}
        </div>

        <div className="scroll-x" style={{ margin: "3.5rem 0 0" }}>
          <table>
            <thead>
              <tr>
                <th />
                {["Free", "Member", "All Access", "Team"].map((n) => (
                  <th key={n} style={{ textAlign: "left", padding: "0 .75rem .9rem", fontSize: ".82rem", fontWeight: n === "Member" ? 700 : 400 }}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE.map((row) => (
                <tr key={row.label.ja}>
                  <td style={{ padding: ".8rem .75rem", borderTop: "1px solid var(--rule-soft)", fontSize: ".84rem", fontWeight: 500 }}>
                    {row.label[locale]}
                  </td>
                  {row.cells[locale].map((cell, i) => (
                    <td key={i} style={{
                      padding: ".8rem .75rem", borderTop: "1px solid var(--rule-soft)", fontSize: ".8rem",
                      color: i === 1 ? "var(--ink)" : "var(--ink-2)",
                      background: i === 1 ? "var(--card)" : "transparent",
                    }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: "3.5rem", margin: "3.5rem 0 3.5rem" }}>
          <div>
            <div className="sec-head" style={{ marginBottom: 0 }}>
              <span className="sec-title">{ja ? "よくある質問" : "Questions"}</span>
            </div>
            {FAQ[locale].map(([q, a]) => (
              <div key={q} style={{ padding: "1.2rem 0", borderTop: "1px solid var(--rule-soft)" }}>
                <div className="serif" style={{ fontSize: "1rem", fontWeight: 700, marginBottom: ".4rem" }}>{q}</div>
                <p className="muted" style={{ margin: 0, fontSize: ".88rem", maxWidth: "64ch" }}>{a}</p>
              </div>
            ))}
          </div>
          <aside style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.6rem", alignSelf: "start" }}>
            <div className="eyebrow" style={{ marginBottom: ".7rem" }}>{ja ? "Outside Japan" : "About the Japanese edition"}</div>
            <p className="muted" style={{ margin: "0 0 .9rem", fontSize: ".84rem", lineHeight: 1.85 }}>
              {ja
                ? "定点観測は日英で出しています。制作ログの英語版は要点のみ。コミュニティと批評は当面日本語だけです。"
                : "The Watch ships in both languages. The Build Log comes in English as a summary. The community and essays are Japanese-only for now."}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: ".4rem", fontSize: ".84rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Member</span><span style={{ fontWeight: 700 }}>$19 / mo</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>All Access</span><span style={{ fontWeight: 700 }}>$690 / yr</span></div>
            </div>
            <p className="dim" style={{ margin: ".9rem 0 0", fontSize: ".72rem" }}>
              {ja ? "提供物が日本語版より少ないことを、購入前に明示します。" : "We state up front that this edition includes less than the Japanese one."}
            </p>
          </aside>
        </div>
      </section>
      <Footer locale={locale} />
    </>
  );
}
