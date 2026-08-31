import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient, type EditorialArticle, type EditorialProfile } from "@dkc/db";
import { publishEditorialRecord, type EditorialActor } from "@/lib/editorial-workflow";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** 編集長が承認・予約した記事だけを Git へ公開する。 */
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!hasSupabase) return NextResponse.json({ skipped: "supabase not configured" });

  const db = serviceClient();
  const { data: operatorData } = await db.from("editorial_profiles")
    .select("*")
    .in("role", ["managing_editor", "admin"])
    .eq("status", "active")
    .order("updated_at")
    .limit(1)
    .maybeSingle();
  if (!operatorData) return NextResponse.json({ error: "no managing editor configured" }, { status: 503 });
  const operator = { ...(operatorData as EditorialProfile), email: "system@daikanyamacapital.com" } as EditorialActor;

  const { data } = await db.from("editorial_articles")
    .select("*")
    .eq("status", "scheduled")
    .lte("scheduled_for", new Date().toISOString())
    .order("scheduled_for")
    .limit(5);
  const results: { id: string; outcome: string }[] = [];
  for (const article of (data ?? []) as EditorialArticle[]) {
    try {
      await publishEditorialRecord(article, operator);
      results.push({ id: article.id, outcome: "published" });
    } catch (error) {
      results.push({ id: article.id, outcome: error instanceof Error ? error.message.slice(0, 120) : "failed" });
    }
  }
  return NextResponse.json({ processed: results.length, results });
}

export const GET = POST;
