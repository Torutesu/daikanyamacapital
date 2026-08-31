import Link from "next/link";
import { ArrowRight, Check, EnvelopeSimple, MapPin } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: "careers", title: locale === "ja" ? "採用・協業" : "Careers and collaboration", description: locale === "ja" ? "Daikanyama Capitalのリサーチ、コミュニティ編集、デザインエンジニアリングの採用・協業情報。" : "Careers and paid collaboration in research, community editorial, and design engineering at Daikanyama Capital." });
}

const COPY = {
  ja: {
    kicker: "WORK WITH US",
    title: "書ける人ではなく、確かめて公開できる人と働く。",
    lead: "Daikanyama Capitalは小さな編集・プロダクトチームです。今すぐ大量採用するのではなく、次の役割を担う協力者と少しずつ仕事を始めます。",
    status: "募集準備中・興味登録を受付中",
    roles: [
      ["Research Producer", "業務委託 · 週2〜3日", "公開情報と実験をつなぎ、定点観測のデータ、分母、出典を整える。", ["調査設計とファクトチェック", "表計算・SQL・簡単な自動化", "日本語で短く正確に書く"]],
      ["Community Editor", "業務委託 · 週10〜15時間", "週次ラボとライブを運営し、会話を再利用できる知識へ編集する。", ["少人数コミュニティの運営", "場を静かに前進させる編集", "イベント後の要約とフォロー"]],
      ["Design Engineer", "プロジェクト単位から", "記事、データ、プロダクトを同じ視覚言語で動く体験へ変える。", ["React / TypeScript", "レスポンシブとアクセシビリティ", "デザインと実装の往復"]],
    ],
    mode: "働き方",
    modeItems: ["東京・代官山を拠点にリモート併用", "小さな有償プロジェクトから開始", "AIの利用は自由、検証責任は人が持つ", "成果物・判断・失敗を文章で残す"],
    process: "興味登録から始めます",
    processBody: "履歴書より、公開できる仕事を一つ送ってください。記事、調査、ツール、コミュニティ運営の記録など形式は問いません。役割が正式に開いた時にこちらから連絡します。",
    email: "興味を登録する",
    editorial: "編集方針を見る",
  },
  en: {
    kicker: "WORK WITH US",
    title: "Work with people who can verify and publish, not just write.",
    lead: "Daikanyama Capital is a small editorial and product team. We are not hiring at scale; we start with paid, bounded work with people who may grow into the next roles.",
    status: "Interest registry open · roles in preparation",
    roles: [
      ["Research Producer", "Contract · 2–3 days/week", "Connect public sources and experiments into well-scoped Watch datasets with clear denominators and citations.", ["Research design and fact checking", "Spreadsheets, SQL, and light automation", "Short, precise Japanese writing"]],
      ["Community Editor", "Contract · 10–15 hours/week", "Run the weekly lab and live sessions, then edit conversation into reusable knowledge.", ["Small professional communities", "Calm facilitation with editorial judgment", "Post-session synthesis and follow-up"]],
      ["Design Engineer", "Start project by project", "Turn reporting, data, and products into one working visual language.", ["React and TypeScript", "Responsive, accessible interfaces", "Moving between design and implementation"]],
    ],
    mode: "How we work",
    modeItems: ["Remote-friendly with a Daikanyama, Tokyo base", "Start with a small paid project", "Use AI freely; people own verification", "Record artifacts, decisions, and failures in writing"],
    process: "Start with an expression of interest",
    processBody: "Send one piece of work you can share instead of optimizing a résumé. It can be reporting, research, a tool, or a record of community work. We will reach out when a role formally opens.",
    email: "Register interest",
    editorial: "See editorial principles",
  },
} as const;

export default async function CareersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const subject = encodeURIComponent(locale === "ja" ? "Daikanyama Capital 採用・協業の興味登録" : "Daikanyama Capital careers interest");
  return <>
    <Masthead locale={locale}/>
    <main className="route-page careers-page">
      <header className="careers-hero"><div className="eyebrow">{c.kicker}</div><h1>{c.title}</h1><p>{c.lead}</p><div className="careers-status"><MapPin size={16}/>{c.status}</div></header>
      <section className="careers-roles">{c.roles.map(([title,meta,body,requirements],index)=><article key={title}><div className="careers-role__number">0{index+1}</div><div><div className="eyebrow">{meta}</div><h2>{title}</h2><p>{body}</p><ul>{requirements.map(item=><li key={item}><Check size={15} weight="bold"/>{item}</li>)}</ul></div></article>)}</section>
      <section className="careers-mode"><div><div className="eyebrow">WORKING MODE</div><h2>{c.mode}</h2></div><ul>{c.modeItems.map(item=><li key={item}><Check size={16} weight="bold"/>{item}</li>)}</ul></section>
      <section className="careers-contact"><EnvelopeSimple size={31} weight="duotone"/><div><h2>{c.process}</h2><p>{c.processBody}</p><div><a className="btn" href={`mailto:hello@daikanyamacapital.com?subject=${subject}`}>{c.email}<ArrowRight size={15}/></a><Link className="btn btn-ghost" href={`/${locale}/editorial`}>{c.editorial}<ArrowRight size={15}/></Link></div></div></section>
    </main>
    <Footer locale={locale}/>
  </>;
}
