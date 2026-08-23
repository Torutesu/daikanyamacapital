import type { SocialPlatform, SocialPost } from "@dkc/db";

export type PublishResult =
  | { ok: true; externalId?: string; externalUrl?: string }
  | { ok: false; error: string; retryable: boolean }
  /** 人間が投稿するしかないもの（note、審査前の IG / TikTok）。失敗ではない。 */
  | { ok: false; needsHuman: true; error: string; retryable: false };

export interface PlatformAdapter {
  readonly platform: SocialPlatform | "*";
  /** 自動投稿できるか。false なら管理画面の手動キューに出す */
  canAutoPublish(platform: SocialPlatform): boolean;
  publish(post: SocialPost): Promise<PublishResult>;
}
