import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { HttpError, requireClientAccess, requireUser, route } from "@/lib/guards";
import { portalConfigurationId } from "@/lib/billing";
import { getStripe } from "@/lib/stripe";

/** POST /api/stripe/portal — Stripe Billing Portal (update card, invoices, cancel anytime). */
export const POST = route(async () => {
  const user = await requireUser();
  const client = await requireClientAccess(user);
  const stripe = getStripe();
  if (!stripe || !client.stripe_customer_id) throw new HttpError(400, "No billing account yet.");
  const session = await stripe.billingPortal.sessions.create({
    customer: client.stripe_customer_id,
    configuration: await portalConfigurationId(),
    return_url: `${env.siteUrl}/dashboard`,
  });
  return NextResponse.json({ url: session.url });
});
