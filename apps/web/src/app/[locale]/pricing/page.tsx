import Link from "next/link";
import { ArrowRight, Check, UsersThree } from "@phosphor-icons/react/ssr";
import { resolveLocale, type Locale } from "@dkc/content";
import { PLAN_DEFINITIONS, type Plan } from "@dkc/entitlements";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: "pricing", title: locale === "ja" ? "プランと料金" : "Plans and pricing", description: locale === "ja" ? "Free、Member、Builderの違いと料金。法人向けのAI導入・実装支援はコンサルティングメニューでご案内します。" : "Compare Free, Member, and Builder plans. Company AI implementation services are scoped separately." });
}

const ORDER = ["free", "member", "all_access"] as const satisfies readonly Plan[];

const PLAN_COPY = {
  free: {
    name: "Free",
    audience: { ja: "まず確かめたい人", en: "For exploring the work" },
    sub: { ja: "読む・試すための入口。", en: "An honest way to read and try." },
    feats: {
      ja: ["制作ログを全文で読む", "定点観測の要点と TOP5", "全プロダクトの無料枠"],
      en: ["The full Build Log", "The Watch summary and top five", "A free tier in every product"],
    },
    note: { ja: "カード不要・期限なし", en: "No card · no expiry" },
  },
  member: {
    name: "Member",
    audience: { ja: "毎週、理解を深めたい人", en: "For learning with us every week" },
    sub: { ja: "記事、データ、プロダクト、対話。", en: "Reporting, data, products, and conversation." },
    feats: {
      ja: ["全記事と全アーカイブ", "全順位・時系列・CSV", "全プロダクトの Pro", "週次ラボと月2回のライブ"],
      en: ["Every article and the archive", "Full rankings, history, and CSV", "Pro in every product", "Weekly lab and two live sessions monthly"],
    },
    note: { ja: "月単位・いつでも解約可能", en: "Monthly · cancel any time" },
  },
  all_access: {
    name: "Builder",
    audience: { ja: "実装する側に回る人", en: "For people putting the work into practice" },
    sub: { ja: "検証・実装・公開を一緒に進める。", en: "Test, build, and publish alongside us." },
    feats: {
      ja: ["Member のすべて", "月次オフィスアワー", "データ API と先行プロダクト", "制作ルームと Partner Perks"],
      en: ["Everything in Member", "Monthly office hours", "Data API and early products", "Builder room and Partner Perks"],
    },
    note: { ja: "年払い・月換算 ¥8,167", en: "Annual · equivalent to $57.50/mo" },
  },
} as const;

const COMPARE: { label: Record<Locale, string>; cells: Record<Locale, [string, string, string]> }[] = [
  { label: { ja: "公開コンテンツ", en: "Public work" }, cells: { ja: ["制作ログ全文", "すべて", "すべて"], en: ["Full Build Log", "Everything", "Everything"] } },
  { label: { ja: "定点観測", en: "The Watch" }, cells: { ja: ["要点・TOP5", "全順位・履歴・CSV", "全順位・履歴・API"], en: ["Summary + top five", "Full + history + CSV", "Full + history + API"] } },
  { label: { ja: "プロダクト", en: "Products" }, cells: { ja: ["無料枠", "全プロダクト Pro", "Pro＋先行版"], en: ["Free tiers", "All products Pro", "Pro + early releases"] } },
  { label: { ja: "コミュニティ", en: "Community" }, cells: { ja: ["公開イベント", "週次ラボ・月2回ライブ", "＋制作ルーム"], en: ["Public events", "Weekly lab + two lives", "+ builder room"] } },
  { label: { ja: "相談", en: "Working support" }, cells: { ja: ["—", "メンバー同士", "月次オフィスアワー"], en: ["—", "Peer feedback", "Monthly office hours"] } },
];

const FAQ: Record<Locale, [string, string][]> = {
  ja: [
    ["どのプランから始めればいいですか？", "まずFreeで記事とプロダクトを試してください。毎週のデータと対話が必要になったらMember、実装相談と先行版が必要ならBuilderが合います。"],
    ["コミュニティでは何をしますか？", "完成品の自慢ではなく、途中の検証、失敗、数字を持ち寄ります。週次ラボは非同期、ライブは月2回です。"],
    ["アプリだけ使えますか？", "はい。無料枠は期限なしです。上限や履歴・書き出しが必要になった時だけMemberを検討してください。"],
    ["法人で使いたい場合は？", "購読とは別にStudioで要件を伺います。席数、実装、研修、請求条件をまとめて設計します。"],
  ],
  en: [
    ["Where should I start?", "Start on Free. Move to Member when you need the full data and weekly conversation; choose Builder when you need implementation support and early releases."],
    ["What happens in the community?", "People bring work in progress, failed tests, and numbers—not polished self-promotion. The weekly lab is asynchronous, with two live sessions a month."],
    ["Can I use only the products?", "Yes. Free tiers do not expire. Consider Member only when you need higher limits, history, or exports."],
    ["What about company use?", "Studio handles company needs separately: seats, implementation, training, procurement, and invoicing are scoped together."],
  ],
};

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const ja = locale === "ja";

  return (
    <>
      <Masthead locale={locale} />
      <main className="route-page pricing-page">
        <header className="route-hero route-hero--split pricing-hero">
          <div>
            <div className="eyebrow">MEMBERSHIP</div>
            <h1>{ja ? "読むだけで終わらず、次の仕事を一緒につくる。" : "Go beyond reading. Build the next way of working with us."}</h1>
          </div>
          <div>
            <p>{ja ? "Freeで確かめ、Memberで毎週参加し、Builderで実装する。法人向けの支援はStudioへ分けました。" : "Explore on Free, join the weekly rhythm as a Member, and implement as a Builder. Company work lives separately in Studio."}</p>
            <Link href={`/${locale}/community`} className="route-text-link">{ja ? "コミュニティを見る" : "See the community"}<ArrowRight size={15} /></Link>
          </div>
        </header>

        <section className="pricing-grid" aria-label={ja ? "個人向けプラン" : "Individual plans"}>
          {ORDER.map((plan) => {
            const def = PLAN_DEFINITIONS[plan];
            const copy = PLAN_COPY[plan];
            const primary = plan === "member";
            const amount = ja ? `¥${(def.price.jpy ?? 0).toLocaleString("ja-JP")}` : `$${(def.price.usd ?? 0).toLocaleString("en-US")}`;
            const per = def.price.interval === "year" ? (ja ? "/ 年" : "/ yr") : def.price.interval === "month" ? (ja ? "/ 月" : "/ mo") : "";

            return (
              <article className={`pricing-card ${primary ? "is-primary" : ""}`} key={plan} id={plan === "member" ? "member" : plan === "all_access" ? "builder" : undefined}>
                <div className="pricing-card__topline">
                  <span>{copy.audience[locale]}</span>
                  {primary && <strong>{ja ? "おすすめ" : "Recommended"}</strong>}
                </div>
                <h2>{copy.name}</h2>
                <div className="pricing-card__price"><strong>{amount}</strong><span>{per}</span></div>
                <p>{copy.sub[locale]}</p>
                <ul>{copy.feats[locale].map((feature) => <li key={feature}><Check size={15} weight="bold" />{feature}</li>)}</ul>
                {plan === "free" ? (
                  <Link href={`/${locale}/signin?next=/${locale}/welcome`} className="btn btn-ghost">{ja ? "無料で始める" : "Start free"}<ArrowRight size={15} /></Link>
                ) : (
                  <form action="/api/stripe/checkout" method="post">
                    <input type="hidden" name="plan" value={plan} />
                    <input type="hidden" name="locale" value={locale} />
                    <button className="btn" type="submit">{plan === "member" ? (ja ? "Memberになる" : "Become a Member") : (ja ? "Builderになる" : "Become a Builder")}<ArrowRight size={15} /></button>
                  </form>
                )}
                <small>{copy.note[locale]}</small>
              </article>
            );
          })}
        </section>

        <section className="community-preview">
          <div className="community-preview__icon"><UsersThree size={31} weight="duotone" /></div>
          <div>
            <div className="eyebrow">COMMUNITY</div>
            <h2>{ja ? "話すためではなく、前に進めるために集まる。" : "Gather to move the work forward, not to fill another chat."}</h2>
            <p>{ja ? "週次ラボ、月2回のライブ、Builder向けオフィスアワー。成果物・失敗・数字を持ち寄る小さな編集室です。" : "A weekly lab, two live sessions a month, and Builder office hours—a small editorial room for work, failures, and evidence."}</p>
          </div>
          <Link href={`/${locale}/community`} className="btn btn-ghost">{ja ? "普段の活動を見る" : "See how it works"}<ArrowRight size={15} /></Link>
        </section>

        <section className="plan-compare">
          <div className="plan-compare__head">
            <div className="section-label">{ja ? "違いを比較" : "Compare plans"}</div>
            <span>{ja ? "横にスワイプして比較" : "Swipe sideways to compare"}</span>
          </div>
          <div className="scroll-x">
            <table>
              <thead><tr><th /><th>Free</th><th>Member</th><th>Builder</th></tr></thead>
              <tbody>{COMPARE.map((row) => <tr key={row.label.ja}><th scope="row">{row.label[locale]}</th>{row.cells[locale].map((cell, index) => <td className={index === 1 ? "is-member" : ""} key={`${index}-${cell}`}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </section>

        <section className="studio-plan-band" id="team">
          <div>
            <div className="eyebrow">FOR TEAMS</div>
            <h2>{ja ? "法人は、席数より先に動く仕事を決める。" : "For teams, define the working outcome before the seat count."}</h2>
            <p>{ja ? "チーム購読、請求書、実践セッション、最初の実装を一つの相談で整理します。固定プランへ無理に当てはめません。" : "We scope team access, invoicing, a working session, and the first implementation in one conversation instead of forcing a fixed plan."}</p>
          </div>
          <Link href={`/${locale}/consulting`} className="btn">{ja ? "コンサルメニューを見る" : "See consulting services"}<ArrowRight size={15} /></Link>
        </section>

        <section className="pricing-faq">
          <div className="section-label">{ja ? "よくある質問" : "Questions"}</div>
          <div>{FAQ[locale].map(([question, answer]) => <article key={question}><h2>{question}</h2><p>{answer}</p></article>)}</div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
