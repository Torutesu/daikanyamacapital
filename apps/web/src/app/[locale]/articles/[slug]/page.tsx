import Link from "next/link";
import { notFound } from "next/navigation";
import {
  COLUMNS, findTranslations, getArticle, listByColumn, previewOf, resolveLocale,
} from "@dkc/content";
import { isEntitled, PLAN_DEFINITIONS } from "@dkc/entitlements";
import { ArticleCard } from "@/components/article-card";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { currentEntitlement } from "@/lib/entitlements";
import { renderMarkdown } from "@/lib/markdown";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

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

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const article = await getArticle(locale, slug);
  if (!article) notFound();

  const column = COLUMNS[article.column];
  const ent = await currentEntitlement();
  const full = article.access === "free" || isEntitled(ent, "articles.full");
  const source = full ? article.body : previewOf(article);
  const related = (await listByColumn(locale, article.column))
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  if (!full) await track({ name: "paywall_hit", locale, props: { slug } });

  return (
    <>
      <Masthead locale={locale} active={article.column} />

      <article className="wrap-narrow" style={{ padding: "3.2rem 4rem 0" }}>
        <Link href={`/${locale}/columns/${article.column}`} className="kicker">
          {column.title[locale]}
        </Link>
        <h1 style={{ margin: "1rem 0 1.2rem", fontSize: "2.6rem", lineHeight: 1.35, textWrap: "pretty" }}>
          {article.title}
        </h1>
        <p className="muted" style={{ margin: "0 0 1.7rem", fontSize: "1.15rem", lineHeight: 1.8, maxWidth: "46ch" }}>
          {article.summary}
        </p>
        <div style={{
          display: "flex", alignItems: "center", gap: "1.2rem", flexWrap: "wrap",
          padding: "1.1rem 0", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)",
        }}>
          <div className="byline" style={{ fontSize: ".85rem" }}>
            <span className="avatar" style={{ width: 34, height: 34 }} />
            <span>
              <span style={{ fontWeight: 700, color: "var(--ink)" }}>{article.author}</span>
              <span className="dim" style={{ marginLeft: ".6rem" }}>
                {article.publishedAt} · {article.readingMinutes} min
              </span>
            </span>
          </div>
          {article.access === "free" && (
            <span className="dim" style={{ fontSize: ".78rem", marginLeft: "auto" }}>
              {locale === "ja" ? "この記事は全文無料です" : "This piece is free to read"}
            </span>
          )}
        </div>
      </article>

      <div className="wrap-narrow" style={{ padding: "2rem 4rem 0" }}>
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }} />

        {!full && (
          <div className="paywall" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)", gap: "2.5rem", alignItems: "center" }}>
            <div>
              <div className="serif" style={{ fontSize: "1.45rem", fontWeight: 700, marginBottom: ".6rem" }}>
                {locale === "ja" ? "続きと、全部のデータ" : "The rest, and all the data"}
              </div>
              <p className="muted" style={{ margin: 0, fontSize: ".9rem" }}>
                {locale === "ja"
                  ? "全順位・時系列・CSV、測定に使ったタスクセット、アプリの Pro 機能、コミュニティ。全部ひとつの購読に入っています。"
                  : "Full rankings, history and CSV, the task set we measured with, Pro features, and the community — one subscription."}
              </p>
              <p className="dim" style={{ margin: ".7rem 0 0", fontSize: ".8rem" }}>
                {locale === "ja"
                  ? "制作ログはいつでも全文無料で読めます。"
                  : "The Build Log is always free to read."}
              </p>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "baseline", gap: ".5rem", marginBottom: "1rem" }}>
                <span className="serif" style={{ fontSize: "2rem", fontWeight: 800 }}>
                  {locale === "ja"
                    ? `¥${PLAN_DEFINITIONS.member.price.jpy?.toLocaleString("ja-JP")}`
                    : `$${PLAN_DEFINITIONS.member.price.usd}`}
                </span>
                <span className="muted" style={{ fontSize: ".8rem" }}>{locale === "ja" ? "/ 月" : "/ mo"}</span>
              </div>
              <Link href={`/${locale}/pricing`} className="btn" style={{ width: "100%" }}>
                {locale === "ja" ? "購読する" : "Subscribe"}
              </Link>
            </div>
          </div>
        )}

        <div style={{
          display: "flex", gap: "1.2rem", padding: "1.6rem 0",
          borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)", marginBottom: "2.8rem",
        }}>
          <span className="avatar" style={{ width: 52, height: 52 }} />
          <div>
            <div className="serif" style={{ fontSize: "1.05rem", fontWeight: 700 }}>{article.author}</div>
            <p className="muted" style={{ margin: ".4rem 0 0", fontSize: ".84rem" }}>
              {column.title[locale]}／{column.cadence[locale]}
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="wrap-narrow" style={{ padding: "0 4rem 3.5rem" }}>
          <div className="sec-head">
            <span className="sec-title">{locale === "ja" ? "続けて読む" : "Read next"}</span>
          </div>
          <div className="grid3">
            {related.map((a) => <ArticleCard key={a.slug} article={a} locale={locale} size="s" />)}
          </div>
        </section>
      )}

      <Footer locale={locale} />
    </>
  );
}
