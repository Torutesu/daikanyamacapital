import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient } from "@dkc/db";
import { isStripeConfigured, stripe } from "@/lib/stripe";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * 支払い方法の変更・請求書の閲覧は Stripe のポータルに任せる。
 * 自前で作るとカード情報に触れることになり、割に合わない。
 */
export async function POST(request: NextRequest) {
  const locale = new URL(request.url).searchParams.get("locale") ?? "ja";
  const session = await getSession();
  if (!session) return NextResponse.redirect(new URL(`/${locale}/account`, request.url), 303);

  if (!isStripeConfigured || !hasSupabase) {
    return NextResponse.redirect(new URL(`/${locale}/account?portal=unconfigured`, request.url), 303);
  }

  const { data } = await serviceClient()
    .from("customers").select("stripe_customer_id").eq("user_id", session.userId).maybeSingle();
  if (!data?.stripe_customer_id) {
    return NextResponse.redirect(new URL(`/${locale}/account?portal=no_customer`, request.url), 303);
  }

  const portal = await stripe().billingPortal.sessions.create({
    customer: data.stripe_customer_id,
    return_url: new URL(`/${locale}/account`, request.url).toString(),
  });
  return NextResponse.redirect(portal.url, { status: 303 });
}
