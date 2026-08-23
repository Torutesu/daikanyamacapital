import { z } from "zod";

export const LOCALES = ["ja", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ja";

/**
 * 記事の frontmatter。
 *
 * group = translation_group_id（05-architecture.md 4-(2)）。
 * 同じ記事の言語違いを束ねる ID。本文を1レコードに多言語カラムで持たないのは、
 * 言語ごとに公開日も図も異なるため。
 */
export const FrontmatterSchema = z.object({
  title: z.string(),
  /** 同一記事の言語違いを束ねる ID。翻訳がまだ無くても必ず付ける */
  group: z.string(),
  publishedAt: z.string(),
  summary: z.string(),
  /** どの連載に属するか。サイトの構造はこれで決まる（columns.ts） */
  column: z.enum(["buildlog", "watch", "practice", "essay"]),
  author: z.string(),
  /**
   * 公開範囲。省略すると連載の既定値（COLUMNS[column].defaultAccess）を使う。
   * 制作ログは既定で free。ここを個別に締めることは基本しない。
   */
  access: z.enum(["free", "member"]).optional(),
  tags: z.array(z.string()).default([]),
  /** note / Substack への転載状況（03-distribution.md 2） */
  syndication: z
    .object({ note: z.string().optional(), substack: z.string().optional() })
    .default({}),
});

export type Frontmatter = z.infer<typeof FrontmatterSchema>;

export type Article = Omit<Frontmatter, "access"> & {
  access: "free" | "member";
  slug: string;
  locale: Locale;
  body: string;
  readingMinutes: number;
};
