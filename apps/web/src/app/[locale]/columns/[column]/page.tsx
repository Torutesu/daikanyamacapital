import Link from "next/link";
import { notFound } from "next/navigation";
import { COLUMNS, isColumnKey, listByColumn, resolveLocale, type Article } from "@dkc/content";
import { ArticleCard } from "@/components/article-card";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { viewCountsBySlug } from "@/lib/popularity";

export const dynamic = "force-dynamic";

const PER_PAGE = 12;
const SORTS = ["popular", "newest", "oldest"] as const;
type Sort = (typeof SORTS)[number];

const SORT_LABELS: Record<Sort, { ja: string; en: string }> = {
  popular: { ja: "人気", en: "Popular" },
  newest: { ja: "新着", en: "Newest" },
  oldest: { ja: "古い順", en: "Oldest" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; column: string }>;
}) {
  const { locale: raw, column } = await params;
  const locale = resolveLocale(raw);
  if (!isColumnKey(column)) return {};
  const def = COLUMNS[column];
  return { title: def.title[locale], description: def.tagline[locale] };
}

async function sortArticles(articles: Article[], sort: Sort): Promise<Article[]> {
  const byDate = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  if (sort === "oldest") return byDate.reverse();
  if (sort === "newest") return byDate;

  // 指標が取れないときは新着順に落とす。人気順と偽らない
  const counts = await viewCountsBySlug();
  if (!counts) return byDate;
  return byDate.sort((a, b) => (counts.get(b.slug) ?? 0) - (counts.get(a.slug) ?? 0));
}

export default async function ColumnPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; column: string }>;
  searchParams: Promise<{ sort?: string; page?: string }>;
}) {
  const { locale: raw, column } = await params;
  const query = await searchParams;
  const locale = resolveLocale(raw);
  if (!isColumnKey(column)) notFound();

  const def = COLUMNS[column];
  const sort: Sort = SORTS.includes(query.sort as Sort) ? (query.sort as Sort) : "newest";
  const page = Math.max(1, Number(query.page ?? 1) || 1);

  const all = await sortArticles(await listByColumn(locale, column), sort);
  const articles = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const hasNext = all.length > page * PER_PAGE;
  const base = `/${locale}/columns/${column}`;

  return (
    <>
      <Masthead locale={locale} active={column === "buildlog" ? "newsletter" : undefined} />

      <section className="wrap" style={{ padding: "3.2rem 3.5rem 0" }}>
        <div style={{ paddingBottom: "1.8rem", borderBottom: "2px solid var(--ink)" }}>
          <h1 style={{ margin: "0 0 .7rem", fontSize: "2.7rem", letterSpacing: ".02em" }}>{def.title[locale]}</h1>
          <p className="muted" style={{ margin: "0 0 1rem", fontSize: "1.05rem", maxWidth: "46ch" }}>
            {def.tagline[locale]}
          </p>
          <div className="byline" style={{ fontSize: ".84rem" }}>
            <span className="avatar" style={{ width: 30, height: 30 }} />
            <span>{articles[0]?.author ?? "[書き手]"}</span>
            <span className="dim">{def.cadence[locale]}</span>
          </div>
        </div>

        {/* 参考媒体と同じ並べ替え3種 */}
        <div style={{ display: "flex", gap: "1.2rem", padding: "1.1rem 0 1.4rem", alignItems: "baseline" }}>
          {SORTS.map((s) => (
            <Link key={s} href={`${base}?sort=${s}`}
              style={{
                fontSize: ".8rem",
                fontWeight: sort === s ? 700 : 400,
                color: sort === s ? "var(--ink)" : "var(--ink-2)",
                borderBottom: sort === s ? "2px solid var(--ink)" : "none",
                paddingBottom: "2px",
              }}>
              {SORT_LABELS[s][locale]}
            </Link>
          ))}
          <span className="dim" style={{ fontSize: ".78rem", marginLeft: "auto" }}>
            {locale === "ja" ? `全 ${all.length} 本` : `${all.length} pieces`}
          </span>
        </div>

        <div className="grid3">
          {articles.map((a) => <ArticleCard key={a.slug} article={a} locale={locale} />)}
        </div>

        {all.length === 0 && (
          <p className="muted" style={{ paddingBottom: "3rem" }}>
            {locale === "ja"
              ? `content/${locale}/articles/ に column: ${column} の記事を置くとここに並びます。`
              : `Add articles with column: ${column} under content/${locale}/articles/.`}
          </p>
        )}

        <div style={{ display: "flex", gap: "1.5rem", padding: "2.5rem 0 3rem" }}>
          {page > 1 && (
            <Link href={`${base}?sort=${sort}&page=${page - 1}`} className="muted" style={{ fontSize: ".85rem" }}>
              {locale === "ja" ? "« 前へ" : "« Prev"}
            </Link>
          )}
          {hasNext && (
            <Link href={`${base}?sort=${sort}&page=${page + 1}`} className="muted" style={{ fontSize: ".85rem", marginLeft: "auto" }}>
              {locale === "ja" ? "次へ »" : "Next »"}
            </Link>
          )}
        </div>
      </section>

      <Footer locale={locale} />
    </>
  );
}
