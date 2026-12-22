import { NextResponse } from "next/server";
import { HttpError, requireAdmin, route } from "@/lib/guards";
import { getRender, MAX_REELS_PER_MONTH, rawClipUrl, reelsThisMonth, startReel, storeReel } from "@/lib/reels";
import { getClient, getVideo, updateVideo } from "@/lib/repo";

export const maxDuration = 60; // copying a finished reel into storage takes a few seconds

type Ctx = { params: Promise<{ id: string }> };

async function load(ctx: Ctx) {
  await requireAdmin();
  const { id } = await ctx.params;
  const video = await getVideo(id);
  if (!video) throw new HttpError(404, "Video not found.");
  const client = await getClient(video.client_id);
  if (!client) throw new HttpError(404, "Clinic not found.");
  return { video, client };
}

/** POST /api/admin/videos/:id/reel (admin) — turn the video's raw clip into a branded, captioned Reel. */
export const POST = route(async (_req: Request, ctx: Ctx) => {
  const { video, client } = await load(ctx);
  if (!video.video_url) throw new HttpError(400, "Upload the raw clip first.");
  const { render, used } = await startReel(client, video.id, rawClipUrl(video.video_url), video.title);
  return NextResponse.json({ renderId: render.id, status: render.status, used, limit: MAX_REELS_PER_MONTH });
});

/**
 * GET /api/admin/videos/:id/reel?renderId=… (admin) — render progress. When the render
 * succeeds, the reel is saved to storage and the video becomes "ready" for the dentist.
 * Without renderId it only reports this month's usage.
 */
export const GET = route(async (req: Request, ctx: Ctx) => {
  const { video, client } = await load(ctx);
  const renderId = new URL(req.url).searchParams.get("renderId");
  if (!renderId) return NextResponse.json({ used: await reelsThisMonth(client.id), limit: MAX_REELS_PER_MONTH });

  const render = await getRender(renderId);
  if (render.metadata && render.metadata !== video.id) throw new HttpError(400, "This render belongs to another video.");
  if (render.status === "failed") return NextResponse.json({ status: "failed", error: render.error_message || "The render failed." });
  if (render.status !== "succeeded") return NextResponse.json({ status: render.status });

  const { videoUrl, thumbnailUrl } = await storeReel(client.id, rawClipUrl(video.video_url || ""), render);
  const updated = await updateVideo(video.id, {
    video_url: videoUrl,
    thumbnail_url: thumbnailUrl ?? video.thumbnail_url,
    duration_seconds: render.duration ? Math.round(render.duration) : video.duration_seconds,
    status: "ready",
  });
  return NextResponse.json({ status: "succeeded", video: updated });
});
