import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import matter from "gray-matter";
import { COLUMNS, type ColumnKey } from "./columns";
import { DEFAULT_LOCALE, FrontmatterSchema, LOCALES, type Article, type Locale } from "./schema";

/**
 * 記事は Git 上の MDX が真実源。
 *
 * このモジュールの向こう側（ファイルシステム）を web から直接触らせないのが唯一の設計上の約束。
 * 後から「フロントから触れる管理画面」を足すときは、書き込み側をここに実装して
 * GitHub API 経由で同じ MDX を更新すればよい。読み出し側は一切変わらない。
 */

const CONTENT_ROOT = process.env.CONTENT_ROOT ?? join(process.cwd(), "..", "..", "content");

function localeDir(locale: Locale) {
  return join(CONTENT_ROOT, locale, "articles");
}

function estimateReadingMinutes(body: string, locale: Locale): number {
  // 記法を読了量へ混ぜず、日本語は可読文字数、英語は語数で測る。
  // 端数は切り上げる。短い記事まで一律「1分」に丸めないため。
  const plain = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+|^[-*>]\s+|[*_`~|]/gm, " ");
  const size = locale === "ja"
    ? plain.replace(/\s/g, "").length
    : (plain.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) ?? []).length;
  // 実装・運用の記事は表や条件を照合しながら読むため、一般的な軽い読み物より控えめに置く。
  const perMinute = locale === "ja" ? 400 : 170;
  return Math.max(1, Math.ceil(size / perMinute));
}

async function parse(locale: Locale, file: string): Promise<Article | null> {
  const raw = await readFile(join(localeDir(locale), file), "utf8");
  const { data, content } = matter(raw);
  const parsed = FrontmatterSchema.safeParse(data);
  if (!parsed.success) {
    console.warn(`[content] invalid frontmatter: ${locale}/${file}`, parsed.error.issues);
    return null;
  }
  return {
    ...parsed.data,
    // 公開範囲は連載の既定値を引き継ぐ。記事ごとに書かなくてよいようにする
    access: parsed.data.access ?? COLUMNS[parsed.data.column].defaultAccess,
    slug: file.replace(/\.mdx?$/, ""),
    locale,
    body: content.trim(),
    readingMinutes: estimateReadingMinutes(content, locale),
  };
}

export async function listArticles(locale: Locale): Promise<Article[]> {
  let files: string[];
  try {
    files = (await readdir(localeDir(locale))).filter((f) => /\.mdx?$/.test(f));
  } catch {
    return [];
  }
  const articles = (await Promise.all(files.map((f) => parse(locale, f)))).filter(
    (a): a is Article => a !== null,
  );
  return articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function listByColumn(locale: Locale, column: ColumnKey): Promise<Article[]> {
  return (await listArticles(locale)).filter((a) => a.column === column);
}

export async function getArticle(locale: Locale, slug: string): Promise<Article | null> {
  for (const ext of ["mdx", "md"]) {
    try {
      return await parse(locale, `${slug}.${ext}`);
    } catch {
      /* 次の拡張子を試す */
    }
  }
  return null;
}

/** 同じ group を持つ他言語版。hreflang の出力に使う */
export async function findTranslations(
  group: string,
): Promise<{ locale: Locale; slug: string }[]> {
  const out: { locale: Locale; slug: string }[] = [];
  for (const locale of LOCALES) {
    for (const article of await listArticles(locale)) {
      if (article.group === group) out.push({ locale, slug: article.slug });
    }
  }
  return out;
}

/**
 * ペイウォール。要約と冒頭は必ずタダで配る（00-thesis.md 5）。
 * 浅く広くかけると拡散が止まり、獲得が死ぬ。
 */
export function previewOf(article: Article, ratio = 0.3): string {
  const paragraphs = article.body.split(/\n{2,}/);
  const take = Math.max(2, Math.ceil(paragraphs.length * ratio));
  return paragraphs.slice(0, take).join("\n\n");
}

export function resolveLocale(input: string | undefined): Locale {
  return (LOCALES as readonly string[]).includes(input ?? "") ? (input as Locale) : DEFAULT_LOCALE;
}
