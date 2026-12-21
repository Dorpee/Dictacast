import { NextResponse } from "next/server";
import { transcribeAudio } from "@/lib/ai";
import { HttpError, readJson, requireClientAccess, requireUser, route } from "@/lib/guards";
import { createVoiceNote, downloadVoiceNote, updateVoiceNote } from "@/lib/repo";

export const maxDuration = 60; // transcription of a 3-minute note can take a few seconds

/**
 * POST /api/voice-notes — registers an uploaded voice note and, when OpenAI
 * is configured, transcribes it. Otherwise the transcription stays a placeholder.
 */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  const b = await readJson<{ clientId?: string; path?: string | null; fileName?: string }>(req);
  const client = await requireClientAccess(user, b.clientId);

  const path = b.path ? String(b.path) : null;
  // A path must sit inside this clinic's folder (it was signed by /api/uploads).
  if (path && !path.startsWith(`${client.id}/voice_note/`)) throw new HttpError(400, "Invalid file path.");

  const fileName = String(b.fileName || "voice-note").slice(0, 120);
  let note = await createVoiceNote({ client_id: client.id, audio_url: path, file_name: fileName, transcription: null });

  if (path) {
    try {
      const audio = await downloadVoiceNote(path);
      const text = audio ? await transcribeAudio(audio, fileName) : null;
      if (text) note = await updateVoiceNote(note.id, { transcription: text });
    } catch (e) {
      // The upload is saved either way; the team can transcribe it later.
      console.error("Transcription failed", e);
    }
  }
  return NextResponse.json({ note });
});
