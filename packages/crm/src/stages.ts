/**
 * ライフサイクル段階。
 *
 * 段階は手で触らない。イベントから機械的に決まる。
 * 「誰かが優良顧客だと思ったからタグを付けた」という運用は、人が増えた瞬間に破綻する。
 */
export const STAGES = ["lead", "subscriber", "activated", "member", "advocate", "churned"] as const;
export type Stage = (typeof STAGES)[number];

export type StageSignals = {
  hasEmail: boolean;
  /** 有料の権限を持っているか */
  isPaying: boolean;
  /** アプリを使ったか / 記事を3本以上読んだか */
  activated: boolean;
  /** 紹介・引用・コミュニティ投稿など、外に向けて動いたか */
  advocated: boolean;
  canceledAt: string | null;
};

/**
 * 段階の決定。上から順に評価し、最初に当たったものを採る。
 * 「一度 member になったら永遠に member」にはしない。解約は churned に落とす。
 */
export function resolveStage(s: StageSignals): Stage {
  if (s.isPaying && s.advocated) return "advocate";
  if (s.isPaying) return "member";
  if (s.canceledAt) return "churned";
  if (s.activated) return "activated";
  if (s.hasEmail) return "subscriber";
  return "lead";
}

/**
 * 04-economics.md のファネルに対応する段階遷移。
 * ここに出てこない遷移は測らない（測る対象を増やすと判断が鈍る）。
 */
export const TRACKED_TRANSITIONS = [
  ["lead", "subscriber"],       // 無料登録
  ["subscriber", "activated"],  // 使った / 読んだ
  ["activated", "member"],      // 有料転換（最も効くのはここ）
  ["member", "churned"],        // 解約
  ["churned", "member"],        // 復帰
] as const;
