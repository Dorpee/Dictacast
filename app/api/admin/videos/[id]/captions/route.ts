import { NextResponse } from "next/server";
import { transcribeWords } from "@/lib/ai";
import { HttpError, requireAdmin, route } from "@/lib/guards";
import { getVideo } from "@/lib/repo";

export const maxDuration = 60;

/**
 * POST /api/admin/videos/:id/captions?duration=… (admin) — body: the clip's audio as a
 * small 16 kHz mono WAV (extracted in the browser). Returns word timings for captions.
 */
export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const { id } = await ctx.params;
  if (!(await getVideo(id))) throw new HttpError(404, "Video not found.");
  const audio = await req.blob();
  if (!audio.size) throw new HttpError(400, "No audio received.");
  if (audio.size > 4 * 1024 * 1024) throw new HttpError(413, "The clip is too long for captions (max about 2 minutes).");
  const duration = Number(new URL(req.url).searchParams.get("duration")) || 30;
  const result = await transcribeWords(new Blob([audio], { type: "audio/wav" }), duration);
  if (!result) throw new HttpError(400, "Captions need OpenAI: add OPENAI_API_KEY in Vercel.");
  return NextResponse.json(result);
});
