import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { hasSupabase, serviceClient } from "@dkc/db";
import { planFromPriceMetadata } from "@dkc/entitlements";
import { mapStripeStatus, writeEntitlement } from "@/lib/billing";
import { stripe } from "@/lib/stripe";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

/** Stripe の顧客 ID から会員を引く */
async function userIdForCustomer(customerId: string): Promise<string | null> {
  if (!hasSupabase) return null;
  const { data } = await serviceClient()
    .from("customers").select("user_id").eq("stripe_customer_id", customerId).maybeSingle();
  return data?.user_id ?? null;
}

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !webhookSecret) {
    return NextResponse.json({ error: "stripe not configured" }, { status: 501 });
  }

  const signature = request.headers.get("stripe-signature") ?? "";
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(payload, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: `invalid signature: ${String(err)}` }, { status: 400 });
  }

  switch (event.type) {
    // 決済完了。ここで初めて顧客と会員が紐づく
    case "checkout.session.completed": {
      const s = event.data.object;
      const userId = s.client_reference_id;
      if (userId && s.customer && hasSupabase) {
        await serviceClient().from("customers")
          .upsert({ user_id: userId, stripe_customer_id: String(s.customer) });
      }
      break;
    }

    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const userId =
        (sub.metadata?.user_id as string | undefined) ?? (await userIdForCustomer(String(sub.customer)));
      if (!userId) break;

      const item = sub.items.data[0];
      const plan = planFromPriceMetadata(item?.price.metadata ?? sub.metadata);
      const status = mapStripeStatus(sub.status);
      const effectivePlan = status === "canceled" ? "free" : plan;
      const periodEnd = item?.current_period_end;

      await writeEntitlement({
        userId,
        actor: "stripe",
        action: event.type.replace("customer.subscription.", ""),
        plan: effectivePlan,
        status,
        source: "stripe",
        currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
        cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
        pausedUntil: sub.pause_collection?.resumes_at
          ? new Date(sub.pause_collection.resumes_at * 1000).toISOString()
          : null,
        stripeSubscriptionId: sub.id,
        detail: { stripe_status: sub.status },
      });

      await track({
        name: event.type === "customer.subscription.deleted" ? "churn" : "subscribe",
        userId,
        props: { plan: effectivePlan, status },
      });
      break;
    }

    // 支払い失敗。権限はここでは触らない（past_due のまま features を維持する）。
    // 実際の再試行と猶予は Stripe の Smart Retries 側で設定する。
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const userId = await userIdForCustomer(String(invoice.customer));
      if (userId && hasSupabase) {
        const db = serviceClient();
        const { data: existing } = await db.from("dunning")
          .select("attempts").eq("user_id", userId).maybeSingle();
        await db.from("dunning").upsert({
          user_id: userId,
          attempts: (existing?.attempts ?? 0) + 1,
          last_invoice: invoice.id,
          resolved_at: null,
        });
        await db.from("entitlement_audit").insert({
          user_id: userId, actor: "stripe", action: "payment_failed",
          detail: { invoice: invoice.id },
        });
      }
      break;
    }

    case "invoice.paid": {
      const invoice = event.data.object;
      const userId = await userIdForCustomer(String(invoice.customer));
      if (userId && hasSupabase) {
        await serviceClient().from("dunning")
          .update({ resolved_at: new Date().toISOString() })
          .eq("user_id", userId).is("resolved_at", null);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
