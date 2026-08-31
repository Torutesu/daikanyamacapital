import Link from "next/link";
import { ArrowRight, ChatCircleText, Check, Clock, Flask, UsersThree } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: "community", title: locale === "ja" ? "AI実践コミュニティ" : "AI practice community", description: locale === "ja" ? "AIとソフトウェアの仕事を、成果物・失敗・数字のレビューで前に進める小さな編集室。" : "A small editorial room where AI and software practitioners move real work forward with evidence and review." });
}

const COPY = {
  ja: {
    kicker: "DAIKANYAMA COMMUNITY",
    title: "成果物を持ち寄る。肩書きを持ち寄らない。",
    lead: "AIとソフトウェアの仕事を、宣伝ではなく検証で前に進める小さな編集室です。完成前のもの、失敗したもの、判断に迷う数字を歓迎します。",
    primary: "Memberとして参加する",
    secondary: "まず記事を読む",
    promise: "参加すると得られるもの",
    promises: [
      ["仕事が進むフィードバック", "感想ではなく、次に試すことが決まるところまで。"],
      ["比較できる証拠", "プロンプトやツール名ではなく、条件・分母・失敗も残します。"],
      ["静かな関係", "常時接続や自己紹介営業を求めず、必要な時に深く話します。"],
    ],
    week: "いつもの一週間",
    days: [
      ["TUE", "定点観測ブリーフ", "新しい数字と、その測り方を共有。メンバーは全データを確認します。"],
      ["THU", "非同期の週次ラボ", "制作途中の画面、ワークフロー、評価表へ具体的なレビューを返します。"],
      ["2× / MONTH", "ライブ編集会議", "一本の事例を深掘りし、判断と失敗をアーカイブに残します。"],
      ["MONTHLY", "Builder Office Hours", "実装、計測、チーム導入を少人数で相談します。"],
    ],
    rules: "この場所で大切にすること",
    ruleItems: ["機密情報を持ち込まない", "成果より条件と過程を書く", "売り込みは求められた時だけ", "引用・転載は本人の許可を取る"],
    notTitle: "もう一つのSNSにはしません。",
    notBody: "未読を増やす雑談チャンネル、フォロワー競争、常時開催のイベントは置きません。週に一度見れば追いつける密度を守ります。",
    finalTitle: "まずMemberで、次の一週間に参加する。",
    finalBody: "記事、全データ、プロダクトPro、週次ラボ、月2回のライブが一つの購読に含まれます。",
    plans: "プランを見る",
  },
  en: {
    kicker: "DAIKANYAMA COMMUNITY",
    title: "Bring the work, not the title.",
    lead: "A small editorial room where people move AI and software work forward through evidence, not promotion. Unfinished work, failed tests, and uncertain numbers are welcome.",
    primary: "Join as a Member",
    secondary: "Read first",
    promise: "What participation changes",
    promises: [
      ["Feedback that moves work", "Go beyond reactions and leave knowing what to test next."],
      ["Evidence you can compare", "Keep conditions, denominators, and failures—not just prompts and tool names."],
      ["Calm professional ties", "No always-on presence or introduction theater. Go deep when it matters."],
    ],
    week: "A normal week",
    days: [
      ["TUE", "Watch briefing", "See the new numbers and how they were measured. Members get the full dataset."],
      ["THU", "Asynchronous weekly lab", "Give concrete review on an unfinished screen, workflow, or evaluation sheet."],
      ["2× / MONTH", "Live editorial session", "Go deep on one case and archive the decisions and failures."],
      ["MONTHLY", "Builder Office Hours", "Work through implementation, measurement, or team adoption in a small group."],
    ],
    rules: "How the room stays useful",
    ruleItems: ["Do not bring confidential information", "Share conditions and process, not only outcomes", "Sell only when someone asks", "Ask before quoting or redistributing"],
    notTitle: "This will not become another social feed.",
    notBody: "No chat channels designed to create unread counts, follower competition, or permanent events. The room should make sense when you check it once a week.",
    finalTitle: "Join the next week as a Member.",
    finalBody: "Reporting, full data, Product Pro, the weekly lab, and two live sessions a month are included in one membership.",
    plans: "See plans",
  },
} as const;

export default async function CommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const icons = [ChatCircleText, Flask, UsersThree];

  return <>
    <Masthead locale={locale} />
    <main className="route-page community-page">
      <header className="community-hero">
        <div className="eyebrow">{c.kicker}</div>
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
        <div className="community-hero__actions">
          <Link href={`/${locale}/pricing#member`} className="btn">{c.primary}<ArrowRight size={15} /></Link>
          <Link href={`/${locale}/articles`} className="btn btn-ghost">{c.secondary}<ArrowRight size={15} /></Link>
        </div>
      </header>

      <section className="community-values">
        <div className="section-label"><UsersThree size={17} />{c.promise}</div>
        <div className="community-values__grid">{c.promises.map(([title, body], index) => {
          const Icon = icons[index];
          return <article key={title}>{Icon && <Icon size={25} weight="duotone" />}<h2>{title}</h2><p>{body}</p></article>;
        })}</div>
      </section>

      <section className="community-week">
        <div><div className="eyebrow">RHYTHM</div><h2>{c.week}</h2><p>{locale === "ja" ? "追い続けなくても、毎週ひとつ仕事が進む設計です。" : "You do not have to keep up constantly. Move one piece of work each week."}</p></div>
        <ol>{c.days.map(([day, title, body]) => <li key={day}><time>{day}</time><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>
      </section>

      <section className="community-rules">
        <div><Clock size={29} weight="duotone" /><h2>{c.rules}</h2></div>
        <ul>{c.ruleItems.map((item) => <li key={item}><Check size={16} weight="bold" />{item}</li>)}</ul>
      </section>

      <section className="community-not"><h2>{c.notTitle}</h2><p>{c.notBody}</p></section>

      <section className="route-callout route-callout--strong"><div><h2>{c.finalTitle}</h2><p>{c.finalBody}</p></div><Link href={`/${locale}/pricing`} className="btn">{c.plans}<ArrowRight size={15} /></Link></section>
    </main>
    <Footer locale={locale} />
  </>;
}
