import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { env } from "@/lib/env";
import { findClientByStripe, getClient, updateClient } from "@/lib/repo";
import { clientStatusFromSubscription, getStripe } from "@/lib/stripe";

/**
 * POST /api/stripe/webhook — keeps each clinic's status in sync with Stripe.
 * Subscribe to: checkout.session.completed, customer.subscription.updated,
 * customer.subscription.deleted.
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe || !env.stripeWebhookSecret) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });

  const signature = req.headers.get("stripe-signature") || "";
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, env.stripeWebhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        const clientId = s.client_reference_id || s.metadata?.client_id;
        if (clientId && (await getClient(clientId))) {
          await updateClient(clientId, {
            status: "active",
            stripe_customer_id: typeof s.customer === "string" ? s.customer : s.customer?.id ?? null,
            stripe_subscription_id: typeof s.subscription === "string" ? s.subscription : s.subscription?.id ?? null,
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const byMeta = sub.metadata?.client_id ? await getClient(sub.metadata.client_id) : null;
        const client = byMeta ?? (await findClientByStripe({ subscriptionId: sub.id }));
        if (client) await updateClient(client.id, { status: clientStatusFromSubscription(sub.status), stripe_subscription_id: sub.id });
        break;
      }
    }
  } catch (e) {
    console.error("Webhook handling failed", e);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
