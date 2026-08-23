import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient } from "@dkc/db";

export const dynamic = "force-dynamic";

/** ワンクリック配信停止。確認画面を挟まない（挟むと迷惑メール報告に化ける） */
export async function GET(request: NextRequest) {
  const contactId = request.nextUrl.searchParams.get("c");
  if (!contactId) return new NextResponse("invalid", { status: 400 });

  if (hasSupabase) {
    await serviceClient()
      .from("contacts")
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq("id", contactId);
  }

  return new NextResponse(
    "配信を停止しました。設定はマイページからいつでも戻せます。",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}

/** RFC 8058 の List-Unsubscribe=One-Click に対応する */
export const POST = GET;
