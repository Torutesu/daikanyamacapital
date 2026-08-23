import type { SocialPlatform } from "@dkc/db";
import { manualAdapter } from "./manual";
import { createPostizAdapter } from "./postiz";
import { createXAdapter, readXCredentials } from "./x";
import type { PlatformAdapter } from "./types";

export * from "./types";
export { manualAdapter, createXAdapter, createPostizAdapter, readXCredentials };

/**
 * どのアダプタを使うかは env だけで決まる。段階的に自動化を進められる。
 *
 *   何も設定しない       → 全部 manual（生成した本文と素材を管理画面から手で投稿）
 *   X の資格情報あり     → X だけ自動、他は manual
 *   POSTIZ_URL あり      → Postiz が対応する全プラットフォームを自動
 */
export function resolveAdapter(platform: SocialPlatform): PlatformAdapter {
  const postizUrl = process.env.POSTIZ_URL;
  const postizKey = process.env.POSTIZ_API_KEY;
  if (postizUrl && postizKey) return createPostizAdapter(postizUrl, postizKey);

  if (platform === "x") {
    const creds = readXCredentials();
    if (creds) return createXAdapter(creds);
  }
  return manualAdapter;
}
