import "server-only";
import { HttpError } from "./guards";
import type { ContentStatus } from "./types";
import { isHexColor, parseHashtags } from "./utils";

/**
 * Input sanitizers for admin forms. Each returns only the fields that were sent,
 * already cleaned, so they can be passed straight to the repo.
 */

/** Accept https URLs, our own placeholder route, or small inline images (demo mode). */
export function cleanUrl(v: unknown): string | null {
  if (v === null || v === "") return null;
  const s = String(v);
  if (s.startsWith("https://") || s.startsWith("/api/placeholder") || s.startsWith("data:image/")) return s;
  throw new HttpError(400, "Invalid URL.");
}

const str = (v: unknown, max: number) => String(v ?? "").slice(0, max);
const STATUSES: ContentStatus[] = ["draft", "ready", "posted"];

export function cleanPost(b: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  if ("title" in b) out.title = str(b.title, 140).trim();
  if ("caption" in b) out.caption = str(b.caption, 2200); // Instagram's caption limit
  if ("hashtags" in b) out.hashtags = parseHashtags(Array.isArray(b.hashtags) ? b.hashtags.map(String) : str(b.hashtags, 1000)).slice(0, 30);
  if ("image_url" in b) out.image_url = cleanUrl(b.image_url);
  if ("status" in b) {
    if (!STATUSES.includes(b.status as ContentStatus)) throw new HttpError(400, "Invalid status.");
    out.status = b.status;
  }
  if ("scheduled_date" in b) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.scheduled_date))) throw new HttpError(400, "Date must be YYYY-MM-DD.");
    out.scheduled_date = b.scheduled_date;
  }
  if ("best_time" in b) out.best_time = str(b.best_time, 30) || null;
  if ("category" in b) out.category = str(b.category, 40) || null;
  if ("engagement_score" in b) {
    const n = b.engagement_score === "" || b.engagement_score === null ? null : Math.max(0, Math.round(Number(b.engagement_score)));
    out.engagement_score = Number.isFinite(n as number) ? n : null;
  }
  return out;
}

export function cleanVideo(b: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  if ("title" in b) out.title = str(b.title, 140).trim();
  if ("script" in b) out.script = str(b.script, 5000);
  if ("video_url" in b) out.video_url = cleanUrl(b.video_url);
  if ("thumbnail_url" in b) out.thumbnail_url = cleanUrl(b.thumbnail_url);
  if ("duration_seconds" in b) out.duration_seconds = b.duration_seconds ? Math.max(1, Math.round(Number(b.duration_seconds))) || null : null;
  if ("status" in b) {
    if (!STATUSES.includes(b.status as ContentStatus)) throw new HttpError(400, "Invalid status.");
    out.status = b.status;
  }
  return out;
}

export function cleanClient(b: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  if ("name" in b) out.name = str(b.name, 120).trim();
  if ("email" in b) {
    const e = str(b.email, 200).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new HttpError(400, "Invalid e-mail.");
    out.email = e;
  }
  if ("clinic_name" in b) {
    out.clinic_name = str(b.clinic_name, 160).trim();
    if (!out.clinic_name) throw new HttpError(400, "El nombre de la clínica es obligatorio.");
  }
  if ("instagram_handle" in b) out.instagram_handle = str(b.instagram_handle, 60).trim() || null;
  if ("city" in b) out.city = str(b.city, 120).trim() || null;
  for (const k of ["brand_color", "accent_color"] as const) {
    if (k in b) {
      if (!isHexColor(b[k])) throw new HttpError(400, "Colors must be hex, like #8E1846.");
      out[k] = b[k];
    }
  }
  if ("logo_url" in b) out.logo_url = cleanUrl(b.logo_url);
  if ("services" in b && Array.isArray(b.services)) out.services = b.services.map((s) => str(s, 60).trim()).filter(Boolean).slice(0, 30);
  if ("status" in b) {
    if (!["onboarding", "pending_payment", "active", "past_due", "canceled"].includes(String(b.status))) throw new HttpError(400, "Invalid status.");
    out.status = b.status;
  }
  return out;
}
