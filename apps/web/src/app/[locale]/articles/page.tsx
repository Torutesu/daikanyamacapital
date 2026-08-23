import Link from "next/link";
import { listArticles, resolveLocale } from "@dkc/content";

export const dynamic = "force-dynamic";

export default async function ArticleIndex({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const articles = await listArticles(locale);

  return (
    <main className="wrap">
      <h1>{locale === "ja" ? "記事" : "Articles"}</h1>
      <ul>
        {articles.map((a) => (
          <li key={a.slug} style={{ marginBottom: "1rem" }}>
            <Link href={`/${locale}/articles/${a.slug}`}>{a.title}</Link>
            <div className="muted" style={{ fontSize: ".9rem" }}>
              {a.publishedAt} · {a.kind === "data" ? (locale === "ja" ? "週次データ" : "Weekly data") : (locale === "ja" ? "記事" : "Essay")}
              {a.access === "free" ? (locale === "ja" ? " · 全文無料" : " · Free") : ""}
            </div>
            <div className="muted">{a.summary}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
