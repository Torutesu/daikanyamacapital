import {
  ASPECTS, CHART_STRINGS, FONT_STACK, GRID, INK_PRIMARY, INK_SECONDARY,
  SERIES, SERIES_EMPHASIS, SURFACE, type Aspect, type ChartLocale,
} from "./tokens";

export type RankingRow = { label: string; value: number };

export type RankingChartInput = {
  title: string;
  subtitle?: string;
  /** 「出典: 自社DB / 2026年8月時点」 — 数字の出所は必ず入れる */
  source: string;
  rows: RankingRow[];
  /** 値の単位。'%' や '円' など。ラベル整形だけの差なので言語非依存に保つ */
  unit?: string;
  locale: ChartLocale;
  aspect: Aspect;
  /** 強調する1本（既定は 1 位）。null を渡すと強調なし */
  emphasisIndex?: number | null;
};

const escapeXml = (s: string) =>
  s.replace(/[<>&"']/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!,
  );

const formatValue = (v: number, unit: string | undefined, locale: ChartLocale) =>
  `${new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    maximumFractionDigits: 1,
  }).format(v)}${unit ?? ""}`;

/**
 * 横棒のランキング図。
 *
 * マーク仕様:
 *  - データ側の端だけ 4px 角丸、基線側は角を落とさない
 *  - 棒どうしの間に必ず地の色が見える隙間を空ける
 *  - 軸と目盛りは後退させ、値は直接ラベルで置く（凡例は単一系列なので出さない）
 */
export function renderRankingChart(input: RankingChartInput): string {
  const { w, h } = ASPECTS[input.aspect];
  const t = CHART_STRINGS[input.locale];
  const rows = input.rows.slice(0, 12);
  const emphasis = input.emphasisIndex === undefined ? 0 : input.emphasisIndex;

  const pad = Math.round(w * 0.074);           // 80 @1080
  const titleSize = Math.round(w * 0.052);     // 56
  const subtitleSize = Math.round(w * 0.028);  // 30
  const labelSize = Math.round(w * 0.028);
  const valueSize = Math.round(w * 0.030);
  const sourceSize = Math.round(w * 0.020);

  const headerH = pad + titleSize + (input.subtitle ? subtitleSize + 18 : 0) + 56;
  const footerH = pad + sourceSize;
  const plotTop = headerH;
  const plotH = h - headerH - footerH;
  const plotW = w - pad * 2;

  const rowH = plotH / rows.length;
  const barH = Math.min(Math.round(rowH * 0.34), Math.round(w * 0.036));

  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  const radius = Math.max(4, Math.round(barH / 6));

  /** データ側の端だけ丸める。基線側は直角のまま。 */
  const barPath = (x: number, y: number, width: number, height: number) => {
    const r = Math.min(radius, width);
    return [
      `M ${x} ${y}`,
      `H ${x + width - r}`,
      `Q ${x + width} ${y} ${x + width} ${y + r}`,
      `V ${y + height - r}`,
      `Q ${x + width} ${y + height} ${x + width - r} ${y + height}`,
      `H ${x}`,
      "Z",
    ].join(" ");
  };

  const body = rows
    .map((row, i) => {
      const yLabel = plotTop + rowH * i + labelSize;
      const yBar = yLabel + 10;
      const width = Math.max(radius + 1, (Math.abs(row.value) / max) * plotW);
      const fill = i === emphasis ? SERIES_EMPHASIS : SERIES;
      const rank = input.locale === "ja" ? `${i + 1}${t.rank}` : `#${i + 1}`;
      return `
    <text x="${pad}" y="${yLabel}" font-size="${labelSize}" fill="${INK_PRIMARY}" font-weight="600"
      >${escapeXml(rank)}　${escapeXml(row.label)}</text>
    <text x="${w - pad}" y="${yLabel}" font-size="${valueSize}" fill="${INK_PRIMARY}"
      text-anchor="end" font-weight="700"
      >${escapeXml(formatValue(row.value, input.unit, input.locale))}</text>
    <path d="${barPath(pad, yBar, width, barH)}" fill="${fill}" />`;
    })
    .join("");

  const subtitle = input.subtitle
    ? `<text x="${pad}" y="${pad + titleSize + subtitleSize + 8}" font-size="${subtitleSize}"
         fill="${INK_SECONDARY}">${escapeXml(input.subtitle)}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"
  role="img" aria-label="${escapeXml(input.title)}">
  <rect width="${w}" height="${h}" fill="${SURFACE}" />
  <g font-family="${FONT_STACK}">
    <text x="${pad}" y="${pad + titleSize}" font-size="${titleSize}" fill="${INK_PRIMARY}"
      font-weight="700">${escapeXml(input.title)}</text>
    ${subtitle}
    <line x1="${pad}" y1="${plotTop - 28}" x2="${w - pad}" y2="${plotTop - 28}"
      stroke="${GRID}" stroke-width="2" />
    ${body}
    <text x="${pad}" y="${h - pad + sourceSize / 2}" font-size="${sourceSize}"
      fill="${INK_SECONDARY}">${escapeXml(`${t.source}: ${input.source}`)}</text>
    <text x="${w - pad}" y="${h - pad + sourceSize / 2}" font-size="${sourceSize}"
      fill="${INK_SECONDARY}" text-anchor="end">Daikanyama Capital</text>
  </g>
</svg>`;
}

/** 1つのデータから、必要な比率×言語のぶんだけ図を焼く（言語別ラベルは呼び出し側が渡す） */
export function renderRankingSet(
  base: Omit<RankingChartInput, "aspect">,
  aspects: Aspect[] = ["1:1", "4:5", "9:16"],
): { aspect: Aspect; svg: string }[] {
  return aspects.map((aspect) => ({ aspect, svg: renderRankingChart({ ...base, aspect }) }));
}
