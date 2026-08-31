import { listArticles, resolveLocale } from "@dkc/content";
import { absoluteUrl } from "@/lib/seo";

function xml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const articles = await listArticles(locale);
  const title = locale === "ja" ? "Daikanyama Capital 最新記事" : "Daikanyama Capital — Latest articles";
  const items = articles.map((article) => {
    const url = absoluteUrl(`/${locale}/articles/${article.slug}`);
    return `<item><title>${xml(article.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><pubDate>${new Date(`${article.publishedAt}T00:00:00Z`).toUTCString()}</pubDate><description>${xml(article.summary)}</description><dc:creator>${xml(article.author)}</dc:creator></item>`;
  }).join("");
  const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>${xml(title)}</title><link>${xml(absoluteUrl(`/${locale}`))}</link><description>${xml(locale === "ja" ? "AIの実装、運用、価格の制作ログと定点観測。" : "Field notes and measurements from practical AI work.")}</description><language>${locale === "ja" ? "ja-JP" : "en-US"}</language>${items}</channel></rss>`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" } });
}
