import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient } from "@dkc/db";
import { verifyAction } from "@/lib/token";

export const dynamic = "force-dynamic";

/**
 * 通知から1タップで承認する経路。
 *
 * draft → queued にするだけ。実際の投稿はディスパッチャと publisher が拾う。
 * 承認されていない（draft の）ものは、どの経路からも絶対に外へ出ない。
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("t") ?? "";
  const verified = verifyAction(token);
  if (!verified) {
    return new NextResponse("リンクが無効か期限切れです。管理画面から承認してください。", {
      status: 400,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (!hasSupabase) {
    return new NextResponse("Supabase が未設定です。", {
      status: 501,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const db = serviceClient();
  const patch = { status: "queued", approved_at: new Date().toISOString(), approved_by: "link" };

  const query =
    verified.action === "approve_all"
      ? db.from("social_posts").update(patch).eq("status", "draft").select("id")
      : db.from("social_posts").update(patch).eq("id", verified.id).eq("status", "draft").select("id");

  const { data, error } = await query;
  if (error) {
    return new NextResponse(`失敗しました: ${error.message}`, {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse(`${data?.length ?? 0} 件を承認しました。予定時刻になったら投稿されます。`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
