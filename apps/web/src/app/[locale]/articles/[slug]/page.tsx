import Link from "next/link";
import { notFound } from "next/navigation";
import {
  COLUMNS, findTranslations, getArticle, listByColumn, resolveLocale, type Article, type Locale,
} from "@dkc/content";
import { isEntitled } from "@dkc/entitlements";
import { ArticleActions } from "@/components/article-actions";
import { GridCard, SectionHead } from "@/components/cards";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { currentEntitlement } from "@/lib/entitlements";
import { parseSections, skeletonRows, type ArticleSection } from "@/lib/sections";
import { track } from "@/lib/analytics";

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
  },
  en: {
    paywallTitle: "The rest is for members",
    paywallBody: "Upgrade your membership to read the full piece.",
    paywallCta: "Subscribe to keep reading",
    freeNote: "This piece is free to read",
    next: "Read next",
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
  return {
    title: article.title,
    description: article.summary,
    alternates: {
      canonical: `/${locale}/articles/${slug}`,
      languages: Object.fromEntries(alternates.map((t) => [t.locale, `/${t.locale}/articles/${t.slug}`])),
    },
  };
}

function LockedSection({ section }: { section: ArticleSection }) {
  return (
    <div className="article-section">
      <h2>{section.heading}</h2>
      <div aria-hidden>
        {skeletonRows(section.shape).map((row, i) => (
          <div className="skeleton-row" key={i}>
            {row.map((w, j) => <div className="skeleton-bar" key={j} style={{ width: `${w}%` }} />)}
          </div>
        ))}
      </div>
    </div>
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

  return (
    <>
      <Masthead locale={locale} />

      <div className="frame" style={{ padding: "2.5rem 2rem 0" }}>
        <div className="article-frame">
          <header style={{ padding: "2.5rem 2.5rem 2rem", textAlign: "center" }}>
            <Link href={`/${locale}/columns/${article.column}`} className="meta">
              {column.title[locale]}
            </Link>
            <h1 style={{ margin: "1rem auto 1.1rem", fontSize: "2.4rem", lineHeight: 1.42, maxWidth: "22ch", textWrap: "pretty" }}>
              {article.title}
            </h1>
            <p className="muted" style={{ margin: "0 auto 1.5rem", fontSize: "1rem", lineHeight: 1.9, maxWidth: "40ch" }}>
              {article.summary}
            </p>
            <div className="byline" style={{ justifyContent: "center" }}>
              <span className="avatar" style={{ width: 28, height: 28 }} />
              <span style={{ color: "var(--ink)" }}>{article.author}</span>
              <span className="dim">{article.publishedAt} · {article.readingMinutes} min</span>
            </div>
            {article.access === "free" && (
              <p className="dim" style={{ margin: "1rem 0 0", fontSize: ".76rem" }}>{c.freeNote}</p>
            )}
          </header>

          {/* 導入部が無い記事でも導線は必ず出す */}
          <div className="article-intro" style={{ paddingBottom: "1rem" }}>
            {intro && <div dangerouslySetInnerHTML={{ __html: intro.html }} />}
            <ArticleActions url={url} title={article.title} markdown={shareableMarkdown} locale={locale} />
            <div style={{ height: "2.5rem" }} />
          </div>

          {body.map((section, i) =>
            i < freeCount ? (
              <div className="article-section" key={section.heading}>
                <h2>{section.heading}</h2>
                <div className="article-body" dangerouslySetInnerHTML={{ __html: section.html }} />
              </div>
            ) : (
              <div key={section.heading}>
                {/* ペイウォールは記事の途中に挟む。以降の見出しは見せたまま本文だけ伏せる */}
                {i === freeCount && (
                  <div className="paywall-card">
                    <h2 style={{ margin: "0 0 .8rem", fontSize: "2rem" }}>{c.paywallTitle}</h2>
                    <p className="muted" style={{ margin: "0 0 1.6rem", fontSize: ".88rem" }}>{c.paywallBody}</p>
                    <Link href={`/${locale}/pricing`} className="btn" style={{ borderRadius: 999, padding: ".8rem 1.6rem" }}>
                      {c.paywallCta}
                    </Link>
                  </div>
                )}
                <LockedSection section={section} />
              </div>
            ),
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="frame" style={{ paddingTop: "3rem" }}>
          <SectionHead title={c.next} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "2rem", paddingBottom: "3rem" }}>
            {related.map((a) => <GridCard key={a.slug} article={a} locale={locale} />)}
          </div>
        </section>
      )}

      <Footer locale={locale} />
    </>
  );
}
