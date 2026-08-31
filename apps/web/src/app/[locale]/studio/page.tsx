import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Compass, Wrench } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: "studio", title: "Daikanyama Studio", description: locale === "ja" ? "AI導入を研修で終わらせず、実データ、評価基準、承認フローを含む最初の実装まで一緒に作ります。" : "Move AI adoption beyond training with a working implementation, evaluation criteria, and approval-aware operations." });
}

const COPY = {
  ja: {
    kicker: "DAIKANYAMA STUDIO",
    title: "AIの導入計画を立てるのをやめて、動かすところから始める。",
    lead: "自分たちの編集とプロダクト運用で毎週使っている仕組みを、チームの実データと実タスクへ持ち込みます。研修だけで終わらず、最初の1本が動くところまで一緒に作ります。",
    primary: "支援メニューを見る",
    secondary: "制作事例を読む",
    method: "支援のかたち",
    offers: [
      { no: "01", title: "1日の実践セッション", body: "一般論ではなく、実際の素材とタスクでプロンプト、評価、承認まで通します。" },
      { no: "02", title: "最初の1本を実装", body: "計画書ではなく、翌週から使えるワークフローか小さなツールを置いていきます。" },
      { no: "03", title: "4週間の運用改善", body: "成功率、失敗理由、人の確認点を測り、続けられる運用ルールへ整えます。" },
    ],
    included: "すべての支援に含まれるもの",
    includedItems: ["現状タスクの棚卸し", "評価基準と測定方法", "承認を含む運用設計", "実装した仕組みの引き渡し", "4週間の改善ログ"],
    proof: "計画より先に、証拠をつくる。",
    proofBody: "私たち自身も、毎週の制作ログで決定と失敗を公開しています。導入支援でも同じように、動くものと測定記録を残します。",
    proofCta: "制作ログを見る",
    teamTitle: "席数ではなく、最初に動かす仕事から決める。",
    teamBody: "チーム購読、請求、実践セッション、個別実装を一つの相談で整理します。固定プランへ無理に当てはめません。",
    teamCta: "コンサルメニューを見る",
  },
  en: {
    kicker: "DAIKANYAMA STUDIO",
    title: "Stop planning your AI strategy. Start running it.",
    lead: "We bring the systems we use every week in editorial and product operations into your team's real data and tasks. The work does not end at training: we build the first working implementation together.",
    primary: "See consulting services",
    secondary: "Read implementation notes",
    method: "How we work",
    offers: [
      { no: "01", title: "One-day working session", body: "Run prompts, evaluation, and approvals on your real material instead of generic exercises." },
      { no: "02", title: "Build the first implementation", body: "Leave with a workflow or small tool the team can use the following week, not a strategy deck." },
      { no: "03", title: "Improve operations for four weeks", body: "Measure success, failure reasons, and human review points, then turn them into operating rules." },
    ],
    included: "Included in every engagement",
    includedItems: ["Current-task inventory", "Evaluation baseline", "Approval-aware operating design", "Implementation handoff", "Four-week improvement log"],
    proof: "Build evidence before a plan.",
    proofBody: "We publish our own decisions and failures in the weekly Build Log. Studio work leaves the same evidence behind: a working system and its measurement record.",
    proofCta: "See the Build Log",
    teamTitle: "Start with the first working outcome, not the seat count.",
    teamBody: "We scope team access, invoicing, a working session, and custom implementation in one conversation instead of forcing a fixed plan.",
    teamCta: "See consulting services",
  },
} as const;

export default async function StudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];

  return (
    <>
      <Masthead locale={locale} />
      <main className="route-page studio-page">
        <header className="studio-hero">
          <div className="studio-hero__copy">
            <div className="eyebrow">{c.kicker}</div>
            <h1>{c.title}</h1>
            <p>{c.lead}</p>
            <div className="studio-hero__actions">
              <Link href={`/${locale}/consulting`} className="btn">{c.primary}<ArrowRight size={15} /></Link>
              <Link href={`/${locale}/columns/buildlog`} className="btn btn-ghost">{c.secondary}<ArrowRight size={15} /></Link>
            </div>
          </div>
          <div className="studio-hero__image">
            <Image src="/editorial/feature-approval-workflow.png" alt="" fill priority sizes="(max-width: 760px) 100vw, 520px" />
          </div>
        </header>

        <section className="studio-method">
          <div className="section-label"><Compass size={17} />{c.method}</div>
          <div className="studio-method__grid">
            {c.offers.map((offer) => (
              <article key={offer.no}>
                <span>{offer.no}</span>
                <h2>{offer.title}</h2>
                <p>{offer.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="studio-included">
          <div>
            <Wrench size={30} weight="duotone" />
            <h2>{c.included}</h2>
          </div>
          <ul>
            {c.includedItems.map((item) => <li key={item}><Check size={16} weight="bold" />{item}</li>)}
          </ul>
        </section>

        <section className="studio-proof">
          <div className="studio-proof__image"><Image src="/editorial/agent-success-rate.png" alt="" fill sizes="(max-width: 760px) 100vw, 420px" /></div>
          <div><div className="eyebrow">FIELD NOTES</div><h2>{c.proof}</h2><p>{c.proofBody}</p><Link href={`/${locale}/columns/buildlog`} className="route-text-link">{c.proofCta}<ArrowRight size={15} /></Link></div>
        </section>

        <section className="route-callout route-callout--strong" id="team">
          <div><h2>{c.teamTitle}</h2><p>{c.teamBody}</p></div>
          <Link href={`/${locale}/consulting`} className="btn">{c.teamCta}<ArrowRight size={15} /></Link>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
