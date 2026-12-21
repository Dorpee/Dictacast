/**
 * Seeds Supabase with the demo clinic "Beverly Hills Smile Studio":
 * 12 posts, 4 videos, 1 newsletter and 2 voice notes for the current month.
 *
 *   npm run seed
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 * and supabase/schema.sql already run. Re-running replaces the demo clinic's content.
 * Sign in with DEMO_CLIENT_EMAIL to see it as the dentist.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { buildSampleContent, DEMO_CLINIC } from "../lib/demo-data";

config({ path: ".env.local" });
config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = (process.env.DEMO_CLIENT_EMAIL || "demo@example.com").toLowerCase();

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

function check<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) {
    console.error(`✗ ${what}: ${res.error.message}`);
    process.exit(1);
  }
  return res.data;
}

async function main() {
  // Find or create the demo clinic (keyed by e-mail).
  const existing = check(await db.from("clients").select("*").ilike("email", email).maybeSingle(), "find clinic");
  const client =
    existing ??
    check(
      await db
        .from("clients")
        .insert({ ...DEMO_CLINIC, email, status: "active", instagram_connected: true })
        .select("*")
        .single(),
      "create clinic",
    );

  // Replace its content with a fresh month.
  for (const table of ["posts", "videos", "newsletters", "voice_notes"]) {
    check(await db.from(table).delete().eq("client_id", client.id), `clear ${table}`);
  }

  const c = buildSampleContent({ ...client, ...DEMO_CLINIC });
  check(await db.from("posts").insert(c.posts), "insert posts");
  check(await db.from("videos").insert(c.videos), "insert videos");
  check(await db.from("newsletters").insert(c.newsletter), "insert newsletter");
  check(await db.from("voice_notes").insert(c.voiceNotes), "insert voice notes");

  console.log(`✓ Seeded "${DEMO_CLINIC.clinic_name}" (${email}): ${c.posts.length} posts, ${c.videos.length} videos, 1 newsletter, ${c.voiceNotes.length} voice notes.`);
}

main();
