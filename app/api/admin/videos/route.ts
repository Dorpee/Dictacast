import { NextResponse } from "next/server";
import { readJson, requireAdmin, requireClientAccess, route } from "@/lib/guards";
import { createVideo } from "@/lib/repo";
import type { Video } from "@/lib/types";
import { cleanVideo } from "@/lib/validate";

/** POST /api/admin/videos (admin) — add a short video to a clinic. */
export const POST = route(async (req: Request) => {
  const user = await requireAdmin();
  const body = await readJson(req);
  const client = await requireClientAccess(user, String(body.clientId || ""));
  const d = cleanVideo(body) as Partial<Video>;
  const video = await createVideo({
    client_id: client.id,
    title: d.title || "New video",
    script: d.script || "",
    video_url: d.video_url ?? null,
    thumbnail_url: d.thumbnail_url ?? null,
    duration_seconds: d.duration_seconds ?? null,
    status: d.status || "draft",
  });
  return NextResponse.json({ video });
});
