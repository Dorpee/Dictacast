"use client";
import { useState } from "react";

/** Opens the Stripe Billing Portal (invoices, card, cancel anytime). */
export function BillingButton() {
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const res = await fetch("/api/stripe/portal", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (data.url) window.location.href = data.url;
    else setBusy(false);
  }
  return <button type="button" onClick={go} disabled={busy} className="btn-ghost btn-sm">{busy ? "Abriendo…" : "Facturación"}</button>;
}
