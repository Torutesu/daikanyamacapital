import type { BrowserContext } from "playwright-core";
import { humanPause } from "../browser";
import type { PostOutcome } from "./note";

/**
 * Substack への投稿。note と同じ理由（投稿 API が存在しない）でブラウザ自動化を使う。
 *
 * 既定では「下書きとして保存」までにしてある。英語圏は Recommendations が生命線で、
 * 配信の失敗が購読解除に直結するため、送信ボタンは人が押す設計にしている。
 * SUBSTACK_AUTO_SEND=1 を立てると配信まで自動化する。
 */
const SELECTORS = {
  titleInput: 'textarea[placeholder*="Title"], input[placeholder*="Title"]',
  bodyEditor: '[contenteditable="true"]',
  continueButton: 'button:has-text("Continue")',
  sendButton: 'button:has-text("Send to everyone now"), button:has-text("Publish")',
};

export type SubstackInput = { title: string; body: string; dryRun: boolean };

export async function postToSubstack(
  context: BrowserContext,
  input: SubstackInput,
): Promise<PostOutcome> {
  const publication = process.env.SUBSTACK_PUBLICATION;
  if (!publication) throw new Error("SUBSTACK_PUBLICATION is not set (e.g. daikanyamacapital)");

  const page = await context.newPage();
  await page.goto(`https://${publication}.substack.com/publish/post?type=newsletter`, {
    waitUntil: "domcontentloaded",
  });

  const title = page.locator(SELECTORS.titleInput).first();
  await title.waitFor({ state: "visible", timeout: 20_000 }).catch(() => {
    throw new Error("substack: 編集画面が開けない。storageState が失効している可能性が高い");
  });

  await title.fill(input.title);
  await humanPause(page);

  const body = page.locator(SELECTORS.bodyEditor).first();
  await body.click();
  await page.keyboard.type(input.body);
  await humanPause(page);

  if (input.dryRun || process.env.SUBSTACK_AUTO_SEND !== "1") {
    // Substack は入力すると自動保存される。下書きのまま残す
    const screenshot = await page.screenshot({ fullPage: true });
    const url = page.url();
    await page.close();
    return { url, screenshot };
  }

  await page.locator(SELECTORS.continueButton).first().click();
  await humanPause(page);
  await page.locator(SELECTORS.sendButton).first().click();
  await page.waitForTimeout(5_000);

  const url = page.url();
  await page.close();
  return { url };
}
