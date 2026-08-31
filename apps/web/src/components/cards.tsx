import Link from "next/link";
import Image from "next/image";
import { ArrowRight, UserCircle } from "@phosphor-icons/react/ssr";
import { COLUMNS, type Article, type Locale } from "@dkc/content";
import { SaveArticleButton } from "@/components/save-article-button";

const ARTICLE_IMAGES: Record<string, string> = {
  "2026w34-build-log": "/editorial/feature-approval-workflow.png",
  "2026w34-ai-tool-price-watch": "/editorial/ai-tool-pricing.png",
  "2026w33-second-runtime": "/editorial/second-runtime.png",
  "2026w32-chart-pipeline": "/editorial/chart-pipeline.png",
  "2026w33-agent-success-rate": "/editorial/agent-success-rate.png",
};

/**
 * 表紙。写真を持たないので、定点観測は数値からミニチャート、
 * それ以外は日付を組んだ面にする。画像がないと出せない設計にしない。
 */
export function Thumb({ article, ratio = "16 / 10", eager = false }: { article: Article; ratio?: string; eager?: boolean }) {
  const src = ARTICLE_IMAGES[article.slug] ?? "/editorial/second-runtime.png";
  return (
    <div className="thumb article-image" style={{ aspectRatio: ratio }}>
      <Image
        src={src}
        alt=""
        fill
        loading={eager ? "eager" : "lazy"}
        sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 420px"
      />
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
  return <div className="byline"><UserCircle size={20} weight="duotone" />{article.author}</div>;
}

/** 左カラムの縦積みカード */
export function StackCard({ article, locale, eager = false, index }: { article: Article; locale: Locale; eager?: boolean; index?: number }) {
  return (
    <article className="stack-card">
      {typeof index === "number" && <span className="stack-card__number">{String(index + 1).padStart(2, "0")}</span>}
      <Link href={`/${locale}/articles/${article.slug}`}><Thumb article={article} eager={eager} /></Link>
      <Meta article={article} locale={locale} />
      <h3>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      <Byline article={article} />
    </article>
  );
}

/** 中央のフィーチャー。日付・見出し・リード・署名をすべて中央寄せにする */
export function FeatureCard({ article, locale, label }: { article: Article; locale: Locale; label?: string }) {
  return (
    <article className="feature-card">
      <Link className="feature-card__visual" href={`/${locale}/articles/${article.slug}`}>
        <Thumb article={article} ratio="16 / 9" eager />
        {label && <span className="feature-card__badge">{label}</span>}
      </Link>
      <div className="meta">{article.publishedAt}</div>
      <h2>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h2>
      <p className="muted">
        {article.summary}
      </p>
      <Byline article={article} />
    </article>
  );
}

/** 右カラムの一覧行: 小さいサムネ＋見出し＋著者 */
export function ListRow({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <article className="list-row">
      <Link href={`/${locale}/articles/${article.slug}`} className="list-row__link">
        <Thumb article={article} ratio="16 / 10" />
        <div>
          <div className="serif list-row__title">{article.title}</div>
          <div className="list-row__meta">
            <span className="byline"><UserCircle size={17} weight="duotone" />{article.author}</span>
            <span>{locale === "ja" ? `${article.readingMinutes}分` : `${article.readingMinutes} min`}</span>
          </div>
        </div>
      </Link>
      <SaveArticleButton slug={article.slug} title={article.title} locale={locale} />
    </article>
  );
}

/** 節の中に並べる標準カード */
export function GridCard({ article, locale, showSummary = false }: { article: Article; locale: Locale; showSummary?: boolean }) {
  return (
    <article className="grid-card">
      <Link href={`/${locale}/articles/${article.slug}`}><Thumb article={article} /></Link>
      <Meta article={article} locale={locale} />
      <h3>
        <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      {showSummary && <p className="grid-card__summary">{article.summary}</p>}
      <div className="grid-card__footer">
        <Byline article={article} />
        <span className="grid-card__utility">
          <span>{locale === "ja" ? `${article.readingMinutes}分` : `${article.readingMinutes} min`}</span>
          <SaveArticleButton slug={article.slug} title={article.title} locale={locale} />
        </span>
      </div>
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
      <span className="sec-arrow"><ArrowRight size={17} /></span>
    </>
  );
  return href
    ? <Link href={href} className="sec">{inner}</Link>
    : <div className="sec">{inner}</div>;
}
