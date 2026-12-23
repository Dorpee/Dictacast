"use client";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

/**
 * Sign-in: e-mail + password by default. The e-mail link is for the first access
 * and for a forgotten password (the user then sets a new one in the dashboard).
 * Passwords matter on iPhone: an app added to the home screen keeps its own session,
 * so a link opened from Mail signs in Safari, not the app.
 */
export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"password" | "link">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError("");
    const supabase = createBrowserSupabase();
    if (mode === "password") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(/invalid/i.test(error.message)
          ? "E-mail o contraseña incorrectos. Si todavía no tienes contraseña, entra con un enlace por e-mail."
          : error.message);
        setState("error");
        return;
      }
      window.location.href = next;
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      setError(error.message);
      setState("error");
    } else setState("sent");
  }

  if (state === "sent") {
    return (
      <div className="space-y-3">
        <p className="rounded-2xl bg-gold-50 p-5 text-navy">Revisa <strong>{email}</strong>: te hemos enviado el enlace para acceder. Una vez dentro, crea tu contraseña para no depender del e-mail.</p>
        <button type="button" className="btn-ghost w-full" onClick={() => { setMode("password"); setState("idle"); }}>Volver</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input id="email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@tuclinica.com" />
      </div>
      {mode === "password" && (
        <div>
          <label className="label" htmlFor="password">Contraseña</label>
          <input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      )}
      <button className="btn-primary w-full" disabled={state === "sending"}>
        {state === "sending" ? "Un momento…" : mode === "password" ? "Entrar" : "Enviarme el enlace"}
      </button>
      {state === "error" && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button type="button" className="w-full text-center text-sm font-medium text-coral-700 underline-offset-4 hover:underline" onClick={() => { setMode(mode === "password" ? "link" : "password"); setState("idle"); setError(""); }}>
        {mode === "password" ? "¿Primera vez o has olvidado la contraseña? Entra con un enlace por e-mail" : "Entrar con contraseña"}
      </button>
    </form>
  );
}
