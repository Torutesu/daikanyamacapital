import type { SocialPlatform } from "@dkc/db";
import { WEEKLY_SLOTS, jst, type SlotSpec } from "./schedule";
import { buildVideoScript, formatScript } from "./script";

/**
 * 1本 → 多アセットのリパーパス（03-distribution.md 3）。
 *
 * ここは意図的に「テンプレート」であり、LLM を呼ばない。
 *   - 原価ゼロで毎週確実に回る（＝床が落ちない）
 *   - 数字の解釈を機械に書かせない（05-architecture.md 6 の原則）
 * 語り口の肉付けは編集者が管理画面で上書きする前提。
 */

export type RankingItem = { label: string; value: number };

export type RepurposeInput = {
  articleSlug: string;
  title: { ja: string; en: string };
  summary: { ja: string; en: string };
  items: RankingItem[];
  unit?: string;
  /** 記事の正規 URL（末尾に付ける。1ポスト目には入れない） */
  url: { ja: string; en: string };
  /** 図の URL。比率ごとに用意する */
  media: { aspect: string; url: string }[];
  /** 週の起点。ここから WEEKLY_SLOTS の曜日・時刻を解決する */
  weekOf: Date;
  campaign: string; // '2026w34'
};

export type DraftPost = {
  article_slug: string;
  platform: SocialPlatform;
  locale: "ja" | "en";
  variant: string;
  body: string;
  media: { kind: "image" | "video"; url: string; aspect: string }[];
  scheduled_at: string;
  status: "draft";
};

export type EditorialRepurposeInput = {
  articleId: string;
  articleSlug: string;
  locale: "ja" | "en";
  title: string;
  summary: string;
  /** 本文から編集者が確定した要点。未指定なら summary を使う。 */
  highlights?: string[];
  url: string;
  scheduledFrom: Date;
};

export type EditorialDraftPost = DraftPost & { editorial_article_id: string };

const fmt = (v: number, unit: string | undefined, locale: "ja" | "en") =>
  `${new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US", {
    maximumFractionDigits: 1,
  }).format(v)}${unit ?? ""}`;

function trackedUrl(url: string, platform: SocialPlatform, locale: "ja" | "en", campaign: string) {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}src=${platform}&lang=${locale}&c=${campaign}`;
}

function buildBody(input: RepurposeInput, slot: SlotSpec): string {
  const { locale, platform, variant } = slot;
  const title = input.title[locale];
  const top = input.items.slice(0, 5);
  const link = trackedUrl(input.url[locale], platform, locale, input.campaign);

  const list = (n: number) =>
    input.items
      .slice(0, n)
      .map((it, i) => `${i + 1}. ${it.label} ${fmt(it.value, input.unit, locale)}`)
      .join("\n");

  if (platform === "x" && variant === "thread") {
    // 1ポスト目にリンクを置かない（配信面でも課金面でも不利）
    const head = locale === "ja" ? `${title}\n\n上位5件はこの通り。` : `${title}\n\nTop 5:`;
    const tail =
      locale === "ja"
        ? `全順位と時系列データはこちら\n${link}`
        : `Full ranking and time series:\n${link}`;
    return [head, list(5), tail].join("\n\n");
  }

  if (platform === "x") {
    const item = top[Number(variant.split("-")[1] ?? 1) - 1] ?? top[0]!;
    return locale === "ja"
      ? `${item.label}：${fmt(item.value, input.unit, locale)}\n\n${input.summary.ja}`
      : `${item.label}: ${fmt(item.value, input.unit, locale)}\n\n${input.summary.en}`;
  }

  if (platform === "instagram" && variant === "carousel") {
    // 表紙で TOP10 と出し、1位だけ伏せる（保存とシェアが伸びる）
    return `${title}\n\n${list(9)}\n\n1位はスワイプして確認\n\nプロフィールのリンクから全順位が見られます`;
  }

  if (platform === "instagram" || platform === "tiktok") {
    // 動画は人が撮る。ここが出すのは秒単位まで確定した台本だけ
    return formatScript(
      buildVideoScript({
        title,
        summary: input.summary[locale],
        items: input.items,
        unit: input.unit ?? "",
        locale,
        variant,
      }),
      locale,
    );
  }

  if (platform === "note") {
    return `${title}\n\n${input.summary.ja}\n\n${list(10)}\n\n──\nデータの全順位・時系列・CSV は本記事の元ページで公開しています。\n${link}`;
  }

  if (platform === "substack") {
    return `${title}\n\n${input.summary.en}\n\n${list(10)}\n\nFull ranking, time series and CSV:\n${link}`;
  }

  // newsletter
  return `${title}\n\n${input.summary[locale]}\n\n${list(10)}\n\n${link}`;
}

function pickMedia(input: RepurposeInput, slot: SlotSpec): DraftPost["media"] {
  const want =
    slot.platform === "instagram" && slot.variant === "carousel" ? "4:5"
    : slot.platform === "tiktok" || slot.variant.startsWith("reel") ? "9:16"
    : "1:1";
  const hit = input.media.find((m) => m.aspect === want) ?? input.media[0];
  if (!hit) return [];
  const kind = want === "9:16" ? "video" : "image";
  return [{ kind, url: hit.url, aspect: hit.aspect }];
}

/** 週次データ1本 → 全プラットフォームの下書き */
export function repurpose(input: RepurposeInput, slots: SlotSpec[] = WEEKLY_SLOTS): DraftPost[] {
  return slots.map((slot) => ({
    article_slug: input.articleSlug,
    platform: slot.platform,
    locale: slot.locale,
    variant: slot.variant,
    body: buildBody(input, slot),
    media: pickMedia(input, slot),
    scheduled_at: jst(input.weekOf, slot.weekday, slot.hour, slot.minute ?? 0).toISOString(),
    status: "draft" as const,
  }));
}

/**
 * 一般記事から配信面ごとの「編集可能な下書き」を作る。
 * 事実を足さず、記事タイトル・要約・編集者が選んだ要点だけを再構成する。
 */
export function repurposeEditorialArticle(input: EditorialRepurposeInput): EditorialDraftPost[] {
  const points = (input.highlights?.filter(Boolean).slice(0, 5) ?? []);
  const highlights = points.length > 0 ? points : [input.summary];
  const tracked = (platform: SocialPlatform) => trackedUrl(
    input.url,
    platform,
    input.locale,
    `article-${input.articleSlug}`,
  );
  const at = (hours: number) => new Date(input.scheduledFrom.getTime() + hours * 60 * 60 * 1000).toISOString();
  const isJa = input.locale === "ja";
  const bullets = highlights.map((point, index) => `${index + 1}. ${point}`).join("\n");
  const base = {
    editorial_article_id: input.articleId,
    article_slug: input.articleSlug,
    locale: input.locale,
    media: [],
    status: "draft" as const,
  };

  const drafts: EditorialDraftPost[] = [
    {
      ...base,
      platform: "x",
      variant: "thread",
      body: `${input.title}\n\n${bullets}\n\n${isJa ? "本文と根拠" : "Full article and sources"}:\n${tracked("x")}`,
      scheduled_at: at(1),
    },
    {
      ...base,
      platform: "instagram",
      variant: "carousel-copy",
      body: `${input.title}\n\n${bullets}\n\n${input.summary}\n\n${isJa ? "プロフィールのリンクから本文へ" : "Read the full article from the link in bio"}`,
      scheduled_at: at(4),
    },
    {
      ...base,
      platform: "tiktok",
      variant: "short-script",
      body: `${isJa ? "［ショート動画台本］" : "[Short video script]"}\n0-3s: ${input.title}\n3-12s: ${highlights[0]}\n12-24s: ${highlights.slice(1).join(" / ") || input.summary}\n24-30s: ${isJa ? "根拠と全文はプロフィールから" : "Sources and full article in bio"}`,
      scheduled_at: at(8),
    },
  ];

  if (input.locale === "ja") {
    drafts.push({
      ...base,
      platform: "note",
      variant: "excerpt",
      body: `${input.title}\n\n${input.summary}\n\n${bullets}\n\n──\n出典と全文：${tracked("note")}`,
      scheduled_at: at(24),
    });
  } else {
    drafts.push({
      ...base,
      platform: "substack",
      variant: "excerpt",
      body: `${input.title}\n\n${input.summary}\n\n${bullets}\n\nSources and full article: ${tracked("substack")}`,
      scheduled_at: at(24),
    });
  }

  drafts.push({
    ...base,
    platform: "newsletter",
    variant: "article",
    body: `${input.title}\n\n${input.summary}\n\n${tracked("newsletter")}`,
    scheduled_at: at(2),
  });
  return drafts;
}
