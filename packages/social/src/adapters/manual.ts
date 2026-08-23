import type { SocialPost } from "@dkc/db";
import type { PlatformAdapter, PublishResult } from "./types";

/**
 * 手動アダプタ。
 *
 * note は公開の投稿 API を提供していないので、恒久的にここ。
 * IG / TikTok も、Meta のアプリ審査（2〜4週）と TikTok の直接投稿承認が下りるまではここ。
 * 「審査待ちで運用が止まる」ことを避けるための既定値であり、後退ではない。
 */
export const manualAdapter: PlatformAdapter = {
  platform: "*",
  canAutoPublish: () => false,
  async publish(post: SocialPost): Promise<PublishResult> {
    return {
      ok: false,
      needsHuman: true,
      retryable: false,
      error: `${post.platform} は手動投稿。管理画面のキューから本文と素材をコピーして投稿する`,
    };
  },
};
