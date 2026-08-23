/**
 * 図のトークン。
 *
 * 05-architecture.md 4-(3) の要件:
 *   チャートを PNG で焼き込まない。データ＋「言語別ラベル」から毎回生成する。
 *   これができていれば週次データの英語版が実質ゼロコストで出る。
 */

export const SURFACE = "#fcfcfb";
export const INK_PRIMARY = "#0b0b0b";
export const INK_SECONDARY = "#52514e";
export const GRID = "#e6e5e1";

/** 単一系列なので1色。順位は位置と長さが符号化しているので、色で順位を表さない。 */
export const SERIES = "#2a78d6";
/** 「今週これを話している」1本だけを強調するときに使う */
export const SERIES_EMPHASIS = "#0d366b";

export const FONT_STACK =
  "'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans JP','Yu Gothic','Helvetica Neue',Arial,sans-serif";

export const ASPECTS = {
  "1:1": { w: 1080, h: 1080 },   // X
  "4:5": { w: 1080, h: 1350 },   // Instagram フィード / カルーセル
  "9:16": { w: 1080, h: 1920 },  // Reels / TikTok / Shorts
  "16:9": { w: 1920, h: 1080 },  // YouTube サムネ・記事内
} as const;

export type Aspect = keyof typeof ASPECTS;

export const CHART_STRINGS = {
  ja: { source: "出典", rank: "位", asOf: "時点" },
  en: { source: "Source", rank: "", asOf: "as of" },
} as const;

export type ChartLocale = keyof typeof CHART_STRINGS;
