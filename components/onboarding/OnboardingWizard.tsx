"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { uploadFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

/**
 * 4-step onboarding:
 *  1. Clinic details, brand colors, logo
 *  2. Services
 *  3. Connect Instagram (mock)
 *  4. Done → saves and redirects to the dashboard with sample content loaded
 */

const SERVICES = ["Carillas de porcelana", "Blanqueamiento dental", "Ortodoncia invisible", "Implantes dentales", "Diseño de sonrisa", "Carillas de composite", "Coronas", "Toxina botulínica", "Ácido hialurónico", "Rinomodelación", "Tratamientos faciales", "Láser y piel"];
const STEPS = ["Tu clínica", "Tratamientos", "Instagram", "Listo"];

export interface OnboardingDefaults {
  name: string;
  clinic_name: string;
  instagram_handle: string;
  city: string;
  brand_color: string;
  accent_color: string;
  logo_url: string | null;
  services: string[];
  instagram_connected: boolean;
}

export function OnboardingWizard({ defaults }: { defaults: OnboardingDefaults }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(defaults);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const set = <K extends keyof OnboardingDefaults>(k: K, v: OnboardingDefaults[K]) => setForm((f) => ({ ...f, [k]: v }));

  const logoDrop = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".svg", ".webp"] },
    maxFiles: 1,
    onDrop: async ([file]) => {
      if (!file) return;
      setBusy("logo");
      setError("");
      try {
        const { url } = await uploadFile(file, "logo");
        set("logo_url", url);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(null);
      }
    },
  });

  function toggleService(s: string) {
    set("services", form.services.includes(s) ? form.services.filter((x) => x !== s) : [...form.services, s]);
  }

  function addCustom() {
    const s = custom.trim();
    if (s && !form.services.includes(s)) set("services", [...form.services, s]);
    setCustom("");
  }

  function connectInstagram() {
    // Mock connection: the real Instagram Graph API OAuth flow plugs in here.
    setBusy("ig");
    setTimeout(() => {
      set("instagram_connected", true);
      setBusy(null);
    }, 1200);
  }

  async function finish() {
    setBusy("save");
    setError("");
    const res = await fetch("/api/onboarding", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error || "No se pudo guardar. Inténtalo de nuevo.");
      setBusy(null);
      return;
    }
    router.push("/dashboard?welcome=1");
    router.refresh();
  }

  function next() {
    setError("");
    if (step === 0 && !form.clinic_name.trim()) return setError("Añade el nombre de tu clínica.");
    if (step === 1 && form.services.length === 0) return setError("Elige al menos un tratamiento.");
    setStep((s) => s + 1);
  }

  return (
    <div className="card mx-auto w-full max-w-2xl p-6 sm:p-10">
      {/* Progress */}
      <ol className="mb-10 grid grid-cols-4 gap-2" aria-label="Progreso">
        {STEPS.map((label, i) => (
          <li key={label} className="text-xs font-medium sm:text-sm">
            <span className={cn("mb-2 block h-1.5 rounded-full", i <= step ? "bg-gold" : "bg-line")} />
            <span className={i === step ? "text-navy" : "text-muted"}>{label}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="space-y-5">
          <h1 className="text-2xl font-semibold">Cuéntanos sobre tu clínica</h1>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="clinic">Nombre de la clínica</label>
              <input id="clinic" className="input" value={form.clinic_name} onChange={(e) => set("clinic_name", e.target.value)} placeholder="Clínica Dental Sonrisa" />
            </div>
            <div>
              <label className="label" htmlFor="name">Tu nombre</label>
              <input id="name" className="input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Dra. Laura Martín" />
            </div>
            <div>
              <label className="label" htmlFor="ig">Usuario de Instagram</label>
              <input id="ig" className="input" value={form.instagram_handle} onChange={(e) => set("instagram_handle", e.target.value)} placeholder="@tuclinica" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="city">Ciudad</label>
              <input id="city" className="input" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Marbella" />
            </div>
            <div>
              <label className="label" htmlFor="brand">Color principal de la marca</label>
              <div className="flex items-center gap-3">
                <input id="brand" type="color" className="h-12 w-14 cursor-pointer rounded-xl border border-line" value={form.brand_color} onChange={(e) => set("brand_color", e.target.value)} />
                <span className="font-mono text-sm text-muted">{form.brand_color.toUpperCase()}</span>
              </div>
            </div>
            <div>
              <label className="label" htmlFor="accent">Color secundario</label>
              <div className="flex items-center gap-3">
                <input id="accent" type="color" className="h-12 w-14 cursor-pointer rounded-xl border border-line" value={form.accent_color} onChange={(e) => set("accent_color", e.target.value)} />
                <span className="font-mono text-sm text-muted">{form.accent_color.toUpperCase()}</span>
              </div>
            </div>
            <div className="sm:col-span-2">
              <span className="label">Logo</span>
              <div {...logoDrop.getRootProps()} className={cn("flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-5 transition", logoDrop.isDragActive ? "border-gold bg-gold-50" : "border-line hover:border-gold")}>
                <input {...logoDrop.getInputProps()} aria-label="Subir logo" />
                {form.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.logo_url} alt="Tu logo" className="h-14 w-14 rounded-xl object-contain" />
                ) : (
                  <span className="grid h-14 w-14 place-items-center rounded-xl bg-mist text-xl text-muted" aria-hidden="true">+</span>
                )}
                <span className="text-sm text-muted">{busy === "logo" ? "Subiendo…" : "Arrastra tu logo aquí o toca para elegir (PNG, JPG, SVG)"}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-5">
          <h1 className="text-2xl font-semibold">¿Qué tratamientos destacamos?</h1>
          <div className="flex flex-wrap gap-2">
            {SERVICES.concat(form.services.filter((s) => !SERVICES.includes(s))).map((s) => {
              const on = form.services.includes(s);
              return (
                <button key={s} type="button" aria-pressed={on} onClick={() => toggleService(s)} className={cn("min-h-[44px] rounded-full border px-4 text-sm font-medium transition", on ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-navy")}>
                  {on && "✓ "}{s}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="custom">Añadir otro tratamiento</label>
            <input id="custom" className="input" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())} placeholder="Añadir otro tratamiento" />
            <button type="button" className="btn-ghost" onClick={addCustom}>Añadir</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-5">
          <h1 className="text-2xl font-semibold">Conecta Instagram</h1>
          <p className="text-muted">Lo usamos para medir tus publicaciones en el informe mensual. Nunca publicamos sin tu aprobación.</p>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-line p-5">
            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">Instagram Business</p>
                <p className="text-sm text-muted">{form.instagram_handle || "@tuclinica"}</p>
              </div>
            </div>
            {form.instagram_connected ? (
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">Conectado ✓</span>
            ) : (
              <button type="button" className="btn-primary" onClick={connectInstagram} disabled={busy === "ig"}>{busy === "ig" ? "Conectando…" : "Conectar"}</button>
            )}
          </div>
          <p className="text-xs text-muted">Conexión de demostración: la conexión real con Instagram se activa más adelante.</p>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-2xl text-navy" aria-hidden="true">✓</div>
          <h1 className="text-2xl font-semibold">Todo listo, {form.clinic_name || "doctor"}</h1>
          <p className="mx-auto max-w-md text-muted">Tu panel se abre con un mes de contenido de ejemplo con tus colores. Siguiente paso: graba tu primer audio.</p>
          <div className="mx-auto flex max-w-xs justify-center gap-2" aria-label="Tus colores">
            <span className="h-10 flex-1 rounded-xl" style={{ background: form.brand_color }} />
            <span className="h-10 flex-1 rounded-xl" style={{ background: form.accent_color }} />
          </div>
        </section>
      )}

      {error && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

      <div className="mt-10 flex justify-between gap-3">
        <button type="button" className="btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || busy === "save"}>Atrás</button>
        {step < 3 ? (
          <button type="button" className="btn-primary" onClick={next} disabled={busy === "logo"}>{step === 2 && !form.instagram_connected ? "Saltar por ahora" : "Continuar"}</button>
        ) : (
          <button type="button" className="btn-gold" onClick={finish} disabled={busy === "save"}>{busy === "save" ? "Preparando tu panel…" : "Ir a mi panel"}</button>
        )}
      </div>
    </div>
  );
}
