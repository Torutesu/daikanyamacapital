import Link from "next/link";
import { COLUMNS, type Article, type Locale } from "@dkc/content";

/**
 * 記事カードの表紙は画像を持たない。
 * 定点観測は数値からミニチャートを、それ以外は数字か手順番号を組む。
 * 画像を用意しないと出せない設計にすると、毎週の運用が止まる。
 */
function Cover({ article }: { article: Article }) {
  if (article.column === "watch") {
    const heights = [100, 74, 59, 45, 34];
    return (
      <div className="cover">
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: "74%" }}>
          {heights.map((h, i) => (
            <div key={h} style={{
              height: `${h}%`, width: 10,
              background: i === 0 ? "var(--ai)" : "color-mix(in srgb, var(--ai) 42%, transparent)",
            }} />
          ))}
        </div>
        <div className="eyebrow" style={{ marginTop: ".6rem", fontSize: ".625rem" }}>
          {article.tags[0] ?? ""}
        </div>
      </div>
    );
  }
  return (
    <div className="cover" style={{ background: "var(--card)", justifyContent: "space-between" }}>
      <div className="serif" style={{ fontSize: "2.2rem", lineHeight: 1 }}>
        {article.publishedAt.slice(5).replace("-", ".")}
      </div>
      <div className="eyebrow" style={{ fontSize: ".625rem" }}>{article.tags[0] ?? ""}</div>
    </div>
  );
}

export function ArticleCard({
  article, locale, size = "m",
}: {
  article: Article;
  locale: Locale;
  size?: "s" | "m";
}) {
  const column = COLUMNS[article.column];
  return (
    <article style={{ display: "flex", flexDirection: "column", gap: ".7rem" }}>
      <Link href={`/${locale}/articles/${article.slug}`}><Cover article={article} /></Link>
      <div style={{ display: "flex", alignItems: "baseline", gap: ".75rem" }}>
        <span className="kicker">{column.title[locale]}</span>
        <span className="dim" style={{ fontSize: ".75rem" }}>{article.publishedAt}</span>
        {article.access === "free" && (
          <span className="dim" style={{ fontSize: ".7rem", marginLeft: "auto" }}>
            {locale === "ja" ? "全文無料" : "Free"}
          </span>
        )}
      </div>
      <h3 style={{ margin: 0, fontSize: size === "s" ? "1rem" : "1.15rem" }}>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      <p className="muted" style={{ margin: 0, fontSize: ".84rem", lineHeight: 1.75 }}>{article.summary}</p>
      <div className="byline"><span className="avatar" />{article.author}</div>
    </article>
  );
}
