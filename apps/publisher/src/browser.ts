import { chromium, type Browser, type BrowserContext } from "playwright-core";

/**
 * note と Substack には投稿 API が存在しないため、ここだけブラウザ自動化を使う。
 *
 * 自分のアカウントに自分の記事を、週に数回投稿するだけなので、
 * スクレイピングでも他人への自動操作でもない。IG / TikTok に同じ手を使わないのは、
 * 前者はアカウント停止率が桁違いに高く、後者は未承認クライアント経由の投稿が
 * 非公開扱いになって再生数が出ないため。効果がないものにリスクを払う理由がない。
 *
 * Vercel の serverless では動かないので、この実行体は GitHub Actions から起動する。
 */

export const CHROMIUM_PATH =
  process.env.CHROMIUM_PATH ?? "/root/.cache/ms-playwright/chromium/chrome-linux/chrome";

export async function launch(): Promise<Browser> {
  return chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ? CHROMIUM_PATH : undefined,
    headless: process.env.HEADFUL !== "1",
    args: ["--disable-blink-features=AutomationControlled"],
  });
}

/**
 * ログイン状態は storageState（cookie + localStorage）で持ち回す。
 * パスワードは実行環境に置かない。`pnpm --filter @dkc/publisher login` で
 * 一度だけ手でログインし、その結果を Secrets に入れる。
 */
export async function contextFor(browser: Browser, stateEnvVar: string): Promise<BrowserContext> {
  const raw = process.env[stateEnvVar];
  if (!raw) throw new Error(`${stateEnvVar} is not set — run the login script first`);
  const storageState = JSON.parse(
    raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8"),
  );
  return browser.newContext({
    storageState,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    viewport: { width: 1440, height: 900 },
  });
}

/** 人間の速度に近づける。連続投稿しないための最低限の間隔 */
export async function humanPause(page: { waitForTimeout(ms: number): Promise<void> }) {
  await page.waitForTimeout(1200 + Math.floor(Math.random() * 1800));
}
