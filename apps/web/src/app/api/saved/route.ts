import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient } from "@dkc/db";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function input(body: Record<string, unknown>) {
  const slug = String(body.slug ?? "");
  const locale = body.locale === "en" ? "en" : body.locale === "ja" ? "ja" : null;
  return SLUG.test(slug) && locale ? { slug, locale } : null;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ persisted: false, items: [] }, { status: 401 });
  if (!hasSupabase) return NextResponse.json({ persisted: false, items: [] });

  const { data, error } = await serviceClient()
    .from("saved_articles")
    .select("article_slug,locale,saved_at")
    .eq("user_id", session.userId)
    .order("saved_at", { ascending: false });
  if (error) return NextResponse.json({ error: "saved_articles_unavailable" }, { status: 503 });
  return NextResponse.json({ persisted: true, items: data ?? [] });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ persisted: false }, { status: 401 });
  const value = input(await request.json().catch(() => ({})) as Record<string, unknown>);
  if (!value) return NextResponse.json({ error: "invalid_article" }, { status: 400 });
  if (!hasSupabase) return NextResponse.json({ ok: true, persisted: false });

  const { error } = await serviceClient().from("saved_articles").upsert({
    user_id: session.userId,
    article_slug: value.slug,
    locale: value.locale,
  }, { onConflict: "user_id,article_slug,locale" });
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 503 });
  return NextResponse.json({ ok: true, persisted: true });
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ persisted: false });
  const value = input(await request.json().catch(() => ({})) as Record<string, unknown>);
  if (!value) return NextResponse.json({ error: "invalid_article" }, { status: 400 });
  if (!hasSupabase) return NextResponse.json({ ok: true, persisted: false });

  const { error } = await serviceClient().from("saved_articles").delete()
    .eq("user_id", session.userId)
    .eq("article_slug", value.slug)
    .eq("locale", value.locale);
  if (error) return NextResponse.json({ error: "remove_failed" }, { status: 503 });
  return NextResponse.json({ ok: true, persisted: true });
}
