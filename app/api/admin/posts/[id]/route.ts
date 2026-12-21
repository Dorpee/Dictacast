import { NextResponse } from "next/server";
import { HttpError, readJson, requireAdmin, route } from "@/lib/guards";
import { deletePost, getPost, updatePost } from "@/lib/repo";
import { cleanPost } from "@/lib/validate";

type Ctx = { params: { id: string } };

/** PATCH /api/admin/posts/:id (admin) — edit caption, image, date, status… */
export const PATCH = route(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  if (!(await getPost(params.id))) throw new HttpError(404, "Post not found.");
  return NextResponse.json({ post: await updatePost(params.id, cleanPost(await readJson(req))) });
});

/** DELETE /api/admin/posts/:id (admin) */
export const DELETE = route(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  await deletePost(params.id);
  return NextResponse.json({ ok: true });
});
