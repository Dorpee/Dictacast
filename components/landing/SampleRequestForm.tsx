"use client";
import { useState } from "react";

/** "Book a Free Sample Post" lead form. Saves to the `leads` table. */
export function SampleRequestForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (res.ok) {
      setState("done");
      e.currentTarget?.reset();
    } else {
      setError((await res.json().catch(() => ({}))).error || "Algo salió mal. Inténtalo de nuevo.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-navy">
        <p className="text-xl font-semibold">¡Solicitud recibida!</p>
        <p className="mt-2 text-muted">En menos de un día hábil te enviamos por mensaje tu publicación de muestra gratis.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-3xl bg-white p-6 text-navy sm:grid-cols-2 sm:p-8">
      <div>
        <label className="label" htmlFor="lead-name">Tu nombre</label>
        <input className="input" id="lead-name" name="name" required autoComplete="name" placeholder="Dra. Laura Martín" />
      </div>
      <div>
        <label className="label" htmlFor="lead-email">E-mail profesional</label>
        <input className="input" id="lead-email" name="email" type="email" required autoComplete="email" placeholder="laura@tuclinica.com" />
      </div>
      <div>
        <label className="label" htmlFor="lead-clinic">Nombre de la clínica</label>
        <input className="input" id="lead-clinic" name="clinic_name" required placeholder="Tu Clínica" />
      </div>
      <div>
        <label className="label" htmlFor="lead-ig">Usuario de Instagram</label>
        <input className="input" id="lead-ig" name="instagram_handle" placeholder="@tuclinica" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="lead-city">Ciudad</label>
        <input className="input" id="lead-city" name="city" placeholder="Marbella" />
      </div>
      {/* Honeypot for bots, hidden from people */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="btn-gold" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : "Pedir mi muestra gratis"}</button>
        {state === "error" && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </div>
    </form>
  );
}
