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
