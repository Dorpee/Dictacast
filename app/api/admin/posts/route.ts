import { NextResponse } from "next/server";
import { readJson, requireAdmin, requireClientAccess, route } from "@/lib/guards";
import { createPost } from "@/lib/repo";
import type { Post } from "@/lib/types";
import { toDay } from "@/lib/utils";
import { cleanPost } from "@/lib/validate";

/** POST /api/admin/posts (admin) — create a post for a clinic (also used to save AI captions as drafts). */
export const POST = route(async (req: Request) => {
  const user = await requireAdmin();
  const body = await readJson(req);
  const client = await requireClientAccess(user, String(body.clientId || ""));
  const data = cleanPost(body) as Partial<Post>;
  const post = await createPost({
    client_id: client.id,
    title: data.title || "New post",
    caption: data.caption || "",
    hashtags: data.hashtags || [],
    image_url: data.image_url ?? null,
    status: data.status || "draft",
    scheduled_date: data.scheduled_date || toDay(new Date()),
    best_time: data.best_time ?? "12:00 PM",
    category: data.category ?? null,
    engagement_score: data.engagement_score ?? null,
  });
  return NextResponse.json({ post });
});
