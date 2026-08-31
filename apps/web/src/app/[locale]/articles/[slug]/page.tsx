import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, UserCircle } from "@phosphor-icons/react/ssr";
import {
  COLUMNS, findTranslations, getArticle, listByColumn, resolveLocale, type Article, type Locale,
} from "@dkc/content";
import { isEntitled } from "@dkc/entitlements";
import { ArticleActions } from "@/components/article-actions";
import { GridCard, SectionHead, Thumb } from "@/components/cards";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { SaveArticleButton } from "@/components/save-article-button";
import { currentEntitlement } from "@/lib/entitlements";
import { parseSections, skeletonRows, type ArticleSection } from "@/lib/sections";
import { track } from "@/lib/analytics";
import { absoluteUrl, articleImage, SITE_NAME } from "@/lib/seo";
import { EDITORIAL_PROFILE, editorialProfilePath } from "@/lib/editorial-profile";

export const dynamic = "force-dynamic";

/** 無料で読める節の数（導入部は常に無料）。ここを過ぎたところにペイウォールを挟む */
const FREE_SECTIONS = 1;

const COPY = {
  ja: {
    paywallTitle: "この続きは有料会員向けです",
    paywallBody: "全文を読むには、会員登録をアップグレードしてください。",
    paywallCta: "購読して続きを読む",
    freeNote: "この記事は全文無料です",
    next: "続けて読む",
    updated: "更新",
    evidence: "根拠と制作方法",
    sources: "参照した一次情報",
    accountability: "この記事の編集責任",
    accountabilityBody: "代官山Capital編集部が問いを決め、取材・検証・最終編集を行っています。AIは文字起こし、翻訳の初稿、コード補助、整形に使う場合がありますが、公開と訂正の責任は人が持ちます。",
    authorProfile: "編集部プロフィール",
    editorialPolicy: "編集方針",
  },
  en: {
    paywallTitle: "The rest is for members",
    paywallBody: "Upgrade your membership to read the full piece.",
    paywallCta: "Subscribe to keep reading",
    freeNote: "This piece is free to read",
    next: "Read next",
    updated: "Updated",
    evidence: "Evidence and production notes",
    sources: "Primary sources consulted",
    accountability: "Editorial accountability for this article",
    accountabilityBody: "Daikanyama Capital Editorial chooses the question and owns the reporting, verification, and final edit. AI may assist with transcription, first-pass translation, code, or formatting, but people remain accountable for publication and corrections.",
    authorProfile: "Editorial team profile",
    editorialPolicy: "Editorial policy",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const article = await getArticle(locale, slug);
  if (!article) return {};
  const alternates = await findTranslations(article.group);
  const canonical = `/${locale}/articles/${slug}`;
  const image = articleImage(article.slug);
  return {
    title: article.title,
    description: article.summary,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(alternates.map((t) => [t.locale, `/${t.locale}/articles/${t.slug}`])),
        "x-default": `/ja/articles/${alternates.find((t) => t.locale === "ja")?.slug ?? slug}`,
      },
      types: { "application/rss+xml": `/${locale}/feed.xml` },
    },
    openGraph: { type: "article", siteName: SITE_NAME, locale: locale === "ja" ? "ja_JP" : "en_US", url: canonical, title: article.title, description: article.summary, publishedTime: article.publishedAt, modifiedTime: article.updatedAt ?? article.publishedAt, authors: [article.author], tags: article.tags, images: [{ url: image, alt: article.title }] },
    twitter: { card: "summary_large_image", title: article.title, description: article.summary, images: [image] },
  };
}

function LockedSection({ section, id }: { section: ArticleSection; id: string }) {
  return (
    <section className="article-section" id={id}>
      <h2>{section.heading}</h2>
      <div aria-hidden>
        {skeletonRows(section.shape).map((row, i) => (
          <div className="skeleton-row" key={i}>
            {row.map((w, j) => <div className="skeleton-bar" key={j} style={{ width: `${w}%` }} />)}
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const article = await getArticle(locale, slug);
  if (!article) notFound();

  const c = COPY[locale];
  const column = COLUMNS[article.column];
  const ent = await currentEntitlement();
  const unlocked = article.access === "free" || isEntitled(ent, "articles.full");

  const sections = parseSections(article.body);
  const intro = sections.find((s) => s.heading === null);
  const body = sections.filter((s) => s.heading !== null);
  const freeCount = unlocked ? body.length : FREE_SECTIONS;

  // クライアントへ渡す markdown は無料の節までに限る。
  // ここで article.body を丸ごと渡すと、伏せたはずの本文がページのソースに載る。
  const shareableMarkdown = [intro?.source, ...body.slice(0, freeCount).map((s) => s.source)]
    .filter(Boolean)
    .join("\n\n");

  const related = (await listByColumn(locale, article.column))
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  if (!unlocked) await track({ name: "paywall_hit", locale, props: { slug } });

  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/${locale}/articles/${slug}`;
  const readingTime = locale === "ja" ? `${article.readingMinutes}分で読めます` : `${article.readingMinutes} min read`;
  const articleUrl = absoluteUrl(`/${locale}/articles/${slug}`);
  const authorPath = editorialProfilePath(locale, article.authorSlug);
  const reviewerPath = editorialProfilePath(locale, article.reviewerSlug);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${articleUrl}#article`,
        headline: article.title,
        description: article.summary,
        image: [absoluteUrl(articleImage(article.slug))],
        datePublished: article.publishedAt,
        dateModified: article.updatedAt ?? article.publishedAt,
        inLanguage: locale,
        isAccessibleForFree: article.access === "free",
        mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
        author: { "@type": article.authorSlug ? "Person" : "Organization", name: article.author, url: absoluteUrl(authorPath) },
        editor: { "@type": article.reviewerSlug ? "Person" : "Organization", name: article.reviewedBy ?? EDITORIAL_PROFILE.name[locale], url: absoluteUrl(reviewerPath) },
        publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl(`/${locale}`) },
        keywords: article.tags.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl(`/${locale}`) },
          { "@type": "ListItem", position: 2, name: locale === "ja" ? "記事" : "Articles", item: absoluteUrl(`/${locale}/articles`) },
          { "@type": "ListItem", position: 3, name: article.title, item: articleUrl },
        ],
      },
    ],
  };

  return (
    <>
      <Masthead locale={locale} />

      <main className="article-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
        <Link href={`/${locale}/articles`} className="article-back">
          <ArrowLeft size={16} />{locale === "ja" ? "記事一覧へ" : "All articles"}
        </Link>
        <div className="article-frame">
          <header className="article-header">
            <Link href={`/${locale}/columns/${article.column}`} className="meta">
              {column.title[locale]}
            </Link>
            <h1>{article.title}</h1>
            <p className="article-deck">{article.summary}</p>
            <div className="article-header__meta">
              <Link className="article-author" href={authorPath}><UserCircle size={25} weight="duotone" />{article.author}</Link>
              <time dateTime={article.publishedAt}>{article.publishedAt}</time>
              {article.updatedAt && <span>{c.updated} <time dateTime={article.updatedAt}>{article.updatedAt}</time></span>}
              <span><Clock size={15} />{readingTime}</span>
            </div>
            {article.access === "free" && (
              <p className="article-access">{c.freeNote}</p>
            )}
            <div className="article-save-action">
              <SaveArticleButton slug={article.slug} title={article.title} locale={locale} variant="article" />
            </div>
          </header>

          <figure className="article-hero-image">
            <Thumb article={article} ratio="16 / 9" eager />
          </figure>

          {/* 導入部が無い記事でも導線は必ず出す */}
          <div className="article-intro">
            {intro && <div dangerouslySetInnerHTML={{ __html: intro.html }} />}
            <ArticleActions url={url} title={article.title} markdown={shareableMarkdown} locale={locale} />
          </div>

          {body.length > 1 && (
            <nav className="article-toc" aria-label={locale === "ja" ? "この記事の内容" : "In this article"}>
              <span>{locale === "ja" ? "この記事の内容" : "In this article"}</span>
              <ol>
                {body.map((section, index) => <li key={`${index}-${section.heading}`}><a href={`#section-${index + 1}`}>{section.heading}</a></li>)}
              </ol>
            </nav>
          )}

          {body.map((section, i) =>
            i < freeCount ? (
              <section className="article-section" id={`section-${i + 1}`} key={`${i}-${section.heading}`}>
                <h2>{section.heading}</h2>
                <div className="article-body" dangerouslySetInnerHTML={{ __html: section.html }} />
              </section>
            ) : (
              <div key={`${i}-${section.heading}`}>
                {/* ペイウォールは記事の途中に挟む。以降の見出しは見せたまま本文だけ伏せる */}
                {i === freeCount && (
                  <div className="paywall-card">
                    <h2>{c.paywallTitle}</h2>
                    <p>{c.paywallBody}</p>
                    <Link href={`/${locale}/pricing`} className="btn">
                      {c.paywallCta}
                    </Link>
                  </div>
                )}
                <LockedSection section={section} id={`section-${i + 1}`} />
              </div>
            ),
          )}

          {(article.methodology || article.sources.length > 0) && (
            <section className="article-evidence" aria-labelledby="article-evidence-title">
              <div className="eyebrow" id="article-evidence-title">{c.evidence}</div>
              {article.methodology && <p>{article.methodology}</p>}
              {article.sources.length > 0 && <><h2>{c.sources}</h2><ul>{article.sources.map((source) => <li key={source.url}><a href={source.url} rel="noreferrer">{source.label}</a></li>)}</ul></>}
            </section>
          )}

          <aside className="article-accountability" aria-labelledby="article-accountability-title">
            <UserCircle size={31} weight="duotone" />
            <div><div className="eyebrow" id="article-accountability-title">{c.accountability}</div><h2>{EDITORIAL_PROFILE.name[locale]}</h2><p>{c.accountabilityBody}</p><div><Link href={editorialProfilePath(locale)} className="route-text-link">{c.authorProfile}<ArrowRight size={14} /></Link><Link href={`/${locale}/editorial`} className="route-text-link">{c.editorialPolicy}<ArrowRight size={14} /></Link></div></div>
          </aside>
        </div>
      </main>

      {related.length > 0 && (
        <section className="article-related">
          <SectionHead title={c.next} />
          <div className="article-related__grid">
            {related.map((a) => <GridCard key={a.slug} article={a} locale={locale} showSummary />)}
          </div>
        </section>
      )}

      <Footer locale={locale} />
    </>
  );
}
