import type { ReactNode } from "react";
import { LOCALES } from "@dkc/content";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import { EDITORIAL_PROFILE, editorialProfilePath } from "@/lib/editorial-profile";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/**
 * ヘッダーとフッターはページ側で描く。
 * 連載トップは自分がどの連載かをナビに反映する必要があり、
 * レイアウトからは現在の連載が分からないため。
 */
export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "en" ? "en" : "ja";
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${absoluteUrl("/")}#organization`,
        name: SITE_NAME,
        url: absoluteUrl(`/${locale}`),
        email: "hello@daikanyamacapital.com",
        location: { "@type": "Place", name: "Daikanyama, Tokyo, Japan" },
        knowsAbout: EDITORIAL_PROFILE.expertise[locale],
        publishingPrinciples: absoluteUrl(`/${locale}/editorial`),
        member: { "@type": "Organization", name: EDITORIAL_PROFILE.name[locale], url: absoluteUrl(editorialProfilePath(locale)) },
        description: locale === "ja"
          ? "AIの実装と運用を、制作ログ、定点観測、プロダクト、導入支援で前に進める編集・開発チーム。"
          : "An editorial and product team advancing practical AI through field notes, measurement, products, and implementation support.",
      },
      {
        "@type": "WebSite",
        "@id": `${absoluteUrl("/")}#website`,
        name: SITE_NAME,
        alternateName: "DKC",
        url: absoluteUrl(`/${locale}`),
        inLanguage: locale,
        publisher: { "@id": `${absoluteUrl("/")}#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${absoluteUrl(`/${locale}/articles`)}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />{children}</>;
}
