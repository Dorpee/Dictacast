/**
 * Automatic Reel editing with Creatomate (https://creatomate.com).
 *
 * A raw clip (uploaded by the dentist or the team) becomes a vertical 1080×1920 Reel:
 * the clip fills the frame, the video title shows as a hook in the brand color for the
 * first seconds, captions are generated from the speech, and the clinic logo sits on top.
 *
 * Renders run on Creatomate; when one finishes, the file is copied to Supabase Storage
 * (Creatomate deletes outputs after 30 days). Each clinic may render at most
 * MAX_REELS_PER_MONTH times a month (the plan's videos plus one redo each), which keeps
 * the Creatomate credit bill predictable.
 */
import { env, PLAN } from "./env";
import { HttpError } from "./guards";
import { createAdminSupabase } from "./supabase/server";
import type { Client } from "./types";

const API = "https://api.creatomate.com/v2/renders";
const BUCKET = "content";
/** Longest stretch of a clip that is rendered, in seconds (credits scale with length). */
const MAX_CLIP_SECONDS = 90;
export const MAX_REELS_PER_MONTH = PLAN.deliverables.videos * 2;

export const reelsEnabled = () => Boolean(env.creatomateKey);

export interface RenderState {
  id: string;
  status: "planned" | "waiting" | "transcribing" | "rendering" | "succeeded" | "failed";
  url?: string;
  snapshot_url?: string;
  error_message?: string;
  duration?: number;
  metadata?: string;
}

const monthKey = (d = new Date()) => d.toISOString().slice(0, 7); // "2026-12"

/** Finished reels are stored as {client}/reel/{month}/{raw file name}~{timestamp}.mp4 */
const REEL_URL = /^(.*\/)reel\/\d{4}-\d{2}\/(.+)~\d+\.mp4$/;

/** The raw clip behind a video URL: a finished reel points back to its original upload. */
export function rawClipUrl(videoUrl: string) {
  const m = videoUrl.match(REEL_URL);
  return m ? `${m[1]}video/${m[2]}` : videoUrl;
}
export const isReelUrl = (url: string | null) => Boolean(url && REEL_URL.test(url));

/** Reels rendered for a clinic this month (counted from the stored files). */
export async function reelsThisMonth(clientId: string) {
  const { data, error } = await createAdminSupabase().storage.from(BUCKET).list(`${clientId}/reel/${monthKey()}`, { limit: 1000 });
  if (error) throw new Error(error.message);
  return (data ?? []).filter((f) => f.name.endsWith(".mp4")).length;
}

const hex = (c: string | null | undefined, fallback: string) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : fallback);

/** RenderScript for one Reel. */
export function reelSource(client: Client, clipUrl: string, hook: string) {
  const brand = hex(client.brand_color, "#0F1E3D");
  const accent = hex(client.accent_color, "#C9A96A");
  const elements: Record<string, unknown>[] = [
    { type: "video", name: "Clip", track: 1, source: clipUrl, fit: "cover", trim_start: 0, trim_duration: MAX_CLIP_SECONDS },
    {
      type: "text",
      name: "Captions",
      track: 3,
      transcript_source: "Clip",
      transcript_effect: "highlight",
      transcript_maximum_length: 24,
      transcript_color: accent,
      fill_color: "#ffffff",
      font_family: "Montserrat",
      font_weight: "800",
      font_size: "7 vmin",
      x: "50%",
      y: "72%",
      width: "88%",
      x_alignment: "50%",
      y_alignment: "50%",
      background_x_padding: "20%",
      background_y_padding: "10%",
      background_border_radius: "25%",
      shadow_color: "rgba(0,0,0,0.65)",
      shadow_blur: "1.5 vmin",
    },
  ];
  if (hook.trim()) {
    elements.push({
      type: "text",
      name: "Hook",
      track: 4,
      time: 0,
      duration: 3.5,
      text: hook.trim().slice(0, 90),
      fill_color: "#ffffff",
      background_color: brand,
      background_x_padding: "35%",
      background_y_padding: "25%",
      background_border_radius: "30%",
      font_family: "Montserrat",
      font_weight: "800",
      font_size: "6 vmin",
      x: "50%",
      y: "16%",
      width: "86%",
      x_alignment: "50%",
      y_alignment: "50%",
    });
  }
  if (client.logo_url) {
    elements.push({ type: "image", name: "Logo", track: 5, source: client.logo_url, fit: "contain", x: "50%", y: "92%", width: "26%", height: "6%" });
  }
  return { output_format: "mp4", width: 1080, height: 1920, frame_rate: 30, snapshot_time: 1, fill_color: "#000000", elements };
}

async function call(path: string, init?: RequestInit): Promise<RenderState> {
  if (!env.creatomateKey) throw new HttpError(400, "Video editing is not connected yet: add CREATOMATE_API_KEY in Vercel.");
  const res = await fetch(path, {
    ...init,
    headers: { Authorization: `Bearer ${env.creatomateKey}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  if (res.ok) return body as RenderState;
  if (res.status === 402) throw new HttpError(402, "Creatomate is out of credits. Upgrade the plan at creatomate.com, then try again.");
  if (res.status === 401) throw new HttpError(400, "The Creatomate API key was refused. Check CREATOMATE_API_KEY in Vercel.");
  if (res.status === 429) throw new HttpError(429, "Creatomate is busy. Try again in a minute.");
  throw new Error(`Creatomate ${res.status}: ${body.hint || "request failed"}`);
}

/** Starts a render; refuses once the clinic used this month's allowance. */
export async function startReel(client: Client, videoId: string, clipUrl: string, hook: string) {
  const used = await reelsThisMonth(client.id);
  if (used >= MAX_REELS_PER_MONTH) {
    throw new HttpError(429, `This clinic already used its ${MAX_REELS_PER_MONTH} reel renders this month (${PLAN.deliverables.videos} videos + 1 redo each).`);
  }
  const render = await call(API, { method: "POST", body: JSON.stringify({ ...reelSource(client, clipUrl, hook), metadata: videoId }) });
  return { render, used: used + 1 };
}

export const getRender = (id: string) => call(`${API}/${encodeURIComponent(id)}`);

/** Copies a finished render (and its still frame) into Supabase Storage; returns public URLs. */
export async function storeReel(clientId: string, rawUrl: string, render: RenderState) {
  if (!render.url) throw new Error("The render has no output file.");
  const storage = createAdminSupabase().storage.from(BUCKET);
  const base = decodeURIComponent(rawUrl.split("/").pop() || "clip").replace(/[^\w.-]+/g, "-");
  const stamp = Date.now();

  async function copy(from: string, path: string, contentType: string) {
    const res = await fetch(from, { cache: "no-store" });
    if (!res.ok) throw new Error(`Could not download the finished file (${res.status}).`);
    const { error } = await storage.upload(path, await res.arrayBuffer(), { contentType, upsert: true });
    if (error) throw new Error(error.message);
    return storage.getPublicUrl(path).data.publicUrl;
  }

  const videoUrl = await copy(render.url, `${clientId}/reel/${monthKey()}/${base}~${stamp}.mp4`, "video/mp4");
  const thumbnailUrl = render.snapshot_url ? await copy(render.snapshot_url, `${clientId}/thumbnail/reel-${stamp}.jpg`, "image/jpeg").catch(() => null) : null;
  return { videoUrl, thumbnailUrl };
}
