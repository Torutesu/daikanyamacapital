import { NextResponse, type NextRequest } from "next/server";
import { resolveLocale } from "@dkc/content";
import { ensureUserRecords, touchContact } from "@/lib/onboarding";
import { isAuthConfigured, supabaseServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

/**
 * メールのリンクから戻ってくる先。
 * ここでセッションを確立し、初回だけ会員・連絡先・権限の行を揃える。
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const locale = resolveLocale(url.searchParams.get("locale") ?? undefined);
  const next = url.searchParams.get("next") ?? `/${locale}/account`;

  if (!isAuthConfigured || !code) {
    return NextResponse.redirect(new URL(`/${locale}/signin?error=send`, request.url));
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email) {
    return NextResponse.redirect(new URL(`/${locale}/signin?error=send`, request.url));
  }

  await ensureUserRecords({
    userId: data.user.id,
    email: data.user.email,
    locale,
    src: url.searchParams.get("src"),
    campaign: url.searchParams.get("c"),
  });
  await touchContact(data.user.email);

  return NextResponse.redirect(new URL(next, request.url));
}
