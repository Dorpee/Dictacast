import { NextResponse } from "next/server";
import { env, isDemoMode, PLAN } from "@/lib/env";
import { HttpError, requireClientAccess, requireUser, route } from "@/lib/guards";
import { updateClient } from "@/lib/repo";
import { usableCustomerId } from "@/lib/billing";
import { getStripe } from "@/lib/stripe";

/**
 * POST /api/stripe/checkout — starts the monthly subscription in Stripe Checkout,
 * with a free first month (PLAN.trialDays) for clinics that never subscribed before.
 * Uses STRIPE_PRICE_ID when set; otherwise the price is created inline.
 * The success page confirms the session with Stripe and activates the clinic
 * (lib/billing.ts); the optional webhook does the same.
 */
export const POST = route(async () => {
  const user = await requireUser();
  const client = await requireClientAccess(user);

  const stripe = getStripe();
  if (!stripe) {
    if (isDemoMode) {
      await updateClient(client.id, { status: "active" });
      return NextResponse.json({ url: "/dashboard?checkout=demo" });
    }
    throw new HttpError(503, "Payments are not configured yet (STRIPE_SECRET_KEY).");
  }

  const customerId = await usableCustomerId(client);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    client_reference_id: client.id,
    ...(customerId ? { customer: customerId } : { customer_email: client.email }),
    line_items: [
      env.stripePriceId
        ? { price: env.stripePriceId, quantity: 1 }
        : {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: PLAN.priceMonthlyUsd * 100,
              recurring: { interval: "month" },
              product_data: { name: "Dictacast: Done-For-You Content" },
            },
          },
    ],
    subscription_data: {
      metadata: { client_id: client.id },
      // One free month per clinic: a returning customer (already has a Stripe customer) pays from day one.
      ...(customerId ? {} : { trial_period_days: PLAN.trialDays }),
    },
    metadata: { client_id: client.id },
    allow_promotion_codes: true,
    success_url: `${env.siteUrl}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.siteUrl}/dashboard?checkout=canceled`,
  });

  return NextResponse.json({ url: session.url });
});
