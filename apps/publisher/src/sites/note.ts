import type { BrowserContext } from "playwright-core";
import { humanPause } from "../browser";

/**
 * note への投稿。
 *
 * セレクタは note 側の変更で必ず壊れる。壊れたときに「どこで」壊れたか分かるように、
 * 1箇所にまとめて、各ステップで明示的に失敗させている。
 * 静かに失敗して空の記事が公開されるより、落ちて通知が飛ぶ方がよい。
 */
const SELECTORS = {
  titleInput: 'textarea[placeholder*="記事タイトル"], textarea[placeholder*="タイトル"]',
  bodyEditor: '[contenteditable="true"]',
  publishStep: 'button:has-text("公開に進む"), button:has-text("公開設定")',
  publishConfirm: 'button:has-text("投稿する"), button:has-text("公開する")',
};

export type NoteInput = { title: string; body: string; dryRun: boolean };
export type PostOutcome = { url: string | null; screenshot?: Buffer };

export async function postToNote(
  context: BrowserContext,
  input: NoteInput,
): Promise<PostOutcome> {
  const page = await context.newPage();
  await page.goto("https://note.com/notes/new", { waitUntil: "domcontentloaded" });

  // ログインが切れていると編集画面に入れない。ここで気づけるようにする
  const title = page.locator(SELECTORS.titleInput).first();
  await title.waitFor({ state: "visible", timeout: 20_000 }).catch(() => {
    throw new Error("note: 編集画面が開けない。storageState が失効している可能性が高い");
  });

  await title.fill(input.title);
  await humanPause(page);

  const body = page.locator(SELECTORS.bodyEditor).first();
  await body.click();
  // 改行を保ったまま流し込む。paste ではなく type にすると note 側の整形が効く
  for (const paragraph of input.body.split("\n")) {
    await page.keyboard.type(paragraph);
    await page.keyboard.press("Enter");
  }
  await humanPause(page);

  if (input.dryRun) {
    const screenshot = await page.screenshot({ fullPage: true });
    await page.close();
    return { url: null, screenshot };
  }

  await page.locator(SELECTORS.publishStep).first().click();
  await humanPause(page);
  await page.locator(SELECTORS.publishConfirm).first().click();
  await page.waitForURL(/note\.com\/.+\/n\//, { timeout: 30_000 }).catch(() => {
    throw new Error("note: 公開後の URL に遷移しなかった。公開できたか手で確認すること");
  });

  const url = page.url();
  await page.close();
  return { url };
}
