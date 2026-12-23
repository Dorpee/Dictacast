"use client";
/**
 * Post artwork, drawn in the browser: a real clinic photo + editorial typography +
 * the clinic's logo and colors, exported as a 1080×1350 (4:5) Instagram image.
 * No AI imagery, so nothing shown is invented.
 */

export const POST_W = 1080;
export const POST_H = 1350;

export type LayoutId = "editorial" | "marco" | "split" | "cita";

export const LAYOUTS: Array<{ id: LayoutId; name: string; needsPhoto: boolean }> = [
  { id: "editorial", name: "Editorial", needsPhoto: true },
  { id: "marco", name: "Marco", needsPhoto: true },
  { id: "split", name: "Dividido", needsPhoto: true },
  { id: "cita", name: "Cita", needsPhoto: false },
];

export interface PostArt {
  layout: LayoutId;
  photo: HTMLImageElement | null;
  logo: HTMLImageElement | null;
  title: string;
  category: string;
  clinicName: string;
  brand: string;
  accent: string;
}

const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
let serifFamily = "Georgia, serif";

/** Loads the editorial serif (Playfair Display via next/font) before drawing. */
export async function loadPostFonts() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-serif").trim();
  if (v) serifFamily = v;
  await Promise.all([
    document.fonts.load(`700 80px ${serifFamily}`, "Áa"),
    document.fonts.load(`italic 500 80px ${serifFamily}`, "Áa"),
  ]).catch(() => undefined);
}

export function loadImage(url: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

// ─── helpers ──────────────────────────────────────────────────────

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Largest font size (≤ max) at which `text` fits in `maxLines` lines. */
function fitText(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, maxWidth: number, maxLines: number, max: number, min = 40) {
  for (let size = max; size >= min; size -= 4) {
    ctx.font = font(size);
    const lines = wrapLines(ctx, text, maxWidth);
    if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)) return { size, lines };
  }
  ctx.font = font(min);
  return { size: min, lines: wrapLines(ctx, text, maxWidth).slice(0, maxLines) };
}

function eyebrow(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, align: CanvasTextAlign = "left") {
  if (!text) return;
  ctx.save();
  ctx.font = `700 26px ${SANS}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.letterSpacing = "6px";
  ctx.fillText(text.toUpperCase(), x, y);
  ctx.restore();
}

/** Logo (or the clinic name as a wordmark) inside a box, keeping its proportions. */
function brandMark(ctx: CanvasRenderingContext2D, a: PostArt, cx: number, cy: number, maxW: number, maxH: number, onDark: boolean) {
  if (a.logo && a.logo.naturalWidth) {
    const s = Math.min(maxW / a.logo.naturalWidth, maxH / a.logo.naturalHeight);
    const w = a.logo.naturalWidth * s;
    const h = a.logo.naturalHeight * s;
    if (onDark) {
      // A light chip keeps dark logos readable on photos and brand colors.
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.roundRect(cx - w / 2 - 22, cy - h / 2 - 14, w + 44, h + 28, 18);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(a.logo, cx - w / 2, cy - h / 2, w, h);
    return;
  }
  ctx.save();
  ctx.font = `600 30px ${SANS}`;
  ctx.letterSpacing = "8px";
  ctx.fillStyle = onDark ? "#ffffff" : a.brand;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(a.clinicName.toUpperCase(), cx, cy);
  ctx.restore();
}

// ─── layouts ──────────────────────────────────────────────────────

function editorial(ctx: CanvasRenderingContext2D, a: PostArt) {
  if (a.photo) cover(ctx, a.photo, 0, 0, POST_W, POST_H);
  const g = ctx.createLinearGradient(0, POST_H * 0.35, 0, POST_H);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.82)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, POST_W, POST_H);

  const x = 84;
  const { size, lines } = fitText(ctx, a.title, (s) => `700 ${s}px ${serifFamily}`, POST_W - x * 2, 3, 96);
  const lh = size * 1.12;
  const bottom = POST_H - 110;
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  lines.forEach((l, i) => ctx.fillText(l, x, bottom - (lines.length - 1 - i) * lh));
  const top = bottom - (lines.length - 1) * lh - size - 26;
  ctx.fillStyle = a.accent;
  ctx.fillRect(x, top - 8, 64, 4);
  eyebrow(ctx, a.category, x + 84, top, "#ffffff");
  brandMark(ctx, a, POST_W - 84 - 90, 96, 180, 64, true);
}

function marco(ctx: CanvasRenderingContext2D, a: PostArt) {
  ctx.fillStyle = "#F7F3EC";
  ctx.fillRect(0, 0, POST_W, POST_H);
  const m = 72;
  const ph = POST_H * 0.6;
  ctx.strokeStyle = a.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(m + 18, m + 18, POST_W - m * 2, ph);
  if (a.photo) cover(ctx, a.photo, m, m, POST_W - m * 2, ph);

  const cy = m + ph + 70;
  eyebrow(ctx, a.category, POST_W / 2, cy, a.accent, "center");
  const { size, lines } = fitText(ctx, a.title, (s) => `700 ${s}px ${serifFamily}`, POST_W - 180, 2, 76);
  ctx.fillStyle = a.brand;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  lines.forEach((l, i) => ctx.fillText(l, POST_W / 2, cy + 30 + size + i * size * 1.12));
  brandMark(ctx, a, POST_W / 2, POST_H - 70, 200, 52, false);
}

function split(ctx: CanvasRenderingContext2D, a: PostArt) {
  const pw = Math.round(POST_W * 0.5);
  if (a.photo) cover(ctx, a.photo, 0, 0, pw, POST_H);
  ctx.fillStyle = a.brand;
  ctx.fillRect(pw, 0, POST_W - pw, POST_H);
  ctx.fillStyle = a.accent;
  ctx.fillRect(pw, 0, 8, POST_H);

  const x = pw + 56;
  const w = POST_W - pw - 96;
  eyebrow(ctx, a.category, x, 300, a.accent);
  const { size, lines } = fitText(ctx, a.title, (s) => `700 ${s}px ${serifFamily}`, w, 6, 72, 36);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  lines.forEach((l, i) => ctx.fillText(l, x, 360 + size + i * size * 1.15));
  brandMark(ctx, a, pw + (POST_W - pw) / 2, POST_H - 110, w, 64, true);
}

function cita(ctx: CanvasRenderingContext2D, a: PostArt) {
  ctx.fillStyle = a.brand;
  ctx.fillRect(0, 0, POST_W, POST_H);
  if (a.photo) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    cover(ctx, a.photo, 0, 0, POST_W, POST_H);
    ctx.restore();
  }
  ctx.strokeStyle = a.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, POST_W - 108, POST_H - 108);

  ctx.fillStyle = a.accent;
  ctx.font = `700 260px ${serifFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("“", POST_W / 2, 400);

  const { size, lines } = fitText(ctx, a.title, (s) => `italic 500 ${s}px ${serifFamily}`, POST_W - 240, 4, 88);
  const lh = size * 1.18;
  const start = POST_H / 2 - ((lines.length - 1) * lh) / 2 + size / 3;
  ctx.fillStyle = "#ffffff";
  lines.forEach((l, i) => ctx.fillText(l, POST_W / 2, start + i * lh));
  eyebrow(ctx, a.category, POST_W / 2, start + (lines.length - 1) * lh + 110, a.accent, "center");
  brandMark(ctx, a, POST_W / 2, POST_H - 150, 220, 60, true);
}

/** Draws the post onto a 1080×1350 canvas. Photo layouts fall back to "cita" without a photo. */
export function drawPost(canvas: HTMLCanvasElement, art: PostArt) {
  canvas.width = POST_W;
  canvas.height = POST_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, POST_W, POST_H);
  const layout = art.photo ? art.layout : "cita";
  ({ editorial, marco, split, cita })[layout](ctx, art);
}

export function canvasToJpeg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo exportar la imagen."))), "image/jpeg", 0.92));
}
