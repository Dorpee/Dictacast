"use client";
import { useState } from "react";
import type { ClientStatus } from "@/lib/types";

/** Asks the clinic to start (or fix) its subscription. Opens Stripe Checkout or the Billing Portal. */
export function SubscribeBanner({ status, price }: { status: ClientStatus; price: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pastDue = status === "past_due";

  async function go() {
    setBusy(true);
    setError("");
    const res = await fetch(pastDue ? "/api/stripe/portal" : "/api/stripe/checkout", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.url) window.location.href = data.url;
    else {
      setError(data.error || "Could not open checkout.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gold-50 p-6">
      <div>
        <p className="font-semibold">{pastDue ? "Your last payment didn't go through" : "Activate your Done-For-You plan"}</p>
        <p className="text-sm text-muted">{pastDue ? "Update your card to keep content flowing." : `${price}/month. Your team starts on this month's content right after. Cancel anytime.`}</p>
        {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      </div>
      <button type="button" className="btn-primary" onClick={go} disabled={busy}>{busy ? "Opening…" : pastDue ? "Update payment" : "Start subscription"}</button>
    </div>
  );
}
