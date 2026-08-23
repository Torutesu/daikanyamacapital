import type { RankingItem } from "@dkc/social";

/**
 * 週次の「床」。
 *
 * メディア事業の最大の死因は、書くネタが尽きること。それを構造で防ぐために、
 * 人の意欲に依存せず毎週必ず出るものを2本用意する。
 *
 *   床A: 制作ログ   — 自分たちが今週作ったもの。作っている限り必ずネタがある
 *   床B: 定点観測   — AI プロダクトの価格・モデル・機能の変化。数値なので図にできる
 *
 * この2本の上に、実践（ワークフロー）と批評（カルチャー）を乗せる。
 * 乗せ物が書けない週があっても、床は落ちない。
 */

// ------------------------------------------------------------------
// 床B: 定点観測（ランキング＝図にできる）
// ------------------------------------------------------------------

export type WeeklyDataset = {
  slug: string;
  title: { ja: string; en: string };
  subtitle: { ja: string; en: string };
  summary: { ja: string; en: string };
  source: string;
  unit: string;
  items: RankingItem[];
};

/**
 * 定点観測のデータ取得。
 *
 * いまは固定値。実接続時はここだけを差し替える（各プロダクトの公開価格ページと
 * 変更履歴を毎週取得して差分を取る）。
 * 数字の「解釈」はここでは作らない。何が起きたかだけを出し、なぜ・だから何かは
 * 編集者が足す（02-editorial.md 6）。
 */
export async function getWeeklyWatch(campaign: string): Promise<WeeklyDataset> {
  return {
    slug: `ai-tool-price-watch-${campaign}`,
    title: {
      ja: "AI ツールの実質単価が上がった順 TOP10",
      en: "Top 10 AI tools by effective price increase",
    },
    subtitle: { ja: "前四半期比・個人向けプラン", en: "QoQ, individual plans" },
    summary: {
      ja: "定額の据え置きと引き換えに従量部分が増え、実質単価は上がっている。",
      en: "Flat prices held, but metered usage grew — effective cost is up.",
    },
    source: "daikanyama capital 定点観測 / 各社の公開価格",
    unit: "%",
    items: [
      { label: "Tool A（エージェント）", value: 42.0 },
      { label: "Tool B（コード補完）", value: 31.5 },
      { label: "Tool C（検索）", value: 24.8 },
      { label: "Tool D（文章）", value: 19.2 },
      { label: "Tool E（音声）", value: 15.6 },
      { label: "Tool F（画像）", value: 12.1 },
      { label: "Tool G（メール）", value: 9.4 },
      { label: "Tool H（メモ）", value: 7.7 },
      { label: "Tool I（翻訳）", value: 5.3 },
      { label: "Tool J（要約）", value: 3.1 },
    ],
  };
}

// ------------------------------------------------------------------
// 床A: 制作ログ（数値ではないので図にしない）
// ------------------------------------------------------------------

export type BuildLog = {
  slug: string;
  title: { ja: string; en: string };
  /** 出荷したもの。リリースノートではなく「何を決めたか」を書く */
  shipped: string[];
  /** うまくいかなかったこと。ここが読まれる。隠すと制作ログの価値がゼロになる */
  failed: string[];
  /** 数字。使用量・課金・解約など、出せるものを出す */
  numbers: { label: string; value: string }[];
};

/**
 * 制作ログの取得。
 *
 * 実接続時は GitHub のコミット / リリースと、自社アプリの使用量から雛形を生成する。
 * ただし「失敗」だけは自動生成できない。ここは必ず人が書く。
 * 制作ログで読まれるのは出荷物ではなく判断と失敗なので、そこを自動化した瞬間に価値が消える。
 */
export async function getWeeklyBuildLog(campaign: string): Promise<BuildLog> {
  return {
    slug: `build-log-${campaign}`,
    title: { ja: "今週の制作ログ", en: "This week in the workshop" },
    shipped: [
      "承認フローを入れた。生成した投稿は承認するまで外に出ない",
      "note と Substack への自動投稿を分離した（API がないので実行体を別に置いた）",
    ],
    failed: [
      "ブラウザ自動化を IG にも広げようとして止めた。未承認クライアント経由は表示が伸びず、停止リスクだけ残る",
    ],
    numbers: [
      { label: "無料登録", value: "+38" },
      { label: "有料転換", value: "+4" },
      { label: "週次配信の到達率", value: "62%" },
    ],
  };
}

export function buildLogBody(log: BuildLog, locale: "ja" | "en"): string {
  const t = locale === "ja"
    ? { shipped: "出したもの", failed: "うまくいかなかったこと", numbers: "数字" }
    : { shipped: "Shipped", failed: "What didn't work", numbers: "Numbers" };

  return [
    log.title[locale],
    "",
    `【${t.shipped}】`,
    ...log.shipped.map((s) => `・${s}`),
    "",
    `【${t.failed}】`,
    ...log.failed.map((s) => `・${s}`),
    "",
    `【${t.numbers}】`,
    ...log.numbers.map((n) => `・${n.label}: ${n.value}`),
  ].join("\n");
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
