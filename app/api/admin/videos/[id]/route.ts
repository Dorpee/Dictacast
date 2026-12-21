import { NextResponse } from "next/server";
import { HttpError, readJson, requireAdmin, route } from "@/lib/guards";
import { deleteVideo, getVideo, updateVideo } from "@/lib/repo";
import { cleanVideo } from "@/lib/validate";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/admin/videos/:id (admin) */
export const PATCH = route(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const params = await ctx.params;
  if (!(await getVideo(params.id))) throw new HttpError(404, "Video not found.");
  return NextResponse.json({ video: await updateVideo(params.id, cleanVideo(await readJson(req))) });
});

/** DELETE /api/admin/videos/:id (admin) */
export const DELETE = route(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const params = await ctx.params;
  await deleteVideo(params.id);
  return NextResponse.json({ ok: true });
});
