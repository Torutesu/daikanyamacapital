import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/**
 * Price ID をコードに焼かない。plan と通貨から lookup_key で引く。
 * Stripe 側では lookup_key を `member_month_jpy` のように付けておく。
 */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const plan = String(form.get("plan") ?? "member");
  const locale = String(form.get("locale") ?? "ja");
  const currency = locale === "ja" ? "jpy" : "usd";

  await track({ name: "checkout_start", locale, props: { plan, currency } });

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    // env 未設定でも導線が壊れないようにする（スキャフォールドの要件）
    return NextResponse.redirect(new URL(`/${locale}/pricing?stripe=unconfigured`, request.url));
  }

  const stripe = new Stripe(secret);
  const interval = plan === "member" ? "month" : "year";
  const lookupKey = `${plan}_${interval}_${currency}`;

  const prices = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) {
    return NextResponse.redirect(new URL(`/${locale}/pricing?stripe=no_price`, request.url));
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: price.id, quantity: plan === "team" ? 5 : 1 }],
    success_url: new URL(`/${locale}/account?welcome=1`, request.url).toString(),
    cancel_url: new URL(`/${locale}/pricing`, request.url).toString(),
    allow_promotion_codes: true,
    subscription_data: { metadata: { plan } },
  });

  return NextResponse.redirect(session.url!, { status: 303 });
}
