import { serviceClient, type SocialPost } from "@dkc/db";
import { contextFor, launch } from "./browser";
import { postToNote } from "./sites/note";
import { postToSubstack } from "./sites/substack";

/**
 * note / Substack への投稿ランナー。GitHub Actions から定期実行する。
 *
 * Vercel の serverless では Playwright が動かないので、投稿の実行体だけをここに分けている。
 * Web 側（/api/cron/dispatch）は公式 API を持つ面だけを担当する。
 *
 *   DRY_RUN=1 を付けると、公開せずスクリーンショットだけ撮る。
 *   セレクタが壊れていないかを確認する用。最初は必ずこれで1回通すこと。
 */

const BROWSER_PLATFORMS = ["note", "substack"] as const;
const dryRun = process.env.DRY_RUN === "1";

// 接続先が無いときは失敗ではなく「やることが無い」。落として赤くしない
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.info("[publisher] Supabase が未設定のためスキップしました");
  process.exit(0);
}

const db = serviceClient();
const { data: due, error } = await db
  .from("social_posts")
  .select("*")
  .eq("status", "queued")           // ＝人が承認済み。draft は絶対に拾わない
  .in("platform", BROWSER_PLATFORMS)
  .lte("scheduled_at", new Date().toISOString())
  .order("scheduled_at", { ascending: true })
  .limit(5);                        // 一度に大量投稿しない

if (error) throw new Error(`failed to load queue: ${error.message}`);

const posts = (due ?? []) as SocialPost[];
console.info(`[publisher] ${posts.length} post(s) due${dryRun ? " (dry run)" : ""}`);

if (posts.length === 0) process.exit(0);

const browser = await launch();
let failures = 0;

for (const post of posts) {
  const stateVar = post.platform === "note" ? "NOTE_STORAGE_STATE" : "SUBSTACK_STORAGE_STATE";
  // 本文の1行目をタイトル、残りを本文として扱う
  const [title = "", ...rest] = post.body.split("\n");
  const body = rest.join("\n").trim();

  try {
    const context = await contextFor(browser, stateVar);
    const outcome =
      post.platform === "note"
        ? await postToNote(context, { title, body, dryRun })
        : await postToSubstack(context, { title, body, dryRun });
    await context.close();

    if (!dryRun) {
      await db.from("social_posts").update({
        status: "posted",
        posted_at: new Date().toISOString(),
        external_url: outcome.url,
        error: null,
      }).eq("id", post.id);
    }
    console.info(`[publisher] ${post.platform} ok → ${outcome.url ?? "(dry run)"}`);
  } catch (err) {
    failures++;
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[publisher] ${post.platform} failed: ${message}`);
    if (!dryRun) {
      await db.from("social_posts").update({
        status: post.attempts + 1 >= 2 ? "failed" : "queued",
        attempts: post.attempts + 1,
        error: message,
      }).eq("id", post.id);
    }
  }
}

await browser.close();
// 1件でも落ちたら Actions を赤くする。静かに投稿されない状態を作らない
process.exit(failures > 0 ? 1 : 0);
