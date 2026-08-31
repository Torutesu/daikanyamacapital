import Link from "next/link";
import { listArticles, resolveLocale, type Article } from "@dkc/content";
import { GridCard } from "@/components/cards";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { viewCountsBySlug } from "@/lib/popularity";
import { pageMetadata } from "@/lib/seo";

const SORTS = ["popular", "newest", "oldest"] as const;
type Sort = (typeof SORTS)[number];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({
    locale,
    path: "articles",
    title: locale === "ja" ? "AI実装・運用の最新記事" : "Latest AI implementation articles",
    description: locale === "ja" ? "AIの実装、評価、運用、価格を現場のデータと制作ログから読む。" : "Field notes on AI implementation, evaluation, operations, and pricing, grounded in real work and measured outcomes.",
  });
}

async function sortArticles(articles: Article[], sort: Sort) {
  const byDate = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  if (sort === "oldest") return byDate.reverse();
  if (sort === "newest") return byDate;
  const counts = await viewCountsBySlug();
  return counts ? byDate.sort((a, b) => (counts.get(b.slug) ?? 0) - (counts.get(a.slug) ?? 0)) : byDate;
}

/**
 * ドロワーと検索から着地する記事一覧。
 * q があればタイトル・要約・タグを横断して絞り込む。
 */
export default async function ArticlesIndex({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const queryParams = await searchParams;
  const query = queryParams.q?.trim() ?? "";
  const sort: Sort = SORTS.includes(queryParams.sort as Sort) ? queryParams.sort as Sort : "newest";
  const all = await listArticles(locale);
  const normalized = query.toLocaleLowerCase(locale === "ja" ? "ja-JP" : "en-US");
  const filtered = normalized
    ? all.filter((article) => [article.title, article.summary, article.author, ...article.tags]
      .join(" ")
      .toLocaleLowerCase(locale === "ja" ? "ja-JP" : "en-US")
      .includes(normalized))
    : all;
  const articles = await sortArticles(filtered, sort);
  const copy = locale === "ja"
    ? { title: query ? `「${query}」の検索結果` : "すべての記事", lead: "実装、測定、プロダクト運用の現場から。", count: `${articles.length}件`, empty: "一致する記事はありませんでした。別の言葉で検索してください。", sorts: { popular: "人気", newest: "新着", oldest: "古い順" } }
    : { title: query ? `Results for “${query}”` : "All articles", lead: "Notes from implementation, measurement, and product operations.", count: `${articles.length} results`, empty: "No articles matched. Try a different search.", sorts: { popular: "Popular", newest: "Newest", oldest: "Oldest" } };

  return (
    <>
      <Masthead locale={locale} />
      <main className="article-index home-frame">
        <header className="article-index__head">
          <div><h1>{copy.title}</h1><p>{copy.lead}</p></div>
          <span>{copy.count}</span>
        </header>
        <nav className="article-sort" aria-label={locale === "ja" ? "並べ替え" : "Sort articles"}>
          {SORTS.map((value) => (
            <Link
              key={value}
              className={sort === value ? "is-active" : ""}
              href={`/${locale}/articles?sort=${value}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
            >{copy.sorts[value]}</Link>
          ))}
        </nav>
        {articles.length > 0 ? (
          <div className="article-index__grid">
            {articles.map((article) => <GridCard key={article.slug} article={article} locale={locale} showSummary />)}
          </div>
        ) : (
          <p className="article-index__empty">{copy.empty}</p>
        )}
      </main>
      <Footer locale={locale} />
    </>
  );
}
