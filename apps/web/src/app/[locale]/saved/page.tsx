import type { Metadata } from "next";
import { listArticles, resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { SavedArticleLibrary } from "@/components/saved-article-library";
import { getSession } from "@/lib/session";
import { articleImage } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = resolveLocale((await params).locale);
  return {
    title: locale === "ja" ? "保存した記事" : "Saved articles",
    description: locale === "ja" ? "あとで読み返す記事をまとめた読書リスト。" : "Your reading list for articles saved for later.",
    robots: { index: false, follow: false },
  };
}

export default async function SavedPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const session = await getSession();
  const articles = (await listArticles(locale)).map((article) => ({
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    publishedAt: article.publishedAt,
    readingMinutes: article.readingMinutes,
    image: articleImage(article.slug),
  }));

  return (
    <>
      <Masthead locale={locale} />
      <SavedArticleLibrary locale={locale} signedIn={Boolean(session)} articles={articles} />
      <Footer locale={locale} />
    </>
  );
}
