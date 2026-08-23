import Link from "next/link";
import { COLUMNS, type Article, type Locale } from "@dkc/content";

/**
 * 表紙。写真を持たないので、定点観測は数値からミニチャート、
 * それ以外は日付を組んだ面にする。画像がないと出せない設計にしない。
 */
export function Thumb({ article, ratio = "16 / 10" }: { article: Article; ratio?: string }) {
  if (article.column === "watch") {
    const heights = [100, 72, 58, 44, 33, 26];
    return (
      <div className="thumb" style={{ aspectRatio: ratio, display: "flex", alignItems: "flex-end", gap: 6, padding: "12%" }}>
        {heights.map((h, i) => (
          <div key={h} style={{
            height: `${h}%`, flex: 1,
            background: i === 0 ? "var(--accent)" : "color-mix(in srgb, var(--accent) 34%, transparent)",
          }} />
        ))}
      </div>
    );
  }
  return (
    <div className="thumb" style={{ aspectRatio: ratio, display: "flex", alignItems: "flex-end", padding: "8%" }}>
      <span className="serif" style={{ fontSize: "clamp(1.4rem, 4vw, 2.4rem)", color: "var(--ink-2)", lineHeight: 1 }}>
        {article.publishedAt.slice(5).replace("-", ".")}
      </span>
    </div>
  );
}

/** 「2026年8月20日 IN 定点観測」の形 */
export function Meta({ article, locale }: { article: Article; locale: Locale }) {
  const column = COLUMNS[article.column].title[locale];
  return (
    <div className="meta">
      {article.publishedAt} <em>{locale === "ja" ? "IN" : "IN"} {column}</em>
    </div>
  );
}

export function Byline({ article }: { article: Article }) {
  return <div className="byline"><span className="avatar" />{article.author}</div>;
}

/** 左カラムの縦積みカード */
export function StackCard({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <article style={{ display: "flex", flexDirection: "column", gap: ".7rem" }}>
      <Link href={`/${locale}/articles/${article.slug}`}><Thumb article={article} /></Link>
      <Meta article={article} locale={locale} />
      <h3 style={{ margin: 0, fontSize: "1.15rem" }}>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      <Byline article={article} />
    </article>
  );
}

/** 中央のフィーチャー。日付・見出し・リード・署名をすべて中央寄せにする */
export function FeatureCard({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <article style={{ display: "flex", flexDirection: "column", gap: ".9rem", textAlign: "center" }}>
      <Link href={`/${locale}/articles/${article.slug}`}><Thumb article={article} ratio="4 / 3" /></Link>
      <div className="meta">{article.publishedAt}</div>
      <h2 style={{ margin: 0, fontSize: "2rem", lineHeight: 1.42 }}>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h2>
      <p className="muted" style={{ margin: "0 auto", fontSize: ".92rem", lineHeight: 1.9, maxWidth: "42ch" }}>
        {article.summary}
      </p>
      <div className="byline" style={{ justifyContent: "center" }}>
        <span className="avatar" />{article.author}
      </div>
    </article>
  );
}

/** 右カラムの一覧行: 小さいサムネ＋見出し＋著者 */
export function ListRow({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <Link href={`/${locale}/articles/${article.slug}`}
      style={{ display: "grid", gridTemplateColumns: "68px minmax(0,1fr)", gap: ".9rem", padding: "1rem 0", borderTop: "1px solid var(--rule-soft)", alignItems: "start" }}>
      <Thumb article={article} ratio="1 / 1" />
      <div>
        <div className="serif" style={{ fontSize: ".95rem", fontWeight: 500, lineHeight: 1.55 }}>{article.title}</div>
        <div className="byline" style={{ marginTop: ".35rem" }}><span className="avatar" style={{ width: 18, height: 18 }} />{article.author}</div>
      </div>
    </Link>
  );
}

/** 節の中に並べる標準カード */
export function GridCard({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <article style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
      <Link href={`/${locale}/articles/${article.slug}`}><Thumb article={article} /></Link>
      <Meta article={article} locale={locale} />
      <h3 style={{ margin: 0, fontSize: "1.02rem" }}>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      <Byline article={article} />
    </article>
  );
}

/** 節見出し: 上に罫、左にタイトル、右に矢印 */
export function SectionHead({ title, sub, href }: { title: string; sub?: string; href?: string }) {
  const inner = (
    <>
      <span>
        <span className="sec-title">{title}</span>
        {sub && <span className="sec-sub">{sub}</span>}
      </span>
      <span className="sec-arrow">→</span>
    </>
  );
  return href
    ? <Link href={href} className="sec">{inner}</Link>
    : <div className="sec">{inner}</div>;
}
