import { NextResponse, type NextRequest } from "next/server";
import { EVENTS, track, type EventName } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/** クライアントから叩く計測エンドポイント。定義済みイベント以外は捨てる。 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(body.name ?? "");
  if (!(EVENTS as readonly string[]).includes(name)) {
    return NextResponse.json({ error: "unknown event" }, { status: 400 });
  }
  await track({
    name: name as EventName,
    anonId: typeof body.anonId === "string" ? body.anonId : null,
    locale: typeof body.locale === "string" ? body.locale : null,
    src: typeof body.src === "string" ? body.src : null,
    campaign: typeof body.campaign === "string" ? body.campaign : null,
    props: (body.props as Record<string, unknown>) ?? {},
  });
  return NextResponse.json({ ok: true });
}
