import { NextResponse } from "next/server";
import { currentEntitlement } from "@/lib/entitlements";

export const dynamic = "force-dynamic";

/**
 * Membership API v1 — 全アプリ・記事サイト・Discord・メール配信がここだけを見る。
 * 05-architecture.md 1 の契約そのもの。
 */
export async function GET() {
  const ent = await currentEntitlement();
  return NextResponse.json(
    {
      user_id: ent.userId,
      plan: ent.plan,
      status: ent.status,
      features: ent.features,
      quotas: ent.quotas,
      team: ent.team ?? null,
      expires_at: ent.expiresAt,
      cache_ttl: ent.cacheTtl,
    },
    { headers: { "Cache-Control": `private, max-age=${ent.cacheTtl}` } },
  );
}
