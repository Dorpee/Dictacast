import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
import { HttpError, readJson, requireClientAccess, requireUser, route } from "@/lib/guards";
import { createVideo } from "@/lib/repo";
import { createAdminSupabase } from "@/lib/supabase/server";

/**
 * POST /api/videos — the dentist sends a raw clip (already uploaded via /api/uploads,
 * purpose "clip"). It becomes a draft video the team turns into a Reel.
 */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  const b = await readJson<{ clientId?: string; url?: string | null; fileName?: string }>(req);
  const client = await requireClientAccess(user, b.clientId);

  const url = b.url ? String(b.url) : null;
  if (url && !isDemoMode) {
    // Only files inside this clinic's own video folder (signed by /api/uploads).
    const folder = createAdminSupabase().storage.from("content").getPublicUrl(`${client.id}/video/`).data.publicUrl;
    if (!url.startsWith(folder)) throw new HttpError(400, "Invalid file.");
  }
  const name = String(b.fileName || "clip").replace(/\.[a-z0-9]+$/i, "").slice(0, 80);
  const video = await createVideo({
    client_id: client.id,
    title: `Clip: ${name}`,
    script: "",
    video_url: url,
    thumbnail_url: null,
    duration_seconds: null,
    status: "draft",
  });
  return NextResponse.json({ video });
});
