import Stripe from "stripe";

export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

let cached: Stripe | null = null;

export function stripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  cached ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return cached;
}

/**
 * Price は lookup_key で引く。price id をコードに焼かない。
 * Stripe 側で `member_month_jpy` のような lookup_key を付けておく。
 */
export function lookupKey(plan: string, currency: "jpy" | "usd"): string {
  const interval = plan === "member" ? "month" : "year";
  return `${plan}_${interval}_${currency}`;
}

export async function priceIdFor(plan: string, currency: "jpy" | "usd"): Promise<string | null> {
  const prices = await stripe().prices.list({
    lookup_keys: [lookupKey(plan, currency)],
    active: true,
    limit: 1,
  });
  return prices.data[0]?.id ?? null;
}
