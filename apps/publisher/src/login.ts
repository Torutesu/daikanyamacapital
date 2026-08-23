import { writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { CHROMIUM_PATH } from "./browser";

/**
 * 一度だけ手でログインして storageState を書き出す。
 *   HEADFUL=1 CHROMIUM_PATH=... pnpm --filter @dkc/publisher login note
 * 表示されたブラウザでログインし、ターミナルで Enter を押すと state.json が出力される。
 * その中身を base64 にして GitHub Secrets（NOTE_STORAGE_STATE 等）へ入れる。
 */
const TARGETS: Record<string, string> = {
  note: "https://note.com/login",
  substack: "https://substack.com/sign-in",
};

const target = process.argv[2] ?? "note";
const url = TARGETS[target];
if (!url) throw new Error(`unknown target: ${target}. use one of ${Object.keys(TARGETS).join(", ")}`);

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ? CHROMIUM_PATH : undefined,
  headless: false,
});
const context = await browser.newContext({ locale: "ja-JP", timezoneId: "Asia/Tokyo" });
const page = await context.newPage();
await page.goto(url);

console.info("ブラウザでログインを完了したら、このターミナルで Enter を押してください。");
await new Promise<void>((resolve) => process.stdin.once("data", () => resolve()));

const state = await context.storageState();
const file = `${target}-state.json`;
await writeFile(file, JSON.stringify(state), "utf8");
console.info(`保存しました: ${file}`);
console.info(`base64: base64 -w0 ${file}`);
await browser.close();
process.exit(0);
