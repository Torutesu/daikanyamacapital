import type { Locale } from "./schema";

/**
 * 連載（コラム）の定義。
 *
 * サイトの構造はここが決める。ホームのセクション、ナビ、連載トップ、
 * どの連載を無料にするかが全部この1箇所から出る。
 */
export const COLUMN_KEYS = ["buildlog", "watch", "practice", "essay"] as const;
export type ColumnKey = (typeof COLUMN_KEYS)[number];

export type ColumnDefinition = {
  key: ColumnKey;
  title: Record<Locale, string>;
  tagline: Record<Locale, string>;
  cadence: Record<Locale, string>;
  /** 既定の公開範囲。記事側の frontmatter で上書きできる */
  defaultAccess: "free" | "member";
  /** ホームに並べる順。ナビの順もこれに従う */
  order: number;
};

export const COLUMNS: Record<ColumnKey, ColumnDefinition> = {
  buildlog: {
    key: "buildlog",
    title: { ja: "制作ログ", en: "Build Log" },
    tagline: {
      ja: "出したもの、うまくいかなかったこと、数字。作っている途中をそのまま出す。",
      en: "What we shipped, what broke, and the numbers behind it.",
    },
    cadence: { ja: "毎週金曜・全文無料", en: "Every Friday · always free" },
    // 制作ログは絶対に有料にしない。信頼の source であり拡散装置でもあるため
    defaultAccess: "free",
    order: 1,
  },
  watch: {
    key: "watch",
    title: { ja: "定点観測", en: "The Watch" },
    tagline: {
      ja: "AI プロダクトの価格・モデル・機能を、同じタスクを流して毎週測る。意見ではなく測定を出す。",
      en: "We run the same tasks through AI products every week and publish what changed.",
    },
    cadence: { ja: "毎週火曜・要約は無料", en: "Every Tuesday · summary free" },
    defaultAccess: "member",
    order: 2,
  },
  practice: {
    key: "practice",
    title: { ja: "実践", en: "Practice" },
    tagline: {
      ja: "今週、実際に使って楽になった手順。",
      en: "The workflow that actually saved us time this week.",
    },
    cadence: { ja: "月2本", en: "Twice a month" },
    defaultAccess: "member",
    order: 3,
  },
  essay: {
    key: "essay",
    title: { ja: "批評", en: "Essays" },
    tagline: {
      ja: "テクノロジーと人。仕事・思考・美意識がどう変わるか。",
      en: "Technology and people — how work, thought and taste change.",
    },
    cadence: { ja: "月1本", en: "Monthly" },
    defaultAccess: "member",
    order: 4,
  },
};

export const ORDERED_COLUMNS = Object.values(COLUMNS).sort((a, b) => a.order - b.order);

export function isColumnKey(value: string): value is ColumnKey {
  return (COLUMN_KEYS as readonly string[]).includes(value);
}
