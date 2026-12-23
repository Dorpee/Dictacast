"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import type { VoiceNote } from "@/lib/types";
import { uploadFile } from "@/lib/upload-client";
import { cn, formatDateTime } from "@/lib/utils";

/**
 * Drag-and-drop voice-note upload + list of notes with transcription.
 * `thisWeek` (notes in the last 7 days) is counted on the server so rendering stays pure.
 */
export function VoiceNotes({ notes, clientId, thisWeek }: { notes: VoiceNote[]; clientId: string; thisWeek: number }) {
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState("");

  const drop = useDropzone({
    accept: { "audio/*": [".m4a", ".mp3", ".wav", ".ogg", ".opus", ".webm", ".aac"], "video/mp4": [".mp4"] },
    multiple: true,
    onDrop: async (files) => {
      setError("");
      for (const file of files) {
        try {
          setProgress(`Subiendo ${file.name}…`);
          const { path } = await uploadFile(file, "voice_note", clientId);
          setProgress(`Guardando ${file.name}…`);
          const res = await fetch("/api/voice-notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId, path, fileName: file.name }) });
          if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "No se pudo subir.");
        } catch (e) {
          setError((e as Error).message);
        }
      }
      setProgress(null);
      router.refresh();
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <div className="rounded-3xl bg-navy p-6 text-white">
          <p className="text-sm text-white/70">Esta semana</p>
          <p className="mt-1 text-3xl font-semibold">{Math.min(thisWeek, 2)} de 2 enviados</p>
          <div className="mt-4 flex gap-2" aria-hidden="true">
            {[0, 1].map((i) => <span key={i} className={cn("h-2 flex-1 rounded-full", i < thisWeek ? "bg-gold" : "bg-white/20")} />)}
          </div>
          <p className="mt-4 text-sm text-white/70">3 minutos cada uno: un caso terminado, una pregunta de un paciente o una novedad de la clínica. Sin nombres ni datos de pacientes.</p>
        </div>
        <div {...drop.getRootProps()} className={cn("cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition", drop.isDragActive ? "border-gold bg-gold-50" : "border-line hover:border-gold")}>
          <input {...drop.getInputProps()} aria-label="Subir audio" />
          <p className="font-semibold">{progress ?? "Subir audio"}</p>
          <p className="mt-1 text-sm text-muted">Arrastra los audios aquí o toca para elegir. M4A, MP3, WAV.</p>
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      </div>

      <ul className="space-y-3">
        {notes.length === 0 && <li className="rounded-2xl bg-mist p-8 text-center text-muted">Todavía no hay audios. El primero te lleva 3 minutos.</li>}
        {notes.map((n) => (
          <li key={n.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{n.file_name ?? "Audio"}</p>
              <p className="text-xs text-muted">{formatDateTime(n.created_at)}</p>
            </div>
            {n.playback_url && <audio controls preload="none" src={n.playback_url} className="mt-3 w-full" />}
            <p className={cn("mt-3 text-sm leading-relaxed", n.transcription ? "text-navy/80" : "italic text-muted")}>
              {n.transcription ?? "Transcribiendo. Aparecerá aquí en breve."}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
