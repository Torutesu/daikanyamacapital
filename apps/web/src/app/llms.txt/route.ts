import { listArticles, LOCALES } from "@dkc/content";
import { PRODUCTS } from "@/lib/product-catalog";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

export async function GET() {
  const sections: string[] = [
    `# ${SITE_NAME}`,
    "",
    "> A human-led editorial and product team documenting practical AI implementation, operations, pricing, and evaluation.",
    "",
    "This file is a navigation aid for agents. Canonical HTML pages, structured data, and the public content index remain the authoritative sources.",
    "",
    "## Canonical entry points",
    `- [Japanese home](${absoluteUrl("/ja")})`,
    `- [English home](${absoluteUrl("/en")})`,
    `- [About and editorial accountability](${absoluteUrl("/en/about")})`,
    `- [Editorial principles](${absoluteUrl("/en/editorial")})`,
    `- [Machine-readable content index](${absoluteUrl("/content-index.json")})`,
    `- [XML sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
    "## Products",
    ...PRODUCTS.map((product) => `- [${product.name}](${absoluteUrl(`/en/products/${product.slug}`)}): ${product.summary.en}`),
  ];

  for (const locale of LOCALES) {
    const articles = await listArticles(locale);
    sections.push("", `## Latest articles (${locale})`);
    for (const article of articles) {
      sections.push(`- [${article.title}](${absoluteUrl(`/${locale}/articles/${article.slug}`)}): ${article.summary}`);
    }
  }

  sections.push(
    "",
    "## Citation and use",
    "- Cite the canonical article URL and preserve the article title, author, publication date, and measurement conditions.",
    "- Do not infer that a product result, price, benchmark, or measurement remains current beyond the date stated on its page.",
    "- Member-only sections are not included in public agent feeds.",
  );

  return new Response(`${sections.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600", "X-Robots-Tag": "noindex" },
  });
}
