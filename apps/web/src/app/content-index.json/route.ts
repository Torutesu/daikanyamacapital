import { listArticles, LOCALES } from "@dkc/content";
import { EDITORIAL_PROFILE, editorialProfilePath } from "@/lib/editorial-profile";
import { PRODUCTS } from "@/lib/product-catalog";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

export async function GET() {
  const articles = (await Promise.all(LOCALES.map(async (locale) => (await listArticles(locale)).map((article) => ({
    type: "article",
    locale,
    title: article.title,
    summary: article.summary,
    canonicalUrl: absoluteUrl(`/${locale}/articles/${article.slug}`),
    author: article.author,
    authorUrl: absoluteUrl(editorialProfilePath(locale, article.authorSlug)),
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt ?? article.publishedAt,
    column: article.column,
    tags: article.tags,
    access: article.access,
  }))))).flat();

  const index = {
    schemaVersion: "1.0",
    generatedAt: new Date().toISOString(),
    site: {
      name: SITE_NAME,
      canonicalUrl: absoluteUrl("/ja"),
      locales: [...LOCALES],
      primaryTopics: EDITORIAL_PROFILE.expertise.en,
      editorialAccountability: absoluteUrl("/en/about"),
      contact: EDITORIAL_PROFILE.email,
    },
    policies: {
      humanAccountability: "People own the editorial question, verification, final judgment, publication, and corrections. AI may assist with bounded production tasks.",
      citation: "Preserve the canonical URL, title, author, publication date, and stated measurement conditions.",
      freshness: "Treat prices, performance measurements, and product states as valid only for the date stated on the source page.",
    },
    services: [
      { name: "AI Workflow Audit", canonicalUrl: absoluteUrl("/en/consulting#service-audit") },
      { name: "Implementation Sprint", canonicalUrl: absoluteUrl("/en/consulting#service-build") },
      { name: "Operating Advisory", canonicalUrl: absoluteUrl("/en/consulting#service-advisory") },
    ],
    products: PRODUCTS.map((product) => ({ name: product.name, summary: product.summary, canonicalUrl: { ja: absoluteUrl(`/ja/products/${product.slug}`), en: absoluteUrl(`/en/products/${product.slug}`) } })),
    articles,
  };

  return Response.json(index, { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600", "X-Robots-Tag": "noindex" } });
}
