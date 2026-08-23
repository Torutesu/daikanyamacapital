import Link from "next/link";
import { notFound } from "next/navigation";
import { COLUMNS, isColumnKey, listByColumn, resolveLocale } from "@dkc/content";
import { ArticleCard } from "@/components/article-card";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; column: string }>;
}) {
  const { locale: raw, column } = await params;
  const locale = resolveLocale(raw);
  if (!isColumnKey(column)) return {};
  const def = COLUMNS[column];
  return { title: def.title[locale], description: def.tagline[locale] };
}

/** 連載トップ。連載そのものを一級の単位として扱う。 */
export default async function ColumnPage({
  params,
}: {
  params: Promise<{ locale: string; column: string }>;
}) {
  const { locale: raw, column } = await params;
  const locale = resolveLocale(raw);
  if (!isColumnKey(column)) notFound();

  const def = COLUMNS[column];
  const articles = await listByColumn(locale, column);

  return (
    <>
      <Masthead locale={locale} active={column} />

      <section className="wrap" style={{ padding: "3.2rem 3.5rem 0" }}>
        <div style={{
          display: "grid", gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)",
          gap: "3.5rem", alignItems: "end", paddingBottom: "1.9rem", borderBottom: "2px solid var(--ink)",
        }}>
          <div>
            <h1 style={{ margin: "0 0 .7rem", fontSize: "2.7rem", letterSpacing: ".02em" }}>
              {def.title[locale]}
            </h1>
            <p className="muted" style={{ margin: "0 0 1.2rem", fontSize: "1.05rem", maxWidth: "44ch" }}>
              {def.tagline[locale]}
            </p>
            <span className="dim" style={{ fontSize: ".82rem" }}>{def.cadence[locale]}</span>
          </div>

          {column === "watch" && (
            <aside style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.4rem" }}>
              <div className="eyebrow" style={{ marginBottom: ".6rem" }}>
                {locale === "ja" ? "測り方" : "How we measure"}
              </div>
              <p className="muted" style={{ margin: 0, fontSize: ".8rem", lineHeight: 1.8 }}>
                {locale === "ja"
                  ? "分母は1年間固定したタスクセット。測定日・提携関係を各記事に必ず併記します。"
                  : "The denominator is a task set frozen for a year. Every piece states its measurement date and any partnership."}
              </p>
            </aside>
          )}
        </div>

        <div style={{ display: "flex", gap: "1rem", padding: "1.1rem 0 1.6rem" }}>
          <span className="dim" style={{ fontSize: ".78rem", marginLeft: "auto" }}>
            {locale === "ja" ? `全 ${articles.length} 本` : `${articles.length} pieces`}
          </span>
        </div>

        <div className="grid3">
          {articles.map((a) => <ArticleCard key={a.slug} article={a} locale={locale} />)}
        </div>

        {articles.length === 0 && (
          <p className="muted" style={{ paddingBottom: "3rem" }}>
            {locale === "ja"
              ? `content/${locale}/articles/ に column: ${column} の記事を置くとここに並びます。`
              : `Add articles with column: ${column} under content/${locale}/articles/.`}
          </p>
        )}

        <div style={{ padding: "3rem 0 1rem" }}>
          <Link href={`/${locale}/pricing`} className="btn btn-ghost">
            {locale === "ja" ? "この連載を購読する" : "Subscribe"}
          </Link>
        </div>
      </section>

      <Footer locale={locale} />
    </>
  );
}
