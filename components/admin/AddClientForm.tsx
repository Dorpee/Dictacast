"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";

/** Add a clinic by e-mail. It links to the dentist automatically on their first sign-in. */
export function AddClientForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError("");
    try {
      const { client } = await api<{ client: { id: string } }>("/api/admin/clients", "POST", { ...data, withSample: data.withSample === "on" });
      form.reset();
      router.push(`/admin/${client.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <h2 className="text-lg font-semibold sm:col-span-2">Add a clinic</h2>
      <div><label className="label" htmlFor="ac-clinic">Clinic name</label><input id="ac-clinic" name="clinic_name" required className="input" /></div>
      <div><label className="label" htmlFor="ac-email">Dentist e-mail</label><input id="ac-email" name="email" type="email" required className="input" /></div>
      <div><label className="label" htmlFor="ac-name">Contact name</label><input id="ac-name" name="name" className="input" /></div>
      <div><label className="label" htmlFor="ac-city">City</label><input id="ac-city" name="city" className="input" /></div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="withSample" defaultChecked className="h-4 w-4 accent-navy" /> Load a month of sample content</label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn-primary" disabled={busy}>{busy ? "Adding…" : "Add clinic"}</button>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </div>
    </form>
  );
}
