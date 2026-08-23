import type { SocialPost } from "@dkc/db";
import type { PlatformAdapter, PublishResult } from "./types";

/**
 * Postiz（OSS のソーシャル予約投稿基盤）へ委譲するアダプタ。
 *
 * 自前ホストすれば月額はかからず、X / Instagram / TikTok / LinkedIn などの
 * OAuth 接続と予約実行を肩代わりしてくれる。
 *
 * ただし誤解しやすい点として、**セルフホストでもプラットフォーム側の審査は免除されない**。
 * Postiz は各プラットフォームに登録した「自分のアプリの資格情報」を使うだけなので、
 * Instagram のアプリ審査（2〜4週）と TikTok の直接投稿承認は結局こちらで取る必要がある。
 * Postiz が省いてくれるのは、OAuth トークン管理・再試行・スケジューラの実装コストであって、
 * 承認そのものではない。
 */
export function createPostizAdapter(baseUrl: string, apiKey: string): PlatformAdapter {
  return {
    platform: "*",
    canAutoPublish: () => true,
    async publish(post: SocialPost): Promise<PublishResult> {
      const res = await fetch(`${baseUrl.replace(/\/$/, "")}/public/v1/posts`, {
        method: "POST",
        headers: { Authorization: apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "now",
          posts: [
            {
              integration: { providerIdentifier: post.platform },
              value: [{ content: post.body, image: post.media.map((m) => ({ path: m.url })) }],
            },
          ],
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          retryable: res.status === 429 || res.status >= 500,
          error: `Postiz ${res.status}: ${(await res.text()).slice(0, 400)}`,
        };
      }
      return { ok: true };
    },
  };
}
