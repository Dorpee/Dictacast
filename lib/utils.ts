/** Small, dependency-free helpers shared by server and client code. */

/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Validate a #RRGGBB hex color. */
export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

/** Parse a YYYY-MM-DD string as a local date (avoids the UTC shift of `new Date("2026-01-05")`). */
export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Format a Date as YYYY-MM-DD in local time. */
export function toDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDay(day: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", opts).format(parseDay(day));
}

export function formatMonth(date: Date) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

/** First day of the month that contains `date`, as YYYY-MM-DD. */
export function monthStart(date = new Date()): string {
  return toDay(new Date(date.getFullYear(), date.getMonth(), 1));
}

/** Make a string safe for use in a storage path. */
export function safeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, "-").replace(/-+/g, "-").slice(-80);
}

/** Normalize an Instagram handle to "@handle". */
export function normalizeHandle(handle: string | null | undefined) {
  const h = (handle || "").trim().replace(/^@+/, "").replace(/\s+/g, "");
  return h ? `@${h}` : null;
}

/** Split "a, b, #c" into ["#a", "#b", "#c"]. */
export function parseHashtags(input: string | string[]): string[] {
  const list = Array.isArray(input) ? input : input.split(/[\s,]+/);
  return list
    .map((t) => t.trim().replace(/^#*/, ""))
    .filter(Boolean)
    .map((t) => `#${t}`);
}

export const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** How many items were created in the last `days` days (by `created_at`). */
export function countSince(items: { created_at: string }[], days: number, now = Date.now()) {
  const since = now - days * 24 * 3600 * 1000;
  return items.filter((i) => new Date(i.created_at).getTime() > since).length;
}
