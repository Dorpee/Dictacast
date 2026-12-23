"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import type { ClinicPhoto } from "@/lib/photos";
import { uploadFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

/**
 * Clinic photo library (dentist dashboard and admin). Real photos are what the team
 * designs posts with, so nothing shown is invented.
 */
export function PhotoLibrary({ clientId, photos }: { clientId: string; photos: ClinicPhoto[] }) {
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState("");

  const drop = useDropzone({
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
    multiple: true,
    onDrop: async (files, rejected) => {
      setError(rejected.length ? "Algunas fotos no son JPG, PNG o WEBP." : "");
      for (const [i, file] of files.entries()) {
        try {
          setProgress(`Subiendo ${i + 1} de ${files.length}…`);
          await uploadFile(file, "photo", clientId);
        } catch (e) {
          setError(`${file.name}: ${(e as Error).message}`);
        }
      }
      setProgress(null);
      router.refresh();
    },
  });

  async function remove(path: string) {
    if (!confirm("¿Eliminar esta foto?")) return;
    const res = await fetch("/api/photos", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId, path }) });
    if (!res.ok) setError((await res.json().catch(() => ({}))).error || "No se pudo eliminar.");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div {...drop.getRootProps()} className={cn("cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition", drop.isDragActive ? "border-gold bg-gold-50" : "border-line hover:border-gold")}>
        <input {...drop.getInputProps()} aria-label="Subir fotos de la clínica" />
        <p className="font-semibold">{progress ?? "Subir fotos de la clínica"}</p>
        <p className="mt-1 text-sm text-muted">Instalaciones, equipo, tecnología, detalles. Con ellas diseñamos tus publicaciones.</p>
      </div>
      <p className="rounded-2xl bg-mist p-4 text-xs leading-relaxed text-muted">
        <strong className="text-navy">Importante:</strong> sube fotos de pacientes (incluido antes y después) solo si tienes su consentimiento por escrito para usarlas en redes sociales.
      </p>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      {photos.length === 0 ? (
        <p className="rounded-2xl bg-mist p-8 text-center text-muted">Todavía no hay fotos. Con 10 o 15 fotos buenas tenemos para varios meses.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {photos.map((p) => (
            <li key={p.path} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
              <button type="button" onClick={() => remove(p.path)} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-sm text-white" aria-label="Eliminar foto">×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
