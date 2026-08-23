import type { ColumnKey, Locale } from "@dkc/content";

/**
 * ホームの節の並び。
 *
 * 参考にした媒体の情報設計をそのまま踏襲している。節を足したり間引いたりしない。
 * 中身が無い節も枠は出す（何をそこに置くべきかが分からなくなるため）。
 *
 * 参考の並び:
 *   アンカー企画 / 最新 / 最新のエッセイ / プロダクト / 近日公開 /
 *   スタジオ / テーマ別 ×4 / 連載から / ポッドキャスト / 法人向け
 */
export type HomeSection = {
  key: string;
  title: Record<Locale, string>;
  /** 何で引くか。column か tag のどちらか */
  source: { kind: "column"; column: ColumnKey } | { kind: "tag"; tag: string } | { kind: "latest" };
  count: number;
  /** 1行に何枚並べるか */
  across: 3 | 4 | 5;
  /** その節に置くべきものの説明。空のときにこれを出す */
  hint: Record<Locale, string>;
};

export const HOME_SECTIONS: HomeSection[] = [
  {
    key: "recent",
    title: { ja: "最新", en: "Recent" },
    source: { kind: "latest" },
    count: 3,
    across: 3,
    hint: { ja: "直近の記事が3本並びます。", en: "The three most recent pieces." },
  },
  {
    key: "essays",
    title: { ja: "最新のエッセイ", en: "Recent Essays" },
    source: { kind: "column", column: "essay" },
    count: 5,
    across: 5,
    hint: { ja: "批評の連載から5本。", en: "Five from the essays column." },
  },
  // ここにプロダクト節と「近日公開」が入る（page.tsx が直接描く）
  {
    key: "studio",
    title: { ja: "スタジオ", en: "Studio" },
    source: { kind: "tag", tag: "studio" },
    count: 4,
    across: 4,
    hint: {
      ja: "実装の知見。tags に studio を付けた記事がここに入ります。",
      en: "Engineering notes. Tag articles with `studio`.",
    },
  },
  {
    key: "watch",
    title: { ja: "定点観測", en: "The Watch" },
    source: { kind: "column", column: "watch" },
    count: 4,
    across: 4,
    hint: { ja: "定点観測の連載から4本。", en: "Four from The Watch." },
  },
  {
    key: "practice",
    title: { ja: "実践", en: "Putting AI to Work" },
    source: { kind: "column", column: "practice" },
    count: 4,
    across: 4,
    hint: { ja: "実践の連載から4本。", en: "Four from Practice." },
  },
  {
    key: "building",
    title: { ja: "作り方の話", en: "How We Build" },
    source: { kind: "column", column: "buildlog" },
    count: 4,
    across: 4,
    hint: { ja: "制作ログから4本。", en: "Four from the Build Log." },
  },
  {
    key: "writing",
    title: { ja: "書くことの話", en: "The Craft of Writing" },
    source: { kind: "tag", tag: "writing" },
    count: 4,
    across: 4,
    hint: {
      ja: "書くことについての記事。tags に writing を付けるとここに入ります。",
      en: "Tag articles with `writing`.",
    },
  },
];
