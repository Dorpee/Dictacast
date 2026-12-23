import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { HttpError, requireClientAccess, requireUser, route } from "@/lib/guards";
import { portalConfigurationId, usableCustomerId } from "@/lib/billing";
import { getStripe } from "@/lib/stripe";

/** POST /api/stripe/portal — Stripe Billing Portal (update card, invoices, cancel anytime). */
export const POST = route(async () => {
  const user = await requireUser();
  const client = await requireClientAccess(user);
  const stripe = getStripe();
  const customerId = stripe ? await usableCustomerId(client) : null;
  if (!stripe || !customerId) throw new HttpError(400, "Todavía no hay cuenta de facturación.");
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    configuration: await portalConfigurationId(),
    return_url: `${env.siteUrl}/dashboard`,
    locale: "es",
  });
  return NextResponse.json({ url: session.url });
});
