import Link from "next/link";
import { ArrowRight, CheckCircle, EnvelopeSimple } from "@phosphor-icons/react/ssr";
import { listArticles, resolveLocale } from "@dkc/content";
import { GridCard, SectionHead } from "@/components/cards";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { EDITORIAL_PROFILE, editorialProfilePath } from "@/lib/editorial-profile";
import { absoluteUrl, pageMetadata, SITE_NAME } from "@/lib/seo";

const COPY = {
  ja: {
    description: "代官山Capital編集部の専門領域、編集責任、AI利用方針、執筆記事一覧。",
    accountability: "編集責任",
    accountItems: ["問いと検証条件を人が決める", "数字・引用・固有名詞を公開前に確認する", "最終表現、公開、訂正に人が責任を持つ"],
    ai: "AIの使い方",
    aiBody: "文字起こし、翻訳の初稿、コード補助、フォーマット整形に使うことがあります。AIは責任著者ではありません。",
    latest: "代官山Capital編集部の記事",
    about: "サイトの運営方針",
    contact: "編集部へ連絡",
  },
  en: {
    description: "The expertise, editorial accountability, AI policy, and published work of Daikanyama Capital Editorial.",
    accountability: "Editorial accountability",
    accountItems: ["People choose the question and verification conditions", "Figures, quotations, and named entities are checked before publication", "People own the final language, publication decision, and corrections"],
    ai: "How we use AI",
    aiBody: "AI may assist with transcription, first-pass translation, code, and formatting. It is not presented as the accountable author.",
    latest: "Articles by Daikanyama Capital Editorial",
    about: "How the site is operated",
    contact: "Contact the editorial team",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: `authors/daikanyama-editorial`, title: EDITORIAL_PROFILE.name[locale], description: COPY[locale].description });
}

export default async function EditorialAuthorPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const articles = await listArticles(locale);
  const profileUrl = absoluteUrl(editorialProfilePath(locale));
  const graph = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: EDITORIAL_PROFILE.name[locale],
    description: EDITORIAL_PROFILE.bio[locale],
    url: profileUrl,
    inLanguage: locale,
    mainEntity: {
      "@type": "Organization",
      "@id": `${profileUrl}#editorial-team`,
      name: EDITORIAL_PROFILE.name[locale],
      description: EDITORIAL_PROFILE.bio[locale],
      url: profileUrl,
      email: EDITORIAL_PROFILE.email,
      knowsAbout: EDITORIAL_PROFILE.expertise[locale],
      parentOrganization: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl(`/${locale}`) },
    },
  };
  const subject = encodeURIComponent(locale === "ja" ? "代官山Capital編集部への連絡" : "Contact Daikanyama Capital Editorial");

  return <>
    <Masthead locale={locale} />
    <main className="route-page author-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
      <header className="author-hero">
        <div className="author-mark" aria-hidden>DC</div>
        <div><div className="eyebrow">EDITORIAL TEAM</div><h1>{EDITORIAL_PROFILE.name[locale]}</h1><p className="author-role">{EDITORIAL_PROFILE.role[locale]}</p><p>{EDITORIAL_PROFILE.bio[locale]}</p><div className="author-expertise">{EDITORIAL_PROFILE.expertise[locale].map((item) => <span key={item}>{item}</span>)}</div></div>
      </header>

      <section className="author-accountability">
        <div><div className="eyebrow">ACCOUNTABILITY</div><h2>{c.accountability}</h2><ul>{c.accountItems.map((item) => <li key={item}><CheckCircle size={16} weight="duotone" />{item}</li>)}</ul></div>
        <div><div className="eyebrow">AI POLICY</div><h2>{c.ai}</h2><p>{c.aiBody}</p><Link href={`/${locale}/about`} className="route-text-link">{c.about}<ArrowRight size={15} /></Link></div>
      </section>

      <section className="author-work"><SectionHead title={c.latest} href={`/${locale}/articles`} /><div className="author-work__grid">{articles.map((article) => <GridCard key={article.slug} article={article} locale={locale} showSummary />)}</div></section>

      <section className="route-callout"><div><EnvelopeSimple size={28} weight="duotone" /><h2>{c.contact}</h2></div><a className="btn btn-ghost" href={`mailto:${EDITORIAL_PROFILE.email}?subject=${subject}`}>{EDITORIAL_PROFILE.email}<ArrowRight size={15} /></a></section>
    </main>
    <Footer locale={locale} />
  </>;
}
