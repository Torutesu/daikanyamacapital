import type { RankingItem } from "./repurpose";

/**
 * 動画の台本。
 *
 * 動画そのものは人が撮る。ここが出すのは「読めばそのまま撮れる」台本だけで、
 * 尺・画面に出す文字・読み上げ文を秒単位で確定させる。
 * 撮影者が考える余地を残さないことが、週4〜5本を回すための唯一の条件。
 */

export type VideoScript = {
  totalSeconds: number;
  beats: {
    from: number;
    to: number;
    role: "hook" | "context" | "list" | "cta";
    /** 画面に出す文字（そのままテロップにする） */
    onScreen: string;
    /** 読み上げる文（そのまま喋る） */
    voice: string;
  }[];
  shootingNotes: string[];
};

const fmt = (v: number, unit: string, locale: "ja" | "en") =>
  `${new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    maximumFractionDigits: 1,
  }).format(v)}${unit}`;

export function buildVideoScript(input: {
  title: string;
  summary: string;
  items: RankingItem[];
  unit: string;
  locale: "ja" | "en";
  /** short-a は1位を最初に出す型、short-b は1位を最後まで伏せる型 */
  variant: "short-a" | "short-b" | string;
}): VideoScript {
  const { items, unit, locale } = input;
  const top = items[0]!;
  const revealLast = input.variant === "short-b";
  const listed = revealLast ? items.slice(1, 6).reverse() : items.slice(0, 5);

  const hookVoice = revealLast
    ? locale === "ja"
      ? `${input.title}。1位は最後に出します。`
      : `${input.title}. Number one at the end.`
    : locale === "ja"
      ? `${top.label}、${fmt(top.value, unit, locale)}。`
      : `${top.label}: ${fmt(top.value, unit, locale)}.`;

  const beats: VideoScript["beats"] = [
    {
      from: 0,
      to: 2,
      role: "hook",
      // 最初の1.5秒で数字を出す。ここを外すと以降は見られない
      onScreen: revealLast ? input.title : `${top.label} ${fmt(top.value, unit, locale)}`,
      voice: hookVoice,
    },
    {
      from: 2,
      to: 8,
      role: "context",
      onScreen: input.title,
      voice: input.summary,
    },
  ];

  const listStart = 8;
  const perItem = 3.5;
  listed.forEach((item, i) => {
    const rank = revealLast ? 6 - i : i + 1;
    beats.push({
      from: listStart + perItem * i,
      to: listStart + perItem * (i + 1),
      role: "list",
      onScreen: `${rank}. ${item.label}　${fmt(item.value, unit, locale)}`,
      voice:
        locale === "ja"
          ? `${rank}位、${item.label}、${fmt(item.value, unit, locale)}。`
          : `Number ${rank}, ${item.label}, ${fmt(item.value, unit, locale)}.`,
    });
  });

  const afterList = listStart + perItem * listed.length;

  if (revealLast) {
    beats.push({
      from: afterList,
      to: afterList + 4,
      role: "list",
      onScreen: `1. ${top.label}　${fmt(top.value, unit, locale)}`,
      voice:
        locale === "ja"
          ? `そして1位が、${top.label}。${fmt(top.value, unit, locale)}です。`
          : `And number one: ${top.label}, ${fmt(top.value, unit, locale)}.`,
    });
  }

  const ctaFrom = revealLast ? afterList + 4 : afterList;
  beats.push({
    from: ctaFrom,
    to: ctaFrom + 4,
    role: "cta",
    onScreen: locale === "ja" ? "全順位はプロフィールから" : "Full ranking in bio",
    voice:
      locale === "ja"
        ? "全順位と、過去5年の推移はプロフィールのリンクから見られます。"
        : "Full ranking and five years of history — link in bio.",
  });

  return {
    totalSeconds: Math.round(ctaFrom + 4),
    beats,
    shootingNotes: [
      locale === "ja"
        ? "画面は 9:16 の図をゆっくり縦にスクロール。顔出しは任意。"
        : "Screen: slowly scroll the 9:16 chart vertically. Face optional.",
      locale === "ja"
        ? "テロップは onScreen をそのまま使う。言い換えない（数字の誤りが混ざる）。"
        : "Use onScreen text verbatim. Do not paraphrase — that's how numbers get wrong.",
      locale === "ja"
        ? "BGM は入れてよいが、読み上げが埋もれない音量で。"
        : "Music is fine, but keep the voice on top.",
    ],
  };
}

/** 台本を管理画面とコピペ用の1本のテキストにする */
export function formatScript(script: VideoScript, locale: "ja" | "en"): string {
  const head =
    locale === "ja"
      ? `［台本 / 想定尺 ${script.totalSeconds}秒］`
      : `[Script / ~${script.totalSeconds}s]`;
  const body = script.beats
    .map(
      (b) =>
        `${b.from.toFixed(1)}-${b.to.toFixed(1)}s [${b.role}]\n  画面: ${b.onScreen}\n  読み: ${b.voice}`,
    )
    .join("\n");
  const notes = script.shootingNotes.map((n) => `・${n}`).join("\n");
  return `${head}\n${body}\n\n${locale === "ja" ? "撮影メモ" : "Notes"}\n${notes}`;
}
