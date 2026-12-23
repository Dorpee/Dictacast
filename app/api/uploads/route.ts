import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { HttpError, readJson, requireClientAccess, requireUser, route } from "@/lib/guards";
import { MAX_REELS_PER_MONTH, reelPath, reelsThisMonth } from "@/lib/reels";
import { createAdminSupabase } from "@/lib/supabase/server";
import { safeFileName } from "@/lib/utils";

/**
 * POST /api/uploads — returns a one-time signed URL so the browser can upload
 * straight to Supabase Storage. Who may upload what:
 *  - logo:        the signed-in dentist (own folder) or an admin
 *  - voice_note, clip, photo: the clinic's dentist or an admin (clip = raw video for a Reel,
 *    photo = clinic photo used to design posts)
 *  - post_image, video, thumbnail: admins only
 *  - reel: admins only; a reel edited in the browser, stored where lib/reels.ts counts it
 */
const BUCKET = { logo: "logos", voice_note: "voice-notes", post_image: "content", video: "content", clip: "content", reel: "content", photo: "content", thumbnail: "content" } as const;
type Purpose = keyof typeof BUCKET;

const ALLOWED_TYPES: Record<Purpose, RegExp> = {
  logo: /^image\//,
  post_image: /^image\//,
  thumbnail: /^image\//,
  video: /^video\//,
  clip: /^video\//,
  reel: /^video\//,
  photo: /^image\/(jpeg|png|webp)$/,
  voice_note: /^(audio\/|video\/mp4$|video\/webm$)/, // phones often label voice memos as video/mp4
};

export const POST = route(async (req: Request) => {
  // Demo mode: tell the browser to keep the file in memory instead.
  if (isDemoMode) return NextResponse.json({ demo: true });
  const user = await requireUser();
  const b = await readJson<{ purpose?: Purpose; clientId?: string; fileName?: string; contentType?: string }>(req);

  const purpose = b.purpose as Purpose;
  if (!purpose || !(purpose in BUCKET)) throw new HttpError(400, "Unknown upload type.");
  if (!ALLOWED_TYPES[purpose].test(String(b.contentType || ""))) throw new HttpError(400, "Este tipo de archivo no está permitido.");

  let folder: string;
  if (purpose === "post_image" || purpose === "video" || purpose === "thumbnail" || purpose === "reel") {
    if (!isAdmin(user)) throw new HttpError(403, "Admins only.");
    folder = (await requireClientAccess(user, b.clientId)).id;
  } else if (purpose === "voice_note" || purpose === "clip" || purpose === "photo") {
    folder = (await requireClientAccess(user, b.clientId)).id;
  } else {
    // Logo: during onboarding the clinic may not exist yet, so use the user's own folder.
    folder = b.clientId && isAdmin(user) ? (await requireClientAccess(user, b.clientId)).id : user.id;
  }

  const bucket = BUCKET[purpose];
  let path: string;
  if (purpose === "reel") {
    // fileName is the raw clip's stored name: the reel keeps it so "Redo reel" finds the original.
    if ((await reelsThisMonth(folder)) >= MAX_REELS_PER_MONTH) {
      throw new HttpError(429, `This clinic already used its ${MAX_REELS_PER_MONTH} reels this month.`);
    }
    path = reelPath(folder, safeFileName(b.fileName || "clip"), /webm/.test(String(b.contentType)) ? "webm" : "mp4");
  } else {
    // Raw clips live next to the team's video uploads, where the reel editor looks for them.
    path = `${folder}/${purpose === "clip" ? "video" : purpose}/${Date.now()}-${safeFileName(b.fileName || "file")}`;
  }
  const storage = createAdminSupabase().storage.from(bucket);
  const { data, error } = await storage.createSignedUploadUrl(path);
  if (error || !data) throw new Error(error?.message || "Could not create upload URL");

  const publicUrl = bucket === "voice-notes" ? null : storage.getPublicUrl(path).data.publicUrl;
  return NextResponse.json({ bucket, path: data.path, token: data.token, publicUrl });
});
