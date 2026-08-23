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
  /** free = 全文公開（＝ソーシャルの燃料）, member = 会員のみ全文 */
  access: z.enum(["free", "member"]).default("member"),
  tags: z.array(z.string()).default([]),
  /** 週次データ記事は自動生成の対象。人のエッセイと区別する */
  kind: z.enum(["data", "essay"]).default("essay"),
  /** note / Substack への転載状況（03-distribution.md 2） */
  syndication: z
    .object({ note: z.string().optional(), substack: z.string().optional() })
    .default({}),
});

export type Frontmatter = z.infer<typeof FrontmatterSchema>;

export type Article = Frontmatter & {
  slug: string;
  locale: Locale;
  body: string;
  readingMinutes: number;
};
