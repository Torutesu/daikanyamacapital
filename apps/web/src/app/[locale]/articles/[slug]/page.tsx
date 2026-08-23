import Link from "next/link";
import { notFound } from "next/navigation";
import { findTranslations, getArticle, previewOf, resolveLocale } from "@dkc/content";
import { isEntitled } from "@dkc/entitlements";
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

  // 他言語版があれば hreflang を出す（05-architecture.md 4-(2)）
  const alternates = await findTranslations(article.group);
  return {
    title: article.title,
    description: article.summary,
    alternates: {
      canonical: `/${locale}/articles/${slug}`,
      languages: Object.fromEntries(
        alternates.map((t) => [t.locale, `/${t.locale}/articles/${t.slug}`]),
      ),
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

  const ent = await currentEntitlement();
  const full = article.access === "free" || isEntitled(ent, "articles.full");
  const source = full ? article.body : previewOf(article);

  if (!full) await track({ name: "paywall_hit", locale, props: { slug } });

  return (
    <main className="wrap">
      <h1>{article.title}</h1>
      <p className="muted">
        {article.publishedAt} · {article.readingMinutes} min
      </p>
      <article dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }} />

      {!full && (
        <div className="paywall">
          <strong>
            {locale === "ja" ? "続きと全データはメンバー向けです" : "The rest is for members"}
          </strong>
          <p className="muted">
            {locale === "ja"
              ? "全順位・時系列・CSV、アプリの Pro 機能、コミュニティが同じ1本のサブスクに入っています。"
              : "Full ranking, time series and CSV, Pro features in the apps, and the community — one subscription."}
          </p>
          <Link className="btn" href={`/${locale}/pricing`}>
            {locale === "ja" ? "プランを見る" : "See plans"}
          </Link>
        </div>
      )}
    </main>
  );
}
