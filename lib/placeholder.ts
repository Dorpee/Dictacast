/**
 * Branded placeholder artwork.
 *
 * Demo and sample content points at /api/placeholder, which draws an on-brand SVG
 * (clinic colors + post title). No patient photos are ever used. Once the team
 * uploads real artwork from Canva, `image_url` is replaced by the Storage URL.
 *
 * To use Unsplash stock photos instead, set `image_url` to an
 * https://images.unsplash.com/... URL (already allowed in next.config.mjs).
 */

export type PlaceholderKind = "post" | "video" | "logo";

export function placeholderUrl(opts: {
  kind: PlaceholderKind;
  title: string;
  category?: string | null;
  brand?: string;
  accent?: string;
  clinic?: string;
}) {
  // "v" busts browser/CDN caches when the default palette changes.
  const p = new URLSearchParams({ k: opts.kind, t: opts.title.slice(0, 90), v: "2" });
  if (opts.category) p.set("c", opts.category);
  if (opts.brand) p.set("bg", opts.brand.replace("#", ""));
  if (opts.accent) p.set("ac", opts.accent.replace("#", ""));
  if (opts.clinic) p.set("n", opts.clinic.slice(0, 40));
  return `/api/placeholder?${p.toString()}`;
}

/**
 * Stored placeholder images keep the colors the clinic had when they were made.
 * Re-point them at the clinic's current colors so a palette change shows everywhere.
 * Real uploaded images are returned untouched.
 */
export function withClinicColors(url: string | null, brand: string, accent: string): string | null {
  if (!url || !url.startsWith("/api/placeholder?")) return url;
  const p = new URLSearchParams(url.slice("/api/placeholder?".length));
  p.set("bg", brand.replace("#", ""));
  p.set("ac", accent.replace("#", ""));
  p.set("v", "2");
  return `/api/placeholder?${p.toString()}`;
}

/** Starting colors for a new clinic (the MKTZ Barce grana and coral) until it sets its own. */
export const DEFAULT_BRAND = "#8E1846";
export const DEFAULT_ACCENT = "#F18F72";
