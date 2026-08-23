import type { RankingItem } from "@dkc/social";

/**
 * 週次データの取得。
 *
 * ここが自社DB（FUDOSAN DB / EDINET DB）に繋がる唯一の接点。
 * いまはスキャフォールドなので固定値を返している。実接続時はこの関数だけを差し替える。
 *
 * 返す数字の「解釈」はここでは作らない。何が起きたかだけを出し、
 * なぜ・だから何かは編集者が足す（05-architecture.md 6 / 02-editorial.md 6）。
 */
export type WeeklyDataset = {
  slug: string;
  title: { ja: string; en: string };
  subtitle: { ja: string; en: string };
  summary: { ja: string; en: string };
  source: string;
  unit: string;
  items: RankingItem[];
};

export async function getWeeklyDataset(campaign: string): Promise<WeeklyDataset> {
  return {
    slug: `land-price-stations-${campaign}`,
    title: {
      ja: "路線価が最も上がった駅 TOP10",
      en: "Top 10 stations by land-price growth",
    },
    subtitle: { ja: "前年比・東京23区", en: "YoY, 23 wards of Tokyo" },
    summary: {
      ja: "上位は都心の再開発沿線に集中し、上げ幅は前年より縮小した。",
      en: "Growth clustered along redevelopment lines, with a narrower spread than last year.",
    },
    source: "daikanyama capital / 国土交通省 地価公示",
    unit: "%",
    items: [
      { label: "虎ノ門ヒルズ", value: 18.4 },
      { label: "麻布台", value: 15.9 },
      { label: "高輪ゲートウェイ", value: 14.2 },
      { label: "日本橋", value: 11.8 },
      { label: "渋谷", value: 10.6 },
      { label: "田町", value: 9.4 },
      { label: "大手町", value: 8.7 },
      { label: "六本木", value: 8.1 },
      { label: "新橋", value: 7.5 },
      { label: "品川", value: 6.9 },
    ],
  };
}

/** ISO 週番号ベースのキャンペーン ID（UTM の c= と揃える） */
export function campaignId(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}w${String(week).padStart(2, "0")}`;
}
