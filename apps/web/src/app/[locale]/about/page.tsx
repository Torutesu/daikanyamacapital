import Link from "next/link";
import { ArrowRight, CheckCircle, Eye, NotePencil, Scales } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { EDITORIAL_PROFILE, editorialProfilePath } from "@/lib/editorial-profile";
import { absoluteUrl, pageMetadata, SITE_NAME } from "@/lib/seo";

const COPY = {
  ja: {
    title: "現場で使い、測ったことだけを、次の判断材料にする。",
    description: "Daikanyama Capitalの運営者、専門領域、取材・検証方法、AI利用方針、訂正窓口を公開しています。",
    kicker: "ABOUT DAIKANYAMA CAPITAL",
    lead: "Daikanyama Capitalは、AIとソフトウェアの「できるらしい」と「実際に運用できる」の間を埋める編集・プロダクトチームです。記事、定点観測、ツール、実装支援を同じ現場から作ります。",
    who: "Who — 誰が責任を持つか",
    whoBody: "記事は代官山Capital編集部が取材・検証・編集します。署名はプロフィールと過去の執筆記事へつながります。名前のないAIを責任著者にしません。",
    how: "How — どう作るか",
    howBody: "自分たちの仕事で試し、入力、測定日、分母、失敗条件を残します。他者の発表をまとめるだけではなく、そこから何を判断し、何を変えたかまで書きます。",
    why: "Why — なぜ公開するか",
    whyBody: "AIのニュースを増やすためではなく、導入・継続・中止の判断を良くするためです。直接サイトを読む人が、次の一手を決められることを最優先にします。",
    principles: "公開するときの約束",
    principleItems: ["独自の実験・運用・判断を一つ以上含める", "数字には測定日と分母を付ける", "提携・利害関係があれば本文で開示する", "事実と解釈を分け、不明点は不明と書く", "訂正時は変更箇所と日付を残す"],
    aiTitle: "AIは使う。編集責任は渡さない。",
    aiBody: "文字起こし、翻訳の初稿、コード補助、整形にAIを使うことがあります。ただし、問いを決め、根拠を確かめ、表現を選び、公開と訂正に責任を持つのは人です。",
    corrections: "訂正・情報提供",
    correctionsBody: "事実誤認、古くなった情報、追加すべき反証があればお知らせください。記事URLと該当箇所があると確認が早くなります。",
    profile: "編集部プロフィール",
    policy: "編集プロセス",
    contact: "訂正を連絡する",
  },
  en: {
    title: "Turn what we used and measured into better decisions.",
    description: "Who operates Daikanyama Capital, what we know, how we report and verify, how AI is used, and how to request a correction.",
    kicker: "ABOUT DAIKANYAMA CAPITAL",
    lead: "Daikanyama Capital is an editorial and product team closing the gap between what AI is said to do and what teams can actually operate. Reporting, measurement, products, and implementation support come from the same field work.",
    who: "Who — Who owns the work",
    whoBody: "Daikanyama Capital Editorial reports, verifies, and edits our articles. Every byline leads to a profile and previous work. We do not present an unnamed AI system as the accountable author.",
    how: "How — How the work is made",
    howBody: "We test in our own work and preserve inputs, dates, denominators, and failure conditions. We go beyond summarizing announcements to explain what decision changed and why.",
    why: "Why — Why we publish",
    whyBody: "The goal is not to add more AI news. It is to improve decisions to adopt, continue, change, or stop. We prioritize whether a direct reader can decide what to do next.",
    principles: "Promises attached to publication",
    principleItems: ["Include at least one original experiment, operation, or decision", "Attach dates and denominators to numbers", "Disclose partnerships and material interests in context", "Separate fact from interpretation and mark uncertainty", "Preserve the date and substance of corrections"],
    aiTitle: "We use AI. We do not outsource editorial accountability.",
    aiBody: "AI may assist with transcription, first-pass translation, code, or formatting. People still choose the question, verify evidence, select the language, and own publication and corrections.",
    corrections: "Corrections and evidence",
    correctionsBody: "Tell us about a factual error, stale information, or meaningful counter-evidence. Including the article URL and relevant passage helps us verify it quickly.",
    profile: "Editorial team profile",
    policy: "Editorial process",
    contact: "Request a correction",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  return pageMetadata({ locale, path: "about", title: locale === "ja" ? "Daikanyama Capitalについて" : "About Daikanyama Capital", description: c.description });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const graph = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: locale === "ja" ? "Daikanyama Capitalについて" : "About Daikanyama Capital",
    description: c.description,
    url: absoluteUrl(`/${locale}/about`),
    inLanguage: locale,
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl(`/${locale}`),
      email: EDITORIAL_PROFILE.email,
      knowsAbout: EDITORIAL_PROFILE.expertise[locale],
      publishingPrinciples: absoluteUrl(`/${locale}/editorial`),
    },
  };
  const subject = encodeURIComponent(locale === "ja" ? "Daikanyama Capital 訂正・情報提供" : "Daikanyama Capital correction or evidence");

  return <>
    <Masthead locale={locale} />
    <main className="route-page about-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
      <header className="about-hero"><div className="eyebrow">{c.kicker}</div><h1>{c.title}</h1><p>{c.lead}</p></header>

      <section className="about-whw" aria-label="Who, how and why">
        {[[c.who,c.whoBody,Eye],[c.how,c.howBody,NotePencil],[c.why,c.whyBody,Scales]].map(([title,body,Icon]) => {
          const Mark = Icon as typeof Eye;
          return <article key={String(title)}><Mark size={25} weight="duotone" /><h2>{String(title)}</h2><p>{String(body)}</p></article>;
        })}
      </section>

      <section className="about-principles">
        <div><div className="eyebrow">EDITORIAL PROMISE</div><h2>{c.principles}</h2></div>
        <ul>{c.principleItems.map((item) => <li key={item}><CheckCircle size={17} weight="duotone" />{item}</li>)}</ul>
      </section>

      <section className="about-ai"><div className="eyebrow">HUMAN ACCOUNTABILITY</div><h2>{c.aiTitle}</h2><p>{c.aiBody}</p><div><Link className="route-text-link" href={editorialProfilePath(locale)}>{c.profile}<ArrowRight size={15} /></Link><Link className="route-text-link" href={`/${locale}/editorial`}>{c.policy}<ArrowRight size={15} /></Link></div></section>

      <section className="route-callout about-corrections"><div><h2>{c.corrections}</h2><p>{c.correctionsBody}</p></div><a className="btn btn-ghost" href={`mailto:${EDITORIAL_PROFILE.email}?subject=${subject}`}>{c.contact}<ArrowRight size={15} /></a></section>
    </main>
    <Footer locale={locale} />
  </>;
}
