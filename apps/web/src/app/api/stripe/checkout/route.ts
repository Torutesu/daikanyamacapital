import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase, serviceClient } from "@dkc/db";
import { isStripeConfigured, priceIdFor, stripe } from "@/lib/stripe";
import { getSession } from "@/lib/session";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/** その人の Stripe 顧客を引く。無ければ作って customers に紐づける */
async function customerFor(userId: string, email: string): Promise<string> {
  if (hasSupabase) {
    const { data } = await serviceClient()
      .from("customers").select("stripe_customer_id").eq("user_id", userId).maybeSingle();
    if (data?.stripe_customer_id) return data.stripe_customer_id;
  }

  const customer = await stripe().customers.create({ email, metadata: { user_id: userId } });
  if (hasSupabase) {
    await serviceClient().from("customers")
      .upsert({ user_id: userId, stripe_customer_id: customer.id });
  }
  return customer.id;
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const plan = String(form.get("plan") ?? "member");
  const locale = String(form.get("locale") ?? "ja");
  const currency = locale === "ja" ? "jpy" : "usd";

  await track({ name: "checkout_start", locale, props: { plan, currency } });

  // ログインしていることは決済の前提なので、Stripe の設定より先に確認する。
  // ここを逆にすると、鍵が無い環境だけ未ログインで通ってしまい、本番と挙動が変わる。
  const session = await getSession();
  if (!session) {
    const next = encodeURIComponent(`/${locale}/pricing`);
    return NextResponse.redirect(new URL(`/${locale}/signin?next=${next}`, request.url), 303);
  }

  if (!isStripeConfigured) {
    // 鍵が無くても導線が死なないようにする。開発時はそのまま権限を付けて挙動を見る
    return NextResponse.redirect(new URL(`/${locale}/account?dev_checkout=${plan}`, request.url), 303);
  }

  const priceId = await priceIdFor(plan, currency);
  if (!priceId) {
    return NextResponse.redirect(new URL(`/${locale}/pricing?stripe=no_price`, request.url), 303);
  }

  const checkout = await stripe().checkout.sessions.create({
    mode: "subscription",
    customer: await customerFor(session.userId, session.email),
    client_reference_id: session.userId,
    line_items: [{ price: priceId, quantity: plan === "team" ? 5 : 1 }],
    success_url: new URL(`/${locale}/account?welcome=1`, request.url).toString(),
    cancel_url: new URL(`/${locale}/pricing`, request.url).toString(),
    allow_promotion_codes: true,
    subscription_data: { metadata: { plan, user_id: session.userId } },
  });

  return NextResponse.redirect(checkout.url!, { status: 303 });
}
