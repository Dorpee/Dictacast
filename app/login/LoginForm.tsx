"use client";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

/** Passwordless sign-in: Supabase e-mails a magic link. */
export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await createBrowserSupabase().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      setError(error.message);
      setState("error");
    } else setState("sent");
  }

  if (state === "sent") {
    return <p className="rounded-2xl bg-gold-50 p-5 text-navy">Revisa <strong>{email}</strong>: te hemos enviado el enlace para acceder.</p>;
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@tuclinica.com" />
      </div>
      <button className="btn-primary w-full" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : "Enviarme el enlace"}</button>
      {state === "error" && <p className="text-sm text-red-600" role="alert">{error}</p>}
    </form>
  );
}
