"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import type { Client } from "@/lib/types";
import { FileDrop } from "./FileDrop";

/** Clinic profile: name, colors, logo, services and account status. */
export function BrandForm({ client }: { client: Client }) {
  const router = useRouter();
  const [f, setF] = useState({
    clinic_name: client.clinic_name,
    name: client.name,
    email: client.email,
    instagram_handle: client.instagram_handle ?? "",
    city: client.city ?? "",
    brand_color: client.brand_color,
    accent_color: client.accent_color,
    logo_url: client.logo_url,
    services: client.services.join(", "),
    status: client.status,
  });
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f, v: string | null) => setF((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("Saving…");
    try {
      await api(`/api/admin/clients/${client.id}`, "PATCH", { ...f, services: f.services.split(",").map((s) => s.trim()).filter(Boolean) });
      setMsg("Saved ✓");
      router.refresh();
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  return (
    <form onSubmit={save} className="card grid gap-4 p-6 md:grid-cols-2">
      <div><label className="label" htmlFor="b-clinic">Clinic name</label><input id="b-clinic" className="input" value={f.clinic_name} onChange={(e) => set("clinic_name", e.target.value)} required /></div>
      <div><label className="label" htmlFor="b-name">Contact name</label><input id="b-name" className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
      <div><label className="label" htmlFor="b-email">E-mail</label><input id="b-email" type="email" className="input" value={f.email} onChange={(e) => set("email", e.target.value)} required /></div>
      <div><label className="label" htmlFor="b-ig">Instagram</label><input id="b-ig" className="input" value={f.instagram_handle} onChange={(e) => set("instagram_handle", e.target.value)} /></div>
      <div><label className="label" htmlFor="b-city">City</label><input id="b-city" className="input" value={f.city} onChange={(e) => set("city", e.target.value)} /></div>
      <div>
        <label className="label" htmlFor="b-status">Account status</label>
        <select id="b-status" className="input" value={f.status} onChange={(e) => set("status", e.target.value)}>
          {["onboarding", "pending_payment", "active", "past_due", "canceled"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
      </div>
      <div className="flex gap-6">
        <div><label className="label" htmlFor="b-brand">Brand color</label><input id="b-brand" type="color" className="h-11 w-16 cursor-pointer rounded-xl border border-line" value={f.brand_color} onChange={(e) => set("brand_color", e.target.value)} /></div>
        <div><label className="label" htmlFor="b-accent">Accent color</label><input id="b-accent" type="color" className="h-11 w-16 cursor-pointer rounded-xl border border-line" value={f.accent_color} onChange={(e) => set("accent_color", e.target.value)} /></div>
      </div>
      <div className="flex items-end gap-3">
        {f.logo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={f.logo_url} alt="Logo" className="h-12 w-12 rounded-lg border border-line object-contain" />
        )}
        <div className="flex-1"><span className="label">Logo</span><FileDrop purpose="logo" clientId={client.id} accept={{ "image/*": [] }} label="Drop logo or click" onUploaded={(url) => url && set("logo_url", url)} /></div>
      </div>
      <div className="md:col-span-2"><label className="label" htmlFor="b-services">Services (comma separated)</label><input id="b-services" className="input" value={f.services} onChange={(e) => set("services", e.target.value)} /></div>
      <div className="flex items-center gap-3 md:col-span-2">
        <button className="btn-primary">Save clinic</button>
        <span className="text-sm text-muted" aria-live="polite">{msg}</span>
      </div>
    </form>
  );
}
