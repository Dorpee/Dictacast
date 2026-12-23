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
      setError(data.error || "No se pudo abrir el pago.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gold-50 p-6">
      <div>
        <p className="font-semibold">{pastDue ? "Tu último pago no se completó" : "Activa tu plan"}</p>
        <p className="text-sm text-muted">{pastDue ? "Actualiza tu tarjeta para seguir recibiendo contenido." : `${price}/mes. Tu equipo empieza con el contenido de este mes enseguida. Sin permanencia.`}</p>
        {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      </div>
      <button type="button" className="btn-primary" onClick={go} disabled={busy}>{busy ? "Abriendo…" : pastDue ? "Actualizar pago" : "Activar suscripción"}</button>
    </div>
  );
}
