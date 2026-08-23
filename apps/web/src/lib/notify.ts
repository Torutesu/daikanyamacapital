import { signAction } from "./token";

/**
 * 承認待ちの通知。
 *
 * 「人が触るのはここだけ」を成立させるための唯一の出口。
 * Slack 互換の Incoming Webhook 形式で送る（Slack / Discord / 自前の中継のいずれでも受けられる）。
 * LINE に流したい場合は LINE Messaging API 側で同じ JSON を受けて push する。
 */
export type PendingPost = {
  id: string;
  platform: string;
  locale: string;
  variant: string | null;
  scheduled_at: string;
  body: string;
};

export async function notifyPendingApproval(
  baseUrl: string,
  posts: PendingPost[],
): Promise<void> {
  const webhook = process.env.APPROVAL_WEBHOOK_URL;
  const summary = summarize(baseUrl, posts);

  if (!webhook) {
    console.info("[notify] APPROVAL_WEBHOOK_URL 未設定のため通知をスキップ\n" + summary);
    return;
  }

  await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: summary }),
  }).catch((err) => console.warn("[notify] failed", err));
}

function summarize(baseUrl: string, posts: PendingPost[]): string {
  const lines = posts.slice(0, 12).map((p) => {
    const when = new Date(p.scheduled_at).toLocaleString("ja-JP", {
      timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
    const approve = `${baseUrl}/api/approve?t=${signAction("approve", p.id)}`;
    return `• ${when} ${p.platform}/${p.locale}${p.variant ? `/${p.variant}` : ""}\n  ${p.body.split("\n")[0]?.slice(0, 60)}…\n  承認: ${approve}`;
  });

  const approveAll = `${baseUrl}/api/approve?t=${signAction("approve_all", posts[0]?.id ?? "batch")}`;
  return [
    `今週の投稿 ${posts.length} 件が承認待ちです。`,
    ...lines,
    "",
    `まとめて承認: ${approveAll}`,
    `管理画面: ${baseUrl}/admin`,
  ].join("\n");
}
