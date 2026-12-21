"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import type { GeneratedCaption, VoiceNote } from "@/lib/types";
import { formatDateTime, toDay } from "@/lib/utils";

/**
 * "Generate Content with AI": pick a voice note (or paste a transcription),
 * get 3 captions, and save the good ones as draft posts.
 */
export function AiGenerator({ clientId, notes }: { clientId: string; notes: VoiceNote[] }) {
  const router = useRouter();
  const withText = notes.filter((n) => n.transcription);
  const [noteId, setNoteId] = useState(withText[0]?.id ?? "");
  const [text, setText] = useState(withText[0]?.transcription ?? "");
  const [result, setResult] = useState<{ captions: GeneratedCaption[]; source: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<number[]>([]);
  const [error, setError] = useState("");

  function pick(id: string) {
    setNoteId(id);
    setText(notes.find((n) => n.id === id)?.transcription ?? "");
  }

  async function generate() {
    setBusy(true);
    setError("");
    setSaved([]);
    try {
      setResult(await api("/api/ai/generate", "POST", { type: "captions", clientId, transcription: text }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save(c: GeneratedCaption, i: number) {
    await api("/api/admin/posts", "POST", { clientId, title: c.title, caption: c.caption, hashtags: c.hashtags, status: "draft", scheduled_date: toDay(new Date()), category: "From voice note" });
    setSaved((s) => [...s, i]);
    router.refresh();
  }

  return (
    <div className="card space-y-4 p-6">
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <div>
          <label className="label" htmlFor="ai-note">Voice note</label>
          <select id="ai-note" className="input" value={noteId} onChange={(e) => pick(e.target.value)}>
            <option value="">Paste a transcription</option>
            {notes.map((n) => <option key={n.id} value={n.id}>{n.file_name ?? "Voice note"} · {formatDateTime(n.created_at)}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ai-text">Transcription</label>
          <textarea id="ai-text" rows={4} className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="What the dentist said in the voice note…" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-gold" onClick={generate} disabled={busy || text.trim().length < 20}>{busy ? "Generating…" : "Generate Content with AI"}</button>
        {result && <span className="text-xs text-muted">{result.source === "openai" ? "Generated with OpenAI" : "Simulated (add OPENAI_API_KEY for real AI)"}</span>}
        {error && <span className="text-sm text-red-600" role="alert">{error}</span>}
      </div>
      {result && (
        <div className="grid gap-4 lg:grid-cols-3">
          {result.captions.map((c, i) => (
            <div key={i} className="flex flex-col rounded-2xl bg-mist p-4">
              <p className="font-semibold">{c.title}</p>
              <p className="mt-2 flex-1 whitespace-pre-line text-sm leading-relaxed">{c.caption}</p>
              <p className="mt-2 text-xs text-gold-600">{c.hashtags.join(" ")}</p>
              <button type="button" className="btn-primary btn-sm mt-4" onClick={() => save(c, i)} disabled={saved.includes(i)}>{saved.includes(i) ? "Saved as draft ✓" : "Save as draft post"}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
