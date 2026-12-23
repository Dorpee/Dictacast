"use client";
import { useEffect, useRef, useState } from "react";
import type { ClinicPhoto } from "@/lib/photos";
import { canvasToJpeg, drawPost, LAYOUTS, type LayoutId, loadImage, loadPostFonts } from "@/lib/post-design";
import { uploadFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

export interface DesignBrand {
  clinicName: string;
  brand: string;
  accent: string;
  logoUrl: string | null;
}

/**
 * Designs a post image from a real clinic photo: pick a photo and a layout, see the
 * live preview, save. The image is uploaded and handed back through onSaved.
 */
export function PostDesigner({ clientId, title, category, photos, brand, onSaved }: { clientId: string; title: string; category: string; photos: ClinicPhoto[]; brand: DesignBrand; onSaved: (url: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(photos[0]?.url ?? null);
  const [layout, setLayout] = useState<LayoutId>(photos.length ? "editorial" : "cita");
  const [images, setImages] = useState<{ photo: HTMLImageElement | null; logo: HTMLImageElement | null; ready: boolean }>({ photo: null, logo: null, ready: false });
  const [state, setState] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");

  // Load fonts, the chosen photo and the logo, then draw.
  useEffect(() => {
    let live = true;
    Promise.all([loadPostFonts(), photoUrl ? loadImage(photoUrl) : null, brand.logoUrl ? loadImage(brand.logoUrl) : null]).then(([, photo, logo]) => {
      if (live) setImages({ photo, logo, ready: true });
    });
    return () => {
      live = false;
    };
  }, [photoUrl, brand.logoUrl]);

  useEffect(() => {
    if (!images.ready || !canvas.current) return;
    drawPost(canvas.current, { layout, photo: images.photo, logo: images.logo, title: title || "Título", category, clinicName: brand.clinicName, brand: brand.brand, accent: brand.accent });
  }, [images, layout, title, category, brand]);

  async function save() {
    if (!canvas.current) return;
    setError("");
    setState("saving");
    try {
      const blob = await canvasToJpeg(canvas.current);
      const { url } = await uploadFile(new File([blob], "post.jpg", { type: "image/jpeg" }), "post_image", clientId);
      if (!url) throw new Error("Modo demo: la imagen no se guarda.");
      onSaved(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setState("idle");
    }
  }

  return (
    <div className="grid gap-4 rounded-2xl border border-line bg-white p-4 md:col-span-2 md:grid-cols-[220px_1fr]">
      <canvas ref={canvas} className="aspect-[4/5] w-full max-w-[220px] rounded-xl bg-mist shadow-card" aria-label="Vista previa del diseño" />
      <div className="space-y-4">
        <div>
          <p className="label">Modelo</p>
          <div className="flex flex-wrap gap-2">
            {LAYOUTS.map((l) => (
              <button key={l.id} type="button" aria-pressed={layout === l.id} onClick={() => setLayout(l.id)} disabled={l.needsPhoto && !photoUrl}
                className={cn("rounded-full border px-3 py-1.5 text-sm font-medium disabled:opacity-40", layout === l.id ? "border-navy bg-navy text-white" : "border-line hover:border-navy")}>
                {l.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Foto</p>
          {photos.length === 0 ? (
            <p className="text-sm text-muted">Esta clínica aún no ha subido fotos. Súbelas en la sección Fotos o usa el modelo Cita.</p>
          ) : (
            <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto">
              <button type="button" onClick={() => { setPhotoUrl(null); setLayout("cita"); }} aria-pressed={!photoUrl}
                className={cn("grid h-16 w-16 place-items-center rounded-lg border text-xs", !photoUrl ? "border-navy ring-2 ring-navy" : "border-line")}>Sin foto</button>
              {photos.map((p) => (
                <button key={p.path} type="button" onClick={() => setPhotoUrl(p.url)} aria-pressed={photoUrl === p.url} className={cn("h-16 w-16 overflow-hidden rounded-lg", photoUrl === p.url && "ring-2 ring-navy ring-offset-2")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="text-xs text-muted">El texto del diseño es el título y la categoría de arriba.</p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-gold btn-sm" onClick={save} disabled={state === "saving" || !images.ready}>{state === "saving" ? "Guardando…" : "Usar este diseño"}</button>
          {error && <span className="text-sm text-red-600" role="alert">{error}</span>}
        </div>
      </div>
    </div>
  );
}
