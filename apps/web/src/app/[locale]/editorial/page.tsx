import Link from "next/link";
import { ArrowRight, ChartLineUp, Flask, NotePencil, Package } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: "editorial", title: locale === "ja" ? "編集方針と制作プロセス" : "Editorial principles and process", description: locale === "ja" ? "測定日、分母、提携関係、AI利用を明示し、問いを記事・データ・プロダクトへ育てる編集システム。" : "How Daikanyama Capital turns questions into reporting, measurements, repeatable methods, and products." });
}

const COPY = {
  ja: {
    kicker: "EDITORIAL SYSTEM",
    title: "記事を増やすのではなく、問いを資産にする。",
    lead: "公開した問いを測り、手順にし、プロダクトへ変える。Daikanyama Capitalのコンテンツは、読まれて終わるのではなく次の制作へつながります。",
    primary: "最新の記事を読む",
    secondary: "制作ログを見る",
    loop: "一つの問いが育つまで",
    steps: [
      ["01", "問いを公開する", "現場で繰り返し起きる迷いを、仮説と条件が見える文章にします。"],
      ["02", "同じ条件で測る", "価格、性能、成功率を定点観測し、変化を比較できるデータにします。"],
      ["03", "使える手順へ落とす", "実践記事とコミュニティで検証し、再現できるテンプレートへ整えます。"],
      ["04", "道具として残す", "繰り返す価値があるものだけを、小さなプロダクトとして公開します。"],
    ],
    cadence: "公開のリズム",
    cadenceItems: [
      ["火曜日", "定点観測", "価格・性能・運用の変化を同じ分母で追う。"],
      ["木曜日", "実践", "データ、画面、コードを伴う再現可能な手順。"],
      ["金曜日", "制作ログ", "決めたこと、やめたこと、失敗したこと。"],
      ["月1回", "Thesis", "今月の変化を一つの大きな問いへ束ねる。"],
    ],
    standards: "編集基準",
    standardsBody: "数字には測定日・分母・提携関係を付ける。AI生成物は人が検証する。紹介より再現性を優先する。訂正は履歴を残す。",
    join: "この編集システムを一緒につくる",
    joinBody: "リサーチ、コミュニティ編集、デザインエンジニアリングの協力者を探しています。",
    careers: "採用と協業を見る",
  },
  en: {
    kicker: "EDITORIAL SYSTEM",
    title: "Turn questions into assets, not more content.",
    lead: "Publish the question, measure it, turn it into a method, and then a product. Work at Daikanyama Capital should lead to the next piece of work, not end at the read.",
    primary: "Read the latest",
    secondary: "See the Build Log",
    loop: "How one question grows",
    steps: [
      ["01", "Publish the question", "Turn recurring uncertainty into a visible hypothesis with conditions."],
      ["02", "Measure on the same basis", "Track price, performance, and success rates in comparable data."],
      ["03", "Make a repeatable method", "Test it in Practice and the community, then shape a reusable template."],
      ["04", "Leave behind a tool", "Only repeatable value becomes a small public product."],
    ],
    cadence: "Publishing rhythm",
    cadenceItems: [
      ["Tuesday", "The Watch", "Track changes in price, performance, and operations on one basis."],
      ["Thursday", "Practice", "Repeatable methods with data, screens, and code."],
      ["Friday", "Build Log", "What we chose, stopped, and got wrong."],
      ["Monthly", "Thesis", "Bundle the month's changes into one larger question."],
    ],
    standards: "Editorial standards",
    standardsBody: "Numbers carry a measurement date, denominator, and partnership disclosure. People verify AI output. Reproducibility beats promotion. Corrections preserve history.",
    join: "Help build this editorial system",
    joinBody: "We are looking for collaborators in research, community editing, and design engineering.",
    careers: "See careers and collaborations",
  },
} as const;

export default async function EditorialPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const icons = [NotePencil, ChartLineUp, Flask, Package];
  return <>
    <Masthead locale={locale} />
    <main className="route-page editorial-system-page">
      <header className="editorial-system-hero"><div className="eyebrow">{c.kicker}</div><h1>{c.title}</h1><p>{c.lead}</p><div><Link href={`/${locale}/articles`} className="btn">{c.primary}<ArrowRight size={15} /></Link><Link href={`/${locale}/columns/buildlog`} className="btn btn-ghost">{c.secondary}<ArrowRight size={15} /></Link></div></header>
      <section className="editorial-loop"><div className="section-label">{c.loop}</div><div>{c.steps.map(([no,title,body],index)=>{const Icon=icons[index];return <article key={no}><span>{no}</span>{Icon&&<Icon size={25} weight="duotone"/>}<h2>{title}</h2><p>{body}</p></article>;})}</div></section>
      <section className="editorial-cadence"><div><div className="eyebrow">CADENCE</div><h2>{c.cadence}</h2></div><ol>{c.cadenceItems.map(([day,title,body])=><li key={day}><time>{day}</time><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol></section>
      <section className="editorial-standards"><div className="eyebrow">STANDARDS</div><h2>{c.standards}</h2><p>{c.standardsBody}</p></section>
      <section className="route-callout"><div><h2>{c.join}</h2><p>{c.joinBody}</p></div><Link href={`/${locale}/careers`} className="btn btn-ghost">{c.careers}<ArrowRight size={15}/></Link></section>
    </main>
    <Footer locale={locale}/>
  </>;
}
