import { NextRequest } from "next/server";

/**
 * GET /api/placeholder?k=post|video&t=Title&c=Category&bg=8E1846&ac=F18F72&n=Clinic
 * Returns an on-brand SVG used as artwork for sample posts and video thumbnails.
 */

const hex = (v: string | null, fallback: string) => (v && /^[0-9a-fA-F]{6}$/.test(v) ? `#${v}` : fallback);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

/** Greedy word wrap by character count. */
function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 5);
}

/** A stylised row of teeth (line art, no photos). */
function smile(cx: number, cy: number, u: number, color: string) {
  const widths = [0.8, 0.92, 1.08, 1.08, 0.92, 0.8];
  const heights = [1, 1.12, 1.32, 1.32, 1.12, 1];
  const total = widths.reduce((a, b) => a + b, 0) * u;
  let x = cx - total / 2;
  let out = `<path d="M${cx - total / 2 - 30} ${cy - u * 0.1} Q${cx} ${cy + u * 0.9} ${cx + total / 2 + 30} ${cy - u * 0.1}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`;
  widths.forEach((w, i) => {
    const W = w * u - 10;
    const H = heights[i] * u * 1.2;
    const dy = Math.abs(i - 2.5) * u * 0.12;
    out += `<rect x="${(x + 5).toFixed(1)}" y="${(cy - u * 1.1 + dy).toFixed(1)}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" rx="${(W * 0.4).toFixed(1)}" fill="none" stroke="${color}" stroke-width="6"/>`;
    x += w * u;
  });
  return out;
}

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const kind = q.get("k") === "video" ? "video" : "post";
  const title = (q.get("t") || "Your clinic content").slice(0, 90);
  const category = (q.get("c") || "").slice(0, 30);
  const clinic = (q.get("n") || "").slice(0, 40);
  const bg = hex(q.get("bg"), "#8E1846");
  const ac = hex(q.get("ac"), "#F18F72");

  const W = 1080;
  const H = kind === "video" ? 1920 : 1350;
  const lines = wrap(title, kind === "video" ? 16 : 18);
  const size = kind === "video" ? 104 : 96;
  const textTop = H - 140 - lines.length * size * 1.08;

  const body =
    kind === "video"
      ? `<circle cx="540" cy="760" r="120" fill="${ac}"/><path d="M505 690 L625 760 L505 830 Z" fill="${bg}"/>${smile(540, 470, 120, "#ffffff")}`
      : `<circle cx="900" cy="230" r="240" fill="${ac}" opacity=".14"/>${smile(540, 560, 130, ac)}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${bg}" stop-opacity=".88"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="36" fill="none" stroke="${ac}" stroke-opacity=".45" stroke-width="3"/>
${body}
${category ? `<text x="96" y="150" font-family="Inter, Helvetica, Arial, sans-serif" font-size="38" font-weight="600" fill="${ac}">${esc(category)}</text>` : ""}
${lines
  .map((l, i) => `<text x="96" y="${(textTop + i * size * 1.08).toFixed(0)}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" fill="#ffffff">${esc(l)}</text>`)
  .join("")}
${clinic ? `<text x="96" y="${H - 90}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="34" fill="#ffffff" fill-opacity=".75">${esc(clinic)}</text>` : ""}
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
      // Prevent scripts inside the SVG from running if opened directly.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
