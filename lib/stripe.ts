import "server-only";
import Stripe from "stripe";
import { env } from "./env";
import type { ClientStatus } from "./types";

/** Stripe client, or null when STRIPE_SECRET_KEY is not set. */
let stripe: Stripe | null = null;
export function getStripe(): Stripe | null {
  if (!env.stripeSecretKey) return null;
  return (stripe ??= new Stripe(env.stripeSecretKey));
}

/** Map a Stripe subscription status to our client status. */
export function clientStatusFromSubscription(status: Stripe.Subscription.Status): ClientStatus {
  switch (status) {
    case "active":
    case "trialing":
      return "active";
    case "past_due":
    case "unpaid":
    case "incomplete":
      return "past_due";
    case "canceled":
    case "incomplete_expired":
      return "canceled";
    default:
      return "pending_payment";
  }
}
