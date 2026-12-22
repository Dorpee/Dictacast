"use client";
/**
 * Browser-side file upload.
 *
 * Production: asks /api/uploads for a signed upload URL, then sends the file straight
 * to Supabase Storage (no file passes through the Next.js server, so Vercel's request
 * size limit does not apply to videos or voice notes).
 *
 * Demo mode: images become data URLs kept in memory; audio/video keep only their name.
 */
import { createBrowserSupabase } from "./supabase/browser";

export type UploadPurpose = "logo" | "post_image" | "video" | "clip" | "reel" | "thumbnail" | "voice_note";

export interface UploadResult {
  /** Public URL for public buckets (logos, content). */
  url: string | null;
  /** Storage path (used for private voice notes). */
  path: string | null;
}

const MAX_BYTES: Record<UploadPurpose, number> = {
  logo: 5 * 1024 * 1024,
  post_image: 15 * 1024 * 1024,
  thumbnail: 10 * 1024 * 1024,
  video: 500 * 1024 * 1024,
  // Supabase's free plan stores files up to 50 MB: about a minute of 1080p phone video.
  clip: 50 * 1024 * 1024,
  reel: 50 * 1024 * 1024,
  voice_note: 50 * 1024 * 1024,
};

export async function uploadFile(file: File, purpose: UploadPurpose, clientId?: string): Promise<UploadResult> {
  if (file.size > MAX_BYTES[purpose]) {
    throw new Error(
      purpose === "clip"
        ? "This clip is over 50 MB. Record in 1080p (not 4K) and keep it under 60 seconds."
        : `File is too large (max ${Math.round(MAX_BYTES[purpose] / 1024 / 1024)} MB).`,
    );
  }

  const res = await fetch("/api/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purpose, clientId, fileName: file.name, contentType: file.type }),
  });
  const signed = await res.json();
  if (!res.ok) throw new Error(signed.error || "Upload failed.");

  // Demo mode (server has no Supabase secret key): keep small images in memory.
  if (signed.demo) {
    const isImage = file.type.startsWith("image/") && file.size < 3 * 1024 * 1024;
    return { url: isImage ? await readAsDataUrl(file) : null, path: null };
  }

  const { error } = await createBrowserSupabase()
    .storage.from(signed.bucket)
    .uploadToSignedUrl(signed.path, signed.token, file, { contentType: file.type });
  if (error) throw new Error(error.message);

  return { url: signed.publicUrl ?? null, path: signed.path };
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
