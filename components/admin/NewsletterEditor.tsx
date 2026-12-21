"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import type { Newsletter, NewsletterStatus } from "@/lib/types";

/** Edit the newsletter HTML with live preview, or draft it with AI from the month's voice notes. */
export function NewsletterEditor({ clientId, newsletter }: { clientId: string; newsletter: Newsletter | null }) {
  const router = useRouter();
  const [subject, setSubject] = useState(newsletter?.subject ?? "");
  const [content, setContent] = useState(newsletter?.content ?? "");
  const [status, setStatus] = useState<NewsletterStatus>(newsletter?.status ?? "draft");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    setMsg("");
    try {
      const r = await api<{ subject: string; html: string; source: string }>("/api/ai/generate", "POST", { type: "newsletter", clientId });
      setSubject(r.subject);
      setContent(r.html);
      setMsg(r.source === "openai" ? "Drafted with OpenAI. Review and save." : "Simulated draft (add OPENAI_API_KEY for real AI). Review and save.");
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setMsg("Saving…");
    try {
      await api("/api/admin/newsletters", "PUT", { clientId, id: newsletter?.id, subject, content, status });
      setMsg("Saved ✓");
      router.refresh();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card space-y-4 p-6">
        <div><label className="label" htmlFor="nl-subject">Subject</label><input id="nl-subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
        <div><label className="label" htmlFor="nl-html">HTML</label><textarea id="nl-html" rows={14} className="input font-mono text-xs" value={content} onChange={(e) => setContent(e.target.value)} /></div>
        <div>
          <label className="label" htmlFor="nl-status">Status</label>
          <select id="nl-status" className="input" value={status} onChange={(e) => setStatus(e.target.value as NewsletterStatus)}>
            <option value="draft">Draft</option><option value="ready">Ready</option><option value="sent">Sent</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary btn-sm" onClick={save}>Save newsletter</button>
          <button type="button" className="btn-gold btn-sm" onClick={generate} disabled={busy}>{busy ? "Writing…" : "Generate with AI"}</button>
          <span className="text-sm text-muted" aria-live="polite">{msg}</span>
        </div>
      </div>
      <iframe title="Newsletter preview" srcDoc={content} sandbox="" className="h-[640px] w-full rounded-3xl border border-line bg-mist" />
    </div>
  );
}
