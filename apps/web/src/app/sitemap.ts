import type { MetadataRoute } from "next";
import { COLUMNS, listArticles, LOCALES } from "@dkc/content";
import { PRODUCT_SLUGS } from "@/lib/product-catalog";
import { listEditorialProfiles } from "@/lib/editorial-workflow";
import { absoluteUrl } from "@/lib/seo";

const CORE_PATHS = ["", "about", "articles", "authors/daikanyama-editorial", "products", "pricing", "community", "consulting", "studio", "editorial", "careers"] as const;

function languages(path: string) {
  const suffix = path ? `/${path}` : "";
  return {
    ja: absoluteUrl(`/ja${suffix}`),
    en: absoluteUrl(`/en${suffix}`),
    "x-default": absoluteUrl(`/ja${suffix}`),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [];
  const localizedArticles = await Promise.all(LOCALES.map(async (locale) => [locale, await listArticles(locale)] as const));
  const editorialProfiles = await listEditorialProfiles().catch(() => []);
  const byGroup = new Map<string, Record<string, string>>();
  for (const [locale, articles] of localizedArticles) {
    for (const article of articles) {
      const translations = byGroup.get(article.group) ?? {};
      translations[locale] = absoluteUrl(`/${locale}/articles/${article.slug}`);
      byGroup.set(article.group, translations);
    }
  }

  for (const locale of LOCALES) {
    for (const path of CORE_PATHS) {
      const suffix = path ? `/${path}` : "";
      routes.push({ url: absoluteUrl(`/${locale}${suffix}`), alternates: { languages: languages(path) } });
    }
    for (const column of Object.keys(COLUMNS)) {
      const path = `columns/${column}`;
      routes.push({ url: absoluteUrl(`/${locale}/${path}`), alternates: { languages: languages(path) } });
    }
    for (const slug of PRODUCT_SLUGS) {
      const path = `products/${slug}`;
      routes.push({ url: absoluteUrl(`/${locale}/${path}`), alternates: { languages: languages(path) } });
    }
    for (const profile of editorialProfiles.filter((profile) => profile.status === "active" && profile.slug !== "daikanyama-editorial")) {
      const path = `authors/${profile.slug}`;
      routes.push({ url: absoluteUrl(`/${locale}/${path}`), alternates: { languages: languages(path) } });
    }
    const articles = localizedArticles.find(([articleLocale]) => articleLocale === locale)?.[1] ?? [];
    for (const article of articles) {
      const translations = byGroup.get(article.group) ?? {};
      routes.push({
        url: absoluteUrl(`/${locale}/articles/${article.slug}`),
        lastModified: article.publishedAt,
        alternates: {
          languages: {
            ...translations,
            "x-default": translations.ja ?? absoluteUrl(`/${locale}/articles/${article.slug}`),
          },
        },
      });
    }
  }

  return routes;
}
