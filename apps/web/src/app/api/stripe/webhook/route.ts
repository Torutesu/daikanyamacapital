import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { hasSupabase, serviceClient } from "@dkc/db";
import { PLAN_DEFINITIONS, planFromPriceMetadata } from "@dkc/entitlements";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/**
 * Stripe は「課金の履歴」であって「権限」ではない。
 * webhook で entitlements テーブルに書き写し、以後アプリは entitlements だけを見る。
 */
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !webhookSecret) {
    return NextResponse.json({ error: "stripe not configured" }, { status: 501 });
  }

  const stripe = new Stripe(secret);
  const signature = request.headers.get("stripe-signature") ?? "";
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: `invalid signature: ${String(err)}` }, { status: 400 });
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const item = sub.items.data[0];
      const plan = planFromPriceMetadata(item?.price.metadata ?? sub.metadata);

      // 支払い失敗で即座に権限を切らない。past_due は features を維持する。
      const status =
        sub.status === "active" || sub.status === "trialing" ? "active"
        : sub.status === "past_due" || sub.status === "unpaid" ? "past_due"
        : sub.status === "paused" ? "paused"
        : "canceled";

      const effectivePlan = status === "canceled" ? "free" : plan;
      const def = PLAN_DEFINITIONS[effectivePlan];
      const periodEnd = item?.current_period_end;

      if (hasSupabase) {
        const { data: customer } = await serviceClient()
          .from("customers")
          .select("user_id")
          .eq("stripe_customer_id", String(sub.customer))
          .maybeSingle();

        if (customer) {
          await serviceClient().from("entitlements").upsert({
            user_id: customer.user_id,
            plan: effectivePlan,
            status,
            features: def.features,
            current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
            updated_at: new Date().toISOString(),
          });
        }
      }

      await track({
        name: event.type === "customer.subscription.deleted" ? "churn" : "subscribe",
        props: { plan: effectivePlan, status },
      });
      break;
    }

    case "invoice.payment_failed":
      // 3回リトライ + 7日の猶予は Stripe の Smart Retries 側で設定する。
      // ここでは記録だけして権限は触らない。
      console.warn("[stripe] payment failed", event.id);
      break;
  }

  return NextResponse.json({ received: true });
}
