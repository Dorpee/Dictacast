import { NextResponse } from "next/server";
import { HttpError, readJson, requireClientAccess, requireUser, route } from "@/lib/guards";
import { getPost, updatePost } from "@/lib/repo";

/**
 * PATCH /api/posts/:id — the dentist marks a ready post as posted
 * (or back to ready). Content edits are admin-only (see /api/admin/posts).
 */
export const PATCH = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const post = await getPost(id);
  if (!post) throw new HttpError(404, "Post not found.");
  await requireClientAccess(user, post.client_id);

  const { status } = await readJson<{ status?: string }>(req);
  if (status !== "posted" && status !== "ready") throw new HttpError(400, "Status must be ready or posted.");
  if (post.status === "draft") throw new HttpError(400, "Esta publicación todavía se está preparando.");

  return NextResponse.json({ post: await updatePost(post.id, { status }) });
});
