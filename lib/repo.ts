import "server-only";
/**
 * Data access layer.
 *
 * Every read/write in the app goes through these functions. Two backends:
 *  - Supabase (production): Postgres tables + Storage, via the service-role client.
 *    Callers MUST authorize first (see lib/guards.ts).
 *  - In-memory demo store (DEMO MODE): preloaded with Clínica Sonrisa Mar (demo).
 *    Data resets when the server restarts.
 */
import { DEMO_USER } from "./auth";
import { buildSampleContent, DEMO_CLINIC } from "./demo-data";
import { isDemoMode, PLAN } from "./env";
import { DEFAULT_ACCENT, DEFAULT_BRAND, withClinicColors } from "./placeholder";
import { createAdminSupabase } from "./supabase/server";
import type { Client, ClientContent, Lead, Newsletter, Post, Video, VoiceNote } from "./types";

// ─── Demo store ──────────────────────────────────────────────────────────────

interface DemoDb {
  clients: Client[];
  posts: Post[];
  videos: Video[];
  newsletters: Newsletter[];
  voice_notes: VoiceNote[];
  leads: Lead[];
}

function createDemoDb(): DemoDb {
  const client: Client = {
    id: crypto.randomUUID(),
    user_id: DEMO_USER.id,
    email: DEMO_USER.email,
    logo_url: null,
    instagram_connected: true,
    plan: PLAN.id,
    status: "active",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    created_at: new Date().toISOString(),
    ...DEMO_CLINIC,
  };
  const c = buildSampleContent(client);
  return { clients: [client], posts: c.posts, videos: c.videos, newsletters: [c.newsletter], voice_notes: c.voiceNotes, leads: [] };
}

// Survive hot reloads in `next dev`.
const g = globalThis as unknown as { __dictacastDemoDb?: DemoDb };
const demo = () => (g.__dictacastDemoDb ??= createDemoDb());

const db = () => createAdminSupabase();

/** Throw on Supabase errors with a readable message. */
function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

const byDate = (a: Post, b: Post) => a.scheduled_date.localeCompare(b.scheduled_date);

// ─── Clients ────────────────────────────────────────────────────────────────

export async function getClient(id: string): Promise<Client | null> {
  if (isDemoMode) return demo().clients.find((c) => c.id === id) ?? null;
  return check(await db().from("clients").select("*").eq("id", id).maybeSingle()) as Client | null;
}

/**
 * The clinic that belongs to a signed-in user.
 * If the team created the clinic in /admin before the dentist signed up, it is
 * matched by e-mail and linked to the user on first login.
 */
export async function getClientForUser(user: { id: string; email: string }): Promise<Client | null> {
  if (isDemoMode) return demo().clients.find((c) => c.user_id === user.id) ?? null;
  const own = check(await db().from("clients").select("*").eq("user_id", user.id).maybeSingle()) as Client | null;
  if (own) return own;
  const invited = check(
    await db().from("clients").select("*").is("user_id", null).ilike("email", user.email).maybeSingle(),
  ) as Client | null;
  if (!invited) return null;
  return updateClient(invited.id, { user_id: user.id });
}

export async function listClients(): Promise<Client[]> {
  if (isDemoMode) return [...demo().clients].sort((a, b) => a.clinic_name.localeCompare(b.clinic_name));
  return check(await db().from("clients").select("*").order("clinic_name")) as Client[];
}

export type NewClient = Partial<Client> & Pick<Client, "email" | "clinic_name">;

export async function createClient(input: NewClient): Promise<Client> {
  const row: Client = {
    id: crypto.randomUUID(),
    user_id: null,
    name: "",
    instagram_handle: null,
    city: null,
    brand_color: DEFAULT_BRAND,
    accent_color: DEFAULT_ACCENT,
    logo_url: null,
    services: [],
    instagram_connected: false,
    plan: PLAN.id,
    status: "onboarding",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    created_at: new Date().toISOString(),
    ...input,
    email: input.email.toLowerCase(),
  };
  if (isDemoMode) {
    demo().clients.push(row);
    return row;
  }
  return check(await db().from("clients").insert(row as never).select("*").single()) as Client;
}

/** Copy of an object without the given keys (used to keep ids and owners immutable on update). */
function omit<T extends object>(obj: T, keys: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
}

export async function updateClient(id: string, patch: Partial<Client>): Promise<Client> {
  const rest = omit(patch, ["id"]);
  if (isDemoMode) {
    const c = demo().clients.find((x) => x.id === id);
    if (!c) throw new Error("Client not found");
    Object.assign(c, rest);
    return c;
  }
  return check(await db().from("clients").update(rest as never).eq("id", id).select("*").single()) as Client;
}

export async function findClientByStripe(opts: { customerId?: string | null; subscriptionId?: string | null }) {
  if (isDemoMode) return null;
  const q = db().from("clients").select("*");
  const res = opts.subscriptionId ? await q.eq("stripe_subscription_id", opts.subscriptionId).maybeSingle() : await q.eq("stripe_customer_id", opts.customerId ?? "").maybeSingle();
  return check(res) as Client | null;
}

// ─── Content ────────────────────────────────────────────────────────────────

/** Everything the dashboard shows for one clinic. Voice notes get short-lived playback URLs. */
export async function getClientContent(clientId: string): Promise<ClientContent> {
  if (isDemoMode) {
    const d = demo();
    return {
      posts: d.posts.filter((p) => p.client_id === clientId).sort(byDate),
      videos: d.videos.filter((v) => v.client_id === clientId),
      newsletter: d.newsletters.filter((n) => n.client_id === clientId).sort((a, b) => b.month.localeCompare(a.month))[0] ?? null,
      voiceNotes: d.voice_notes.filter((v) => v.client_id === clientId).sort((a, b) => b.created_at.localeCompare(a.created_at)),
    };
  }
  const s = db();
  const [posts, videos, newsletters, notes, colors] = await Promise.all([
    s.from("posts").select("*").eq("client_id", clientId).order("scheduled_date"),
    s.from("videos").select("*").eq("client_id", clientId).order("created_at"),
    s.from("newsletters").select("*").eq("client_id", clientId).order("month", { ascending: false }).limit(1),
    s.from("voice_notes").select("*").eq("client_id", clientId).order("created_at", { ascending: false }),
    s.from("clients").select("brand_color, accent_color").eq("id", clientId).maybeSingle(),
  ]);
  const clinic = colors.data as { brand_color?: string; accent_color?: string } | null;
  const brand = clinic?.brand_color || DEFAULT_BRAND;
  const accent = clinic?.accent_color || DEFAULT_ACCENT;
  const voiceNotes = check(notes) as VoiceNote[];
  await Promise.all(
    voiceNotes.map(async (n) => {
      if (!n.audio_url) return;
      const { data } = await s.storage.from("voice-notes").createSignedUrl(n.audio_url, 60 * 60);
      n.playback_url = data?.signedUrl ?? null;
    }),
  );
  return {
    posts: (check(posts) as Post[]).map((p) => ({ ...p, image_url: withClinicColors(p.image_url, brand, accent) })),
    videos: (check(videos) as Video[]).map((v) => ({ ...v, thumbnail_url: withClinicColors(v.thumbnail_url, brand, accent) })),
    newsletter: ((check(newsletters) as Newsletter[])[0] ?? null) as Newsletter | null,
    voiceNotes,
  };
}

/** Load a month of branded sample content for a new clinic (used by onboarding). */
export async function insertSampleContent(client: Client) {
  const c = buildSampleContent(client);
  if (isDemoMode) {
    const d = demo();
    d.posts.push(...c.posts);
    d.videos.push(...c.videos);
    d.newsletters.push(c.newsletter);
    return;
  }
  const s = db();
  check(await s.from("posts").insert(c.posts as never));
  check(await s.from("videos").insert(c.videos as never));
  check(await s.from("newsletters").insert(c.newsletter as never));
}

type Table = "posts" | "videos" | "newsletters" | "voice_notes";
type Row = { posts: Post; videos: Video; newsletters: Newsletter; voice_notes: VoiceNote };

async function getRow<T extends Table>(table: T, id: string): Promise<Row[T] | null> {
  if (isDemoMode) return ((demo()[table] as Row[T][]).find((r) => r.id === id) ?? null) as Row[T] | null;
  return check(await db().from(table as "posts").select("*").eq("id", id).maybeSingle()) as Row[T] | null;
}

async function insertRow<T extends Table>(table: T, row: Row[T]): Promise<Row[T]> {
  if (isDemoMode) {
    (demo()[table] as Row[T][]).push(row);
    return row;
  }
  return check(await db().from(table).insert(row as never).select("*").single()) as Row[T];
}

async function updateRow<T extends Table>(table: T, id: string, patch: Partial<Row[T]>): Promise<Row[T]> {
  const rest = omit(patch, ["id", "client_id"]);
  if (isDemoMode) {
    const r = (demo()[table] as Row[T][]).find((x) => x.id === id);
    if (!r) throw new Error("Not found");
    Object.assign(r, rest);
    return r;
  }
  return check(await db().from(table as "posts").update(rest as never).eq("id", id).select("*").single()) as Row[T];
}

async function deleteRow(table: Table, id: string) {
  if (isDemoMode) {
    const list = demo()[table] as Array<{ id: string }>;
    const i = list.findIndex((r) => r.id === id);
    if (i >= 0) list.splice(i, 1);
    return;
  }
  check(await db().from(table).delete().eq("id", id));
}

const now = () => new Date().toISOString();

export const getPost = (id: string) => getRow("posts", id);
export const createPost = (p: Omit<Post, "id" | "created_at">) => insertRow("posts", { ...p, id: crypto.randomUUID(), created_at: now() });
export const updatePost = (id: string, patch: Partial<Post>) => updateRow("posts", id, patch);
export const deletePost = (id: string) => deleteRow("posts", id);

export const getVideo = (id: string) => getRow("videos", id);
export const createVideo = (v: Omit<Video, "id" | "created_at">) => insertRow("videos", { ...v, id: crypto.randomUUID(), created_at: now() });
export const updateVideo = (id: string, patch: Partial<Video>) => updateRow("videos", id, patch);
export const deleteVideo = (id: string) => deleteRow("videos", id);

export const getNewsletter = (id: string) => getRow("newsletters", id);
export const createNewsletter = (n: Omit<Newsletter, "id" | "created_at">) => insertRow("newsletters", { ...n, id: crypto.randomUUID(), created_at: now() });
export const updateNewsletter = (id: string, patch: Partial<Newsletter>) => updateRow("newsletters", id, patch);

export const getVoiceNote = (id: string) => getRow("voice_notes", id);
export const createVoiceNote = (v: Omit<VoiceNote, "id" | "created_at">) => insertRow("voice_notes", { ...v, id: crypto.randomUUID(), created_at: now() });
export const updateVoiceNote = (id: string, patch: Partial<VoiceNote>) => updateRow("voice_notes", id, patch);

/** Download a voice note's audio (server-side) for transcription. */
export async function downloadVoiceNote(path: string): Promise<Blob | null> {
  if (isDemoMode) return null;
  const { data } = await db().storage.from("voice-notes").download(path);
  return data ?? null;
}

// ─── Leads (free sample post requests) ───────────────────────────────────────

export async function createLead(l: Omit<Lead, "id" | "created_at">): Promise<Lead> {
  const row: Lead = { ...l, id: crypto.randomUUID(), created_at: now() };
  if (isDemoMode) {
    demo().leads.unshift(row);
    return row;
  }
  return check(await db().from("leads").insert(row as never).select("*").single()) as Lead;
}

export async function listLeads(): Promise<Lead[]> {
  if (isDemoMode) return demo().leads;
  return check(await db().from("leads").select("*").order("created_at", { ascending: false }).limit(50)) as Lead[];
}
