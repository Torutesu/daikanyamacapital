import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { isAuthConfigured, supabaseServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const locale = new URL(request.url).searchParams.get("locale") ?? "ja";

  if (isAuthConfigured) {
    const supabase = await supabaseServer();
    await supabase.auth.signOut();
  } else {
    // 開発時のスタブを消す
    const jar = await cookies();
    jar.delete("dkc_dev_billing");
    jar.delete("dkc_dev_plan");
  }

  return NextResponse.redirect(new URL(`/${locale}`, request.url), { status: 303 });
}
