"use client";
/**
 * Reel editor that runs in the browser: no render service, no credits.
 *
 * 1. prepareReel(): downloads the raw clip, extracts its audio as a small 16 kHz WAV,
 *    asks the server for word timings (OpenAI), and preloads the clip and the logo.
 * 2. session.record(): must be called from a tap (browsers only play sound after one).
 *    The clip plays once in real time onto a 1080×1920 canvas with the hook title,
 *    word-by-word captions and the logo, and MediaRecorder captures canvas + sound.
 *
 * The screen must stay on while recording: a 45-second clip takes about 45 seconds.
 */

export interface TimedWord {
  word: string;
  start: number;
  end: number;
}

export interface ReelStyle {
  hook: string;
  brand: string;
  accent: string;
  logoUrl: string | null;
}

export interface ReelResult {
  video: Blob;
  thumbnail: Blob | null;
  duration: number;
  type: string;
}

const W = 1080;
const H = 1920;
const FPS = 30;
const HOOK_SECONDS = 3.5;
/** Longest stretch of a clip that is recorded; keeps the file under the 50 MB storage limit. */
export const MAX_REEL_SECONDS = 75;
const FONT = '"Helvetica Neue", Helvetica, Arial, system-ui, sans-serif';

/** MP4 first (Instagram-ready; Safari and recent Chrome), WebM as a last resort. */
function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  const options = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
  return options.find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

export function browserCanRecordReels() {
  if (typeof document === "undefined") return false;
  const canvas = document.createElement("canvas");
  return Boolean(pickMimeType() && typeof canvas.captureStream === "function" && typeof AudioContext !== "undefined");
}

// ─── Audio for captions ───────────────────────────────────────────

async function clipToWav(data: ArrayBuffer): Promise<{ wav: Blob; duration: number }> {
  const ctx = new AudioContext();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(data);
  } catch {
    throw new Error("Could not read the sound of this clip. Try an MP4 or MOV recorded on a phone.");
  } finally {
    void ctx.close();
  }
  const seconds = Math.min(decoded.duration, MAX_REEL_SECONDS);
  const rate = 16000;
  const offline = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate);
  const src = offline.createBufferSource();
  src.buffer = decoded;
  src.connect(offline.destination);
  src.start();
  const mono = (await offline.startRendering()).getChannelData(0);

  const buf = new ArrayBuffer(44 + mono.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + mono.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, mono.length * 2, true);
  for (let i = 0; i < mono.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, mono[i])) * 0x7fff, true);
  return { wav: new Blob([buf], { type: "audio/wav" }), duration: decoded.duration };
}

// ─── Caption pages ────────────────────────────────────────────────

interface Page {
  words: TimedWord[];
  start: number;
  end: number;
}

/** Groups words into short caption pages (≈ 22 characters), breaking on pauses. */
function paginate(words: TimedWord[]): Page[] {
  const pages: Page[] = [];
  let cur: TimedWord[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.word.length + 1, 0) + w.word.length;
    const pause = cur.length ? w.start - cur[cur.length - 1].end : 0;
    if (cur.length && (len > 22 || pause > 0.6)) flush();
    cur.push(w);
    if (/[.!?]$/.test(w.word)) flush();
  }
  flush();
  // Keep each page on screen until the next one starts (no flicker between words).
  pages.forEach((p, i) => (p.end = Math.max(p.end, (pages[i + 1]?.start ?? p.end + 0.4) - 0.02)));
  return pages;
}

// ─── Drawing ──────────────────────────────────────────────────────

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, words: string[], maxWidth: number) {
  const lines: string[][] = [];
  let line: string[] = [];
  for (const w of words) {
    const test = [...line, w].join(" ");
    if (line.length && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = [w];
    } else line.push(w);
  }
  if (line.length) lines.push(line);
  return lines;
}

function drawCover(ctx: CanvasRenderingContext2D, video: HTMLVideoElement) {
  const vw = video.videoWidth || W;
  const vh = video.videoHeight || H;
  const scale = Math.max(W / vw, H / vh);
  const dw = vw * scale;
  const dh = vh * scale;
  ctx.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);
}

function drawHook(ctx: CanvasRenderingContext2D, text: string, brand: string, t: number) {
  if (!text || t > HOOK_SECONDS) return;
  const alpha = Math.min(1, t / 0.25, (HOOK_SECONDS - t) / 0.3);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = `800 64px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = wrap(ctx, text.split(/\s+/), W * 0.78).map((l) => l.join(" "));
  const lineH = 78;
  const boxW = Math.min(W * 0.9, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 80);
  const boxH = lines.length * lineH + 50;
  const y = H * 0.16 - boxH / 2;
  ctx.fillStyle = brand;
  roundRect(ctx, (W - boxW) / 2, y, boxW, boxH, 28);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y + 25 + lineH * i + lineH / 2));
  ctx.restore();
}

function drawCaptions(ctx: CanvasRenderingContext2D, pages: Page[], accent: string, t: number) {
  const page = pages.find((p) => t >= p.start && t <= p.end);
  if (!page) return;
  ctx.save();
  ctx.font = `900 76px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const words = page.words.map((w) => w.word.toUpperCase());
  const lines = wrap(ctx, words, W * 0.86);
  const lineH = 100;
  const top = H * 0.72 - (lines.length * lineH) / 2;
  let index = 0;
  lines.forEach((line, li) => {
    const lineW = ctx.measureText(line.join(" ")).width;
    let x = (W - lineW) / 2;
    const y = top + li * lineH + lineH / 2;
    for (const word of line) {
      const w = page.words[index];
      const width = ctx.measureText(word).width;
      if (t >= w.start && t <= w.end + 0.05) {
        ctx.fillStyle = accent;
        roundRect(ctx, x - 14, y - 50, width + 28, 100, 20);
        ctx.fill();
      }
      ctx.lineWidth = 12;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(0,0,0,0.75)";
      ctx.strokeText(word, x, y);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(word, x, y);
      x += width + ctx.measureText(" ").width;
      index++;
    }
  });
  ctx.restore();
}

function drawLogo(ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null) {
  if (!logo || !logo.naturalWidth) return;
  const maxW = W * 0.26;
  const maxH = H * 0.06;
  const s = Math.min(maxW / logo.naturalWidth, maxH / logo.naturalHeight);
  const w = logo.naturalWidth * s;
  const h = logo.naturalHeight * s;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 18;
  ctx.drawImage(logo, (W - w) / 2, H * 0.92 - h / 2, w, h);
  ctx.restore();
}

// ─── Session ──────────────────────────────────────────────────────

function loadImage(url: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null); // a missing logo never blocks the reel
    img.src = url;
  });
}

function loadVideo(url: string) {
  return new Promise<HTMLVideoElement>((resolve, reject) => {
    const v = document.createElement("video");
    v.crossOrigin = "anonymous";
    v.playsInline = true;
    v.preload = "auto";
    // Kept in the page (iOS only decodes frames for attached videos) but invisible.
    v.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0.01;pointer-events:none";
    v.oncanplaythrough = () => resolve(v);
    v.onerror = () => reject(new Error("Could not load the clip."));
    v.src = url;
    document.body.appendChild(v);
    v.load();
  });
}

export interface ReelSession {
  duration: number;
  timedCaptions: boolean;
  /** Call directly from a tap. Draws the preview onto `canvas` while recording. */
  record(canvas: HTMLCanvasElement, onProgress: (fraction: number) => void): Promise<ReelResult>;
  dispose(): void;
}

export async function prepareReel(opts: { videoId: string; clipUrl: string; style: ReelStyle; onStep?: (s: string) => void }): Promise<ReelSession> {
  const { videoId, clipUrl, style, onStep } = opts;
  const mime = pickMimeType();
  if (!mime || !browserCanRecordReels()) throw new Error("This browser cannot record video. Use Safari on iPhone or Chrome on a computer.");

  onStep?.("Downloading the clip…");
  const res = await fetch(clipUrl);
  if (!res.ok) throw new Error("Could not download the clip.");
  const data = await res.arrayBuffer();

  onStep?.("Writing captions…");
  const { wav, duration } = await clipToWav(data);
  const cap = await fetch(`/api/admin/videos/${videoId}/captions?duration=${duration.toFixed(2)}`, { method: "POST", headers: { "Content-Type": "audio/wav" }, body: wav });
  const capData = await cap.json().catch(() => ({}));
  if (!cap.ok) throw new Error(capData.error || "Could not create captions.");
  const pages = paginate((capData.words ?? []) as TimedWord[]);

  onStep?.("Loading…");
  const [video, logo] = await Promise.all([loadVideo(clipUrl), style.logoUrl ? loadImage(style.logoUrl) : Promise.resolve(null)]);
  const length = Math.min(duration, MAX_REEL_SECONDS);

  return {
    duration: length,
    timedCaptions: Boolean(capData.timed),
    dispose: () => video.remove(),
    record(canvas, onProgress) {
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return Promise.reject(new Error("Canvas is not available."));

      // Sound: route the clip through Web Audio into the recording (and not to the speaker).
      const audio = new AudioContext();
      const source = audio.createMediaElementSource(video);
      const dest = audio.createMediaStreamDestination();
      source.connect(dest);
      void audio.resume();

      const stream = new MediaStream([...canvas.captureStream(FPS).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_500_000, audioBitsPerSecond: 128_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);

      let thumbnail: Blob | null = null;
      const draw = () => {
        const t = video.currentTime;
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        drawCover(ctx, video);
        drawCaptions(ctx, pages, style.accent, t);
        drawHook(ctx, style.hook, style.brand, t);
        drawLogo(ctx, logo);
        if (!thumbnail && t >= 1) canvas.toBlob((b) => (thumbnail = b), "image/jpeg", 0.85);
      };

      return new Promise<ReelResult>((resolve, reject) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          video.pause();
          setTimeout(() => recorder.state !== "inactive" && recorder.stop(), 150);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((tr) => tr.stop());
          void audio.close();
          const type = mime.split(";")[0];
          resolve({ video: new Blob(chunks, { type }), thumbnail, duration: Math.round(length), type });
        };
        recorder.onerror = () => reject(new Error("Recording failed. Keep the screen on and try again."));
        const loop = () => {
          if (done) return;
          draw();
          onProgress(Math.min(1, video.currentTime / length));
          if (video.ended || video.currentTime >= length) finish();
          else requestAnimationFrame(loop);
        };
        video.onended = finish;
        video.currentTime = 0;
        draw();
        recorder.start(1000);
        video.play().then(() => requestAnimationFrame(loop), () => {
          done = true;
          recorder.stop();
          reject(new Error("The browser blocked playback. Tap Record again."));
        });
      });
    },
  };
}
