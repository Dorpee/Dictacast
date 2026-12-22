import "server-only";
import type Stripe from "stripe";
import { updateClient } from "./repo";
import { clientStatusFromSubscription, getStripe } from "./stripe";
import type { Client } from "./types";

/**
 * Keeps a clinic's billing status in sync with Stripe WITHOUT requiring a webhook:
 *  - after Checkout, the success page confirms the session directly with Stripe;
 *  - whenever a dashboard loads, the clinic's subscription status is re-read.
 * The webhook (/api/stripe/webhook) still works when STRIPE_WEBHOOK_SECRET is set,
 * it just makes updates arrive sooner.
 */

/** Confirms a finished Checkout session for this clinic and activates it. */
export async function confirmCheckout(client: Client, sessionId: string | undefined): Promise<Client> {
  const stripe = getStripe();
  if (!stripe || !sessionId || !sessionId.startsWith("cs_")) return client;
  try {
    const s = await stripe.checkout.sessions.retrieve(sessionId);
    const owner = s.client_reference_id || s.metadata?.client_id;
    if (owner !== client.id || s.status !== "complete") return client;
    return await updateClient(client.id, {
      status: "active",
      stripe_customer_id: typeof s.customer === "string" ? s.customer : s.customer?.id ?? client.stripe_customer_id,
      stripe_subscription_id: typeof s.subscription === "string" ? s.subscription : s.subscription?.id ?? client.stripe_subscription_id,
    });
  } catch (e) {
    console.error("Could not confirm checkout", e);
    return client;
  }
}

/** True when Stripe says the object does not exist (e.g. after switching Stripe accounts or test → live). */
function isMissing(e: unknown): boolean {
  return (e as Stripe.errors.StripeError | undefined)?.code === "resource_missing";
}

/**
 * The clinic's Stripe customer id, or null when it no longer exists in the
 * current Stripe account (the stale ids are then cleared).
 */
export async function usableCustomerId(client: Client): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe || !client.stripe_customer_id) return null;
  try {
    const customer = await stripe.customers.retrieve(client.stripe_customer_id);
    if (!customer.deleted) return customer.id;
  } catch (e) {
    if (!isMissing(e)) throw e;
  }
  await updateClient(client.id, { stripe_customer_id: null, stripe_subscription_id: null });
  return null;
}

/** Re-reads the clinic's subscription (cancellations, failed payments) and saves any change. */
export async function refreshBilling(client: Client): Promise<Client> {
  const stripe = getStripe();
  if (!stripe || !client.stripe_subscription_id) return client;
  try {
    const sub = await stripe.subscriptions.retrieve(client.stripe_subscription_id);
    const status = clientStatusFromSubscription(sub.status);
    return status === client.status ? client : await updateClient(client.id, { status });
  } catch (e) {
    if (isMissing(e)) {
      // The subscription belongs to another Stripe account (or test mode): start over.
      return await updateClient(client.id, { status: "pending_payment", stripe_customer_id: null, stripe_subscription_id: null });
    }
    console.error("Could not refresh billing", e);
    return client;
  }
}

/**
 * Returns a Customer Portal configuration id, creating one the first time
 * (so nobody has to set the portal up by hand in the Stripe dashboard).
 */
export async function portalConfigurationId(): Promise<string | undefined> {
  const stripe = getStripe();
  if (!stripe) return undefined;
  const existing = await stripe.billingPortal.configurations.list({ active: true, limit: 1 });
  if (existing.data[0]) return existing.data[0].id;
  const created = await stripe.billingPortal.configurations.create({
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      customer_update: { enabled: true, allowed_updates: ["email", "address", "name"] },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
    },
  });
  return created.id;
}
