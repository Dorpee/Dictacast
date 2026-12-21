"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import type { VoiceNote } from "@/lib/types";
import { uploadFile } from "@/lib/upload-client";
import { cn, formatDateTime } from "@/lib/utils";

/** Drag-and-drop voice-note upload + list of notes with transcription. */
export function VoiceNotes({ notes, clientId }: { notes: VoiceNote[]; clientId: string }) {
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Notes from the last 7 days count toward this week's goal of 2.
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const thisWeek = notes.filter((n) => new Date(n.created_at).getTime() > weekAgo).length;

  const drop = useDropzone({
    accept: { "audio/*": [".m4a", ".mp3", ".wav", ".ogg", ".opus", ".webm", ".aac"], "video/mp4": [".mp4"] },
    multiple: true,
    onDrop: async (files) => {
      setError("");
      for (const file of files) {
        try {
          setProgress(`Uploading ${file.name}…`);
          const { path } = await uploadFile(file, "voice_note", clientId);
          setProgress(`Saving ${file.name}…`);
          const res = await fetch("/api/voice-notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId, path, fileName: file.name }) });
          if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Upload failed.");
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
          <p className="text-sm text-white/70">This week</p>
          <p className="mt-1 text-3xl font-semibold">{Math.min(thisWeek, 2)} of 2 sent</p>
          <div className="mt-4 flex gap-2" aria-hidden="true">
            {[0, 1].map((i) => <span key={i} className={cn("h-2 flex-1 rounded-full", i < thisWeek ? "bg-gold" : "bg-white/20")} />)}
          </div>
          <p className="mt-4 text-sm text-white/70">3 minutes each: a case you finished, a question patients asked, or what&apos;s new at the clinic.</p>
        </div>
        <div {...drop.getRootProps()} className={cn("cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition", drop.isDragActive ? "border-gold bg-gold-50" : "border-line hover:border-gold")}>
          <input {...drop.getInputProps()} aria-label="Upload voice note" />
          <p className="font-semibold">{progress ?? "Upload Voice Note"}</p>
          <p className="mt-1 text-sm text-muted">Drag audio files here or click to choose. M4A, MP3, WAV.</p>
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      </div>

      <ul className="space-y-3">
        {notes.length === 0 && <li className="rounded-2xl bg-mist p-8 text-center text-muted">No voice notes yet. Your first one takes 3 minutes.</li>}
        {notes.map((n) => (
          <li key={n.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{n.file_name ?? "Voice note"}</p>
              <p className="text-xs text-muted">{formatDateTime(n.created_at)}</p>
            </div>
            {n.playback_url && <audio controls preload="none" src={n.playback_url} className="mt-3 w-full" />}
            <p className={cn("mt-3 text-sm leading-relaxed", n.transcription ? "text-navy/80" : "italic text-muted")}>
              {n.transcription ?? "Transcription in progress. It will appear here shortly."}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
