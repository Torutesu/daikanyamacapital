import type { ReactNode } from "react";
import Link from "next/link";
import { LOCALES, resolveLocale } from "@dkc/content";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const NAV = {
  ja: { articles: "記事", pricing: "プラン", account: "マイページ", other: "English" },
  en: { articles: "Articles", pricing: "Pricing", account: "Account", other: "日本語" },
} as const;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const nav = NAV[locale];
  const other = locale === "ja" ? "en" : "ja";

  return (
    <>
      <header className="site">
        <div className="wrap wrap-wide">
          <Link className="brand" href={`/${locale}`}>daikanyama capital</Link>
          <Link href={`/${locale}/articles`}>{nav.articles}</Link>
          <Link href={`/${locale}/pricing`}>{nav.pricing}</Link>
          <Link href={`/${locale}/account`}>{nav.account}</Link>
          <Link href={`/${other}`}>{nav.other}</Link>
        </div>
      </header>
      {children}
    </>
  );
}
