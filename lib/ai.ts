import "server-only";
/**
 * AI helpers (OpenAI).
 * Without OPENAI_API_KEY the functions fall back to a deterministic simulation,
 * so the admin flow can be demonstrated without an account.
 */
import OpenAI, { toFile } from "openai";
import { env } from "./env";
import { renderNewsletterHtml } from "./newsletter";
import type { Client, GeneratedCaption } from "./types";
import { parseHashtags } from "./utils";

const openai = () => (env.openaiKey ? new OpenAI({ apiKey: env.openaiKey }) : null);

/**
 * Models are tried in order until one works, so a model being retired by
 * OpenAI never breaks the app. OPENAI_MODEL / OPENAI_TRANSCRIBE_MODEL, when set,
 * are tried first. The first model that answers is remembered.
 */
const TEXT_MODELS = ["gpt-6-luna", "gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini"];
const TRANSCRIBE_MODELS = ["gpt-transcribe", "gpt-4o-mini-transcribe", "gpt-4o-transcribe", "whisper-1"];
const working: { text?: string; transcribe?: string } = {};

/** True when the error means "this model can't be used here" (retired, unknown, no access). */
function isModelUnavailable(e: unknown): boolean {
  const err = e as { status?: number; code?: string; message?: string };
  if (err?.code === "model_not_found") return true;
  if (err?.status === 404) return true;
  return (err?.status === 400 || err?.status === 403) && /model/i.test(err?.message || "");
}

async function withModel<T>(kind: "text" | "transcribe", run: (model: string) => Promise<T>): Promise<T> {
  const preferred = kind === "text" ? env.openaiModel : env.openaiTranscribeModel;
  const list = [working[kind], preferred, ...(kind === "text" ? TEXT_MODELS : TRANSCRIBE_MODELS)].filter(
    (m, i, all): m is string => Boolean(m) && all.indexOf(m) === i,
  );
  let lastError: unknown;
  for (const model of list) {
    try {
      const result = await run(model);
      working[kind] = model;
      return result;
    } catch (e) {
      if (!isModelUnavailable(e)) throw e;
      lastError = e;
    }
  }
  throw lastError ?? new Error("No OpenAI model available.");
}

const BRAND_RULES = `You write Instagram content for luxury dental and aesthetic clinics in the USA.
Tone: warm, confident, premium, never pushy. Short sentences. American English.
Never invent patient stories, reviews, results, prices or medical claims that are not in the source.
Never promise outcomes. End every caption with a clear call to action to book a consultation.`;

/** 3 Instagram captions from a voice-note transcription. */
export async function generateCaptions(transcription: string, client: Client): Promise<{ captions: GeneratedCaption[]; source: "openai" | "simulated" }> {
  const ai = openai();
  if (!ai) return { captions: simulateCaptions(transcription, client), source: "simulated" };

  const res = await withModel("text", (model) => ai.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: BRAND_RULES },
      {
        role: "user",
        content: `Clinic: ${client.clinic_name} (${client.city || "USA"}). Services: ${client.services.join(", ") || "cosmetic dentistry"}.
The dentist recorded this voice note:
"""${transcription.slice(0, 6000)}"""

Write 3 different Instagram posts based only on the voice note: one educational, one behind-the-scenes, one with a direct booking call to action.
Return JSON: {"captions":[{"title":"short title for the image, max 6 words","caption":"caption, 60-120 words, line breaks allowed","hashtags":["8 relevant hashtags without spaces"]}]}`,
      },
    ],
  }));

  const parsed = JSON.parse(res.choices[0]?.message?.content || "{}") as { captions?: GeneratedCaption[] };
  const captions = (parsed.captions || []).slice(0, 3).map((c) => ({
    title: String(c.title || "").slice(0, 80),
    caption: String(c.caption || ""),
    hashtags: parseHashtags(Array.isArray(c.hashtags) ? c.hashtags.map(String) : []),
  }));
  if (!captions.length) throw new Error("The AI returned no captions.");
  return { captions, source: "openai" };
}

/** Monthly newsletter from the month's voice notes. Returns subject + e-mail HTML. */
export async function generateNewsletter(client: Client, transcriptions: string[]) {
  const ai = openai();
  let draft: { subject: string; greeting: string; sections: { heading: string; body: string }[]; ctaText: string };

  if (!ai) {
    draft = {
      subject: `News from ${client.clinic_name}`,
      greeting: `Hello from all of us at ${client.clinic_name}. Here is what's new this month.`,
      sections: [
        { heading: "From the doctor", body: firstSentence(transcriptions[0]) || "We have been busy designing beautiful, natural-looking smiles." },
        { heading: "One easy tip", body: "Drink a glass of water with every coffee or glass of wine to help keep your smile bright." },
        { heading: "Book your next visit", body: "Appointments fill quickly. Reserve your preferred time today." },
      ],
      ctaText: "Book my visit",
    };
  } else {
    const res = await withModel("text", (model) => ai.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: BRAND_RULES + " Now you write a short monthly e-mail newsletter for the clinic's existing patients, to bring them back." },
        {
          role: "user",
          content: `Clinic: ${client.clinic_name}. Notes from the dentist this month:
"""${transcriptions.join("\n---\n").slice(0, 8000) || "No notes this month. Write a seasonal check-in."}"""
Return JSON: {"subject":"max 8 words","greeting":"1-2 sentences","sections":[{"heading":"max 5 words","body":"40-70 words"}],"ctaText":"max 4 words"}. Use exactly 3 sections: one news or offer from the notes, one tip, one reason to book.`,
        },
      ],
    }));
    draft = JSON.parse(res.choices[0]?.message?.content || "{}");
  }

  const html = renderNewsletterHtml({
    clinicName: client.clinic_name,
    brandColor: client.brand_color,
    accentColor: client.accent_color,
    subject: draft.subject,
    greeting: draft.greeting,
    sections: (draft.sections || []).slice(0, 4),
    ctaText: draft.ctaText || "Book my visit",
    ctaUrl: "https://example.com/book",
  });
  return { subject: draft.subject, html, source: ai ? ("openai" as const) : ("simulated" as const) };
}

/** Transcribe an audio file. Returns null when OpenAI is not configured. */
export async function transcribeAudio(audio: Blob, fileName: string): Promise<string | null> {
  const ai = openai();
  if (!ai) return null;
  const file = await toFile(audio, fileName);
  const res = await withModel("transcribe", (model) => ai.audio.transcriptions.create({ file, model }));
  return res.text?.trim() || null;
}

// ─── Simulation (no API key) ─────────────────────────────────────────────────

function firstSentence(text?: string) {
  if (!text) return "";
  const s = text.split(/(?<=[.!?])\s+/)[0] || text;
  return s.length > 220 ? s.slice(0, 217) + "…" : s;
}

const TOPICS: Array<[RegExp, string, string[]]> = [
  [/veneer/i, "Natural-Looking Veneers", ["veneers", "porcelainveneers", "smiledesign"]],
  [/whiten/i, "Safe, Brighter Smiles", ["teethwhitening", "whitesmile", "brightsmile"]],
  [/invisalign|aligner/i, "Clear Aligners, Simplified", ["invisalign", "clearaligners", "straightteeth"]],
  [/implant/i, "Implants That Feel Like You", ["dentalimplants", "implantdentistry", "confidentsmile"]],
  [/botox|filler/i, "Subtle, Refreshed, You", ["botox", "aesthetics", "facialharmony"]],
  [/scanner|3d|technology/i, "Precision Meets Comfort", ["digitaldentistry", "3dscanner", "dentaltech"]],
];

function simulateCaptions(transcription: string, client: Client): GeneratedCaption[] {
  const topic = TOPICS.find(([re]) => re.test(transcription)) ?? [/./, "Your Best Smile", ["smilemakeover", "cosmeticdentistry", "newsmile"]];
  const [, title, tags] = topic;
  const quote = firstSentence(transcription);
  const base = [...tags, "luxurydentistry", client.city ? client.city.split(",")[0].replace(/\s+/g, "").toLowerCase() + "dentist" : "cosmeticdentist"];
  return [
    {
      title,
      caption: `${quote}\n\nAt ${client.clinic_name}, every treatment starts with a conversation about what you want your smile to say. We plan it digitally, so you see the direction before we begin.\n\nBook your consultation. Link in bio.`,
      hashtags: parseHashtags([...base, "dentaleducation"]),
    },
    {
      title: "Behind the Scenes",
      caption: `A peek behind the scenes at ${client.clinic_name} this week. ${quote}\n\nThe details you don't see are the reason the results look effortless.\n\nSave this post and send it to a friend who has been thinking about it.`,
      hashtags: parseHashtags([...base, "behindthescenes"]),
    },
    {
      title: "Your Consultation Awaits",
      caption: `Thinking about it for a while? This is your sign. Our team in ${client.city || "the studio"} will walk you through every option, step by step, with no pressure.\n\nDM us "SMILE" or tap the link in bio to reserve your consultation.`,
      hashtags: parseHashtags([...base, "bookyourconsultation"]),
    },
  ];
}

export interface TimedWord {
  word: string;
  start: number;
  end: number;
}

/**
 * Word-level timings for Reel captions. whisper-1 returns real timestamps; if it is not
 * available, the plain transcript is spread over the clip by word length (close enough
 * for short talking-head clips). Returns null without an OpenAI key.
 */
export async function transcribeWords(audio: Blob, durationSeconds: number): Promise<{ words: TimedWord[]; timed: boolean } | null> {
  const ai = openai();
  if (!ai) return null;
  try {
    const res = (await ai.audio.transcriptions.create({
      file: await toFile(audio, "clip.wav"),
      model: "whisper-1",
      response_format: "verbose_json",
      timestamp_granularities: ["word"],
    })) as unknown as { words?: { word: string; start: number; end: number }[] };
    const words = (res.words ?? []).map((w) => ({ word: w.word.trim(), start: w.start, end: w.end })).filter((w) => w.word);
    if (words.length) return { words, timed: true };
  } catch (e) {
    if (!isModelUnavailable(e)) throw e;
  }
  const text = await transcribeAudio(audio, "clip.wav");
  if (!text) return { words: [], timed: false };
  const tokens = text.split(/\s+/).filter(Boolean);
  const total = tokens.reduce((n, t) => n + t.length + 1, 0);
  const span = Math.max(1, durationSeconds - 0.6);
  let t = 0.3;
  const words = tokens.map((word) => {
    const len = ((word.length + 1) / total) * span;
    const w = { word, start: t, end: t + len };
    t += len;
    return w;
  });
  return { words, timed: false };
}
