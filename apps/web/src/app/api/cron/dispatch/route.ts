import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient, type SocialPost } from "@dkc/db";
import { resolveAdapter } from "@dkc/social";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_ATTEMPTS = 3;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/**
 * 予約投稿のディスパッチ。15分ごとに走る。
 *
 * 自動投稿できないプラットフォーム（note、審査前の IG / TikTok）は失敗にしない。
 * status='queued' のまま管理画面の手動キューに残し続ける。
 * 「審査が下りていないせいでパイプラインが赤くなる」状態を作らないための設計。
 */
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!hasSupabase) return NextResponse.json({ skipped: "supabase not configured" });

  const db = serviceClient();
  const { data: due } = await db
    .from("social_posts")
    .select("*")
    .eq("status", "queued")
    .lte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(20);

  const results: { id: string; outcome: string }[] = [];

  for (const post of (due ?? []) as SocialPost[]) {
    const adapter = resolveAdapter(post.platform);

    if (!adapter.canAutoPublish(post.platform)) {
      results.push({ id: post.id, outcome: "manual" });
      continue;
    }

    const result = await adapter.publish(post);

    if (result.ok) {
      await db.from("social_posts").update({
        status: "posted",
        posted_at: new Date().toISOString(),
        external_id: result.externalId ?? null,
        external_url: result.externalUrl ?? null,
        error: null,
      }).eq("id", post.id);
      results.push({ id: post.id, outcome: "posted" });
      continue;
    }

    const attempts = post.attempts + 1;
    const giveUp = !result.retryable || attempts >= MAX_ATTEMPTS;
    await db.from("social_posts").update({
      status: giveUp ? "failed" : "queued",
      attempts,
      error: result.error,
    }).eq("id", post.id);
    results.push({ id: post.id, outcome: giveUp ? "failed" : "retry" });
  }

  return NextResponse.json({ processed: results.length, results });
}

export const GET = POST;
