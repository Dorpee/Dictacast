"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api-client";
import type { Video } from "@/lib/types";
import { FileDrop } from "./FileDrop";

/** Upload edited videos and thumbnails, edit scripts, set status. */
export function VideosManager({ clientId, videos }: { clientId: string; videos: Video[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function patch(id: string, body: Partial<Video>) {
    setError("");
    try {
      await api(`/api/admin/videos/${id}`, "PATCH", body);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function add() {
    await api("/api/admin/videos", "POST", { clientId, title: "New video", script: "HOOK:\nBODY:\nCTA:" });
    router.refresh();
  }

  return (
    <div>
      <button type="button" className="btn-primary btn-sm mb-4" onClick={add}>Add video</button>
      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {videos.map((v) => <VideoEditor key={v.id} video={v} clientId={clientId} onPatch={(b) => patch(v.id, b)} />)}
      </div>
    </div>
  );
}

function VideoEditor({ video, clientId, onPatch }: { video: Video; clientId: string; onPatch: (b: Partial<Video>) => void }) {
  const [title, setTitle] = useState(video.title);
  const [script, setScript] = useState(video.script);
  const [duration, setDuration] = useState(video.duration_seconds?.toString() ?? "");
  const id = (k: string) => `${k}-${video.id}`;
  return (
    <div className="card space-y-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <StatusBadge status={video.status} />
        <select aria-label="Video status" className="input w-auto py-1.5 text-sm" value={video.status} onChange={(e) => onPatch({ status: e.target.value as Video["status"] })}>
          <option value="draft">Draft</option><option value="ready">Ready</option><option value="posted">Posted</option>
        </select>
      </div>
      <div><label className="label" htmlFor={id("t")}>Title</label><input id={id("t")} className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div><label className="label" htmlFor={id("s")}>Script</label><textarea id={id("s")} rows={5} className="input" value={script} onChange={(e) => setScript(e.target.value)} /></div>
      <div><label className="label" htmlFor={id("d")}>Duration (seconds)</label><input id={id("d")} type="number" min={1} className="input" value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <FileDrop purpose="video" clientId={clientId} accept={{ "video/*": [] }} label={video.video_url ? "Replace video ✓" : "Drop .mp4 or click"} onUploaded={(url) => url && onPatch({ video_url: url })} />
        <FileDrop purpose="thumbnail" clientId={clientId} accept={{ "image/*": [] }} label="Drop thumbnail or click" onUploaded={(url) => url && onPatch({ thumbnail_url: url })} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary btn-sm" onClick={() => onPatch({ title, script, duration_seconds: duration ? Number(duration) : null })}>Save video</button>
        {video.video_url && <ReelButton video={video} />}
      </div>
    </div>
  );
}

const STEP: Record<string, string> = {
  planned: "Queued…",
  waiting: "Queued…",
  transcribing: "Writing captions…",
  rendering: "Editing the reel…",
};

/**
 * "Make Reel": sends the raw clip to Creatomate (captions, hook title in brand color, logo)
 * and polls until the finished reel is saved. The title above is used as the hook.
 */
function ReelButton({ video }: { video: Video }) {
  const router = useRouter();
  const [state, setState] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function poll(renderId: string) {
    try {
      const res = await fetch(`/api/admin/videos/${video.id}/reel?renderId=${encodeURIComponent(renderId)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not check the reel.");
      if (data.status === "succeeded") {
        setState(null);
        router.refresh();
        return;
      }
      if (data.status === "failed") throw new Error(data.error || "The reel failed.");
      setState(STEP[data.status] ?? "Editing the reel…");
      timer.current = setTimeout(() => poll(renderId), 5000);
    } catch (e) {
      setState(null);
      setError((e as Error).message);
    }
  }

  async function start() {
    setError("");
    setState("Starting…");
    try {
      const res = await fetch(`/api/admin/videos/${video.id}/reel`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not start the reel.");
      setUsage({ used: data.used, limit: data.limit });
      poll(data.renderId);
    } catch (e) {
      setState(null);
      setError((e as Error).message);
    }
  }

  const redo = isReel(video.video_url);
  return (
    <div className="flex flex-col gap-1">
      <button type="button" className="btn-ghost btn-sm" onClick={start} disabled={state !== null}>
        {state ?? (redo ? "Redo reel" : "Make Reel")}
      </button>
      {usage && <p className="text-xs text-muted">{usage.used} of {usage.limit} reels this month</p>}
      {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}

const isReel = (url: string | null) => Boolean(url && /\/reel\/\d{4}-\d{2}\//.test(url));
