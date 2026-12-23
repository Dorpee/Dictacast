"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

/**
 * Create or change the account password, so the next sign-ins need no e-mail.
 * `banner` shows it as a highlighted prompt (first time, from the dashboard).
 */
export function SetPassword({ banner = false }: { banner?: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return fail("La contraseña debe tener al menos 8 caracteres.");
    if (password !== confirm) return fail("Las contraseñas no coinciden.");
    setState("saving");
    const { error } = await createBrowserSupabase().auth.updateUser({ password, data: { has_password: true } });
    if (error) return fail(error.message);
    setState("done");
    router.refresh();
  }
  function fail(msg: string) {
    setError(msg);
    setState("error");
  }

  if (state === "done") return <p className="rounded-2xl bg-emerald-50 p-4 text-emerald-800">Contraseña guardada. La próxima vez entra con tu e-mail y tu contraseña.</p>;

  return (
    <form onSubmit={onSubmit} className={banner ? "rounded-3xl bg-coral-50 p-6" : "space-y-4"}>
      {banner && (
        <>
          <p className="font-semibold">Crea tu contraseña</p>
          <p className="mb-4 text-sm text-muted">Así entras directamente, sin esperar un e-mail cada vez.</p>
        </>
      )}
      <div className={banner ? "flex flex-wrap items-end gap-3" : "space-y-4"}>
        <div className={banner ? "min-w-[180px] flex-1" : ""}>
          <label className="label" htmlFor="new-password">Nueva contraseña</label>
          <input id="new-password" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </div>
        <div className={banner ? "min-w-[180px] flex-1" : ""}>
          <label className="label" htmlFor="confirm-password">Repítela</label>
          <input id="confirm-password" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required />
        </div>
        <button className="btn-primary" disabled={state === "saving"}>{state === "saving" ? "Guardando…" : "Guardar contraseña"}</button>
      </div>
      {state === "error" && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
    </form>
  );
}
