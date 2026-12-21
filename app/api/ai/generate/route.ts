import { NextResponse } from "next/server";
import { generateCaptions, generateNewsletter } from "@/lib/ai";
import { HttpError, readJson, requireAdmin, requireClientAccess, route } from "@/lib/guards";
import { getClientContent, getVoiceNote } from "@/lib/repo";

export const maxDuration = 60;

/**
 * POST /api/ai/generate (admin)
 *  { type: "captions", clientId, voiceNoteId | transcription } → 3 captions
 *  { type: "newsletter", clientId }                           → subject + HTML from this month's voice notes
 */
export const POST = route(async (req: Request) => {
  const user = await requireAdmin();
  const b = await readJson<{ type?: string; clientId?: string; voiceNoteId?: string; transcription?: string }>(req);
  const client = await requireClientAccess(user, b.clientId);

  if (b.type === "newsletter") {
    const { voiceNotes } = await getClientContent(client.id);
    const texts = voiceNotes.slice(0, 8).map((n) => n.transcription).filter((t): t is string => Boolean(t));
    return NextResponse.json(await generateNewsletter(client, texts));
  }

  let text = String(b.transcription || "").trim();
  if (!text && b.voiceNoteId) {
    const note = await getVoiceNote(b.voiceNoteId);
    if (!note || note.client_id !== client.id) throw new HttpError(404, "Voice note not found.");
    text = note.transcription || "";
  }
  if (text.length < 20) throw new HttpError(400, "Add a transcription (at least a sentence) first.");

  return NextResponse.json(await generateCaptions(text, client));
});
