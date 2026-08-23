/**
 * 週次オペレーション（03-distribution.md 5）を時刻に落とす。
 *
 * 「まとめ撮り・まとめ予約」が前提。毎日その日に作る運用は3週間で必ず崩れるので、
 * 木曜に1週間ぶんを全部キューへ入れる形にしてある。
 */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = 日

/** JST 固定。会員も読者も日本時間で生活しているため、UTC で持ちつつ JST で組む */
const JST_OFFSET_MINUTES = 9 * 60;

export function jst(base: Date, weekday: Weekday, hour: number, minute = 0): Date {
  const d = new Date(base);
  const current = ((d.getUTCDay() + 7) % 7) as Weekday;
  const delta = (weekday - current + 7) % 7;
  d.setUTCDate(d.getUTCDate() + delta);
  d.setUTCHours(hour, minute, 0, 0);
  d.setUTCMinutes(d.getUTCMinutes() - JST_OFFSET_MINUTES);
  return d;
}

export type SlotSpec = {
  platform: "x" | "instagram" | "tiktok" | "youtube" | "note" | "substack" | "newsletter";
  locale: "ja" | "en";
  variant: string;
  weekday: Weekday;
  hour: number;
  minute?: number;
};

/**
 * 1本の週次データ記事から生まれる配信スロット。
 * ここを増やせば配信面が増える。順番と時刻は 03-distribution.md の型に対応している。
 */
export const WEEKLY_SLOTS: SlotSpec[] = [
  { platform: "newsletter", locale: "ja", variant: "weekly",   weekday: 2, hour: 7 },
  { platform: "x",          locale: "ja", variant: "thread",   weekday: 2, hour: 8 },
  { platform: "x",          locale: "ja", variant: "chart-1",  weekday: 2, hour: 12, minute: 15 },
  { platform: "x",          locale: "ja", variant: "chart-2",  weekday: 3, hour: 8 },
  { platform: "x",          locale: "ja", variant: "chart-3",  weekday: 4, hour: 21 },
  { platform: "note",       locale: "ja", variant: "repost",   weekday: 3, hour: 10 },
  { platform: "instagram",  locale: "ja", variant: "carousel", weekday: 3, hour: 19 },
  { platform: "instagram",  locale: "ja", variant: "reel",     weekday: 5, hour: 19 },
  { platform: "tiktok",     locale: "ja", variant: "short-a",  weekday: 4, hour: 19 },
  { platform: "tiktok",     locale: "ja", variant: "short-b",  weekday: 6, hour: 11 },
  // 英語圏。数字は言語非依存なので同じデータから同時に出せる
  { platform: "substack",   locale: "en", variant: "weekly",   weekday: 2, hour: 21 },
  { platform: "x",          locale: "en", variant: "thread",   weekday: 2, hour: 22 },
];
