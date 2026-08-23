import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase } from "@dkc/db";
import { runCrmTick } from "@dkc/crm";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** ライフサイクル・シーケンスの実行。1時間ごと。 */
export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!hasSupabase) return NextResponse.json({ skipped: "supabase not configured" });

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const result = await runCrmTick(baseUrl);
  return NextResponse.json(result);
}
