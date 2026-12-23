"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { uploadFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

/** The dentist sends short talking-to-camera clips; the team turns each into a captioned Reel. */
export function ClipUpload({ clientId }: { clientId: string }) {
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(0);

  const drop = useDropzone({
    accept: { "video/*": [".mp4", ".mov", ".m4v", ".webm"] },
    multiple: true,
    onDrop: async (files) => {
      setError("");
      for (const file of files) {
        try {
          setProgress(`Subiendo ${file.name}…`);
          const { url } = await uploadFile(file, "clip", clientId);
          const res = await fetch("/api/videos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId, url, fileName: file.name }) });
          if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "No se pudo subir.");
          setSent((n) => n + 1);
        } catch (e) {
          setError(`${file.name}: ${(e as Error).message}`);
        }
      }
      setProgress(null);
      router.refresh();
    },
  });

  return (
    <div className="mb-6">
      <div {...drop.getRootProps()} className={cn("cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition", drop.isDragActive ? "border-gold bg-gold-50" : "border-line hover:border-gold")}>
        <input {...drop.getInputProps()} aria-label="Enviar clips de vídeo" />
        <p className="font-semibold">{progress ?? "Enviar clips de vídeo"}</p>
        <p className="mt-1 text-sm text-muted">Grábate hablando a cámara, en vertical, de 20 a 60 segundos cada clip, en 1080p. Nosotros añadimos subtítulos, tu logo y tus colores.</p>
        {sent > 0 && !progress && <p className="mt-2 text-sm font-medium text-emerald-700">{sent} clip{sent > 1 ? "s" : ""} enviado{sent > 1 ? "s" : ""}. Tus reels aparecerán abajo.</p>}
      </div>
      {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
