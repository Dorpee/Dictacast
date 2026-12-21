"use client";
import { createBrowserClient } from "@supabase/ssr";

/** True when the public Supabase keys are present (otherwise the app is in demo mode). */
export const supabaseEnabledInBrowser = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Browser Supabase client (anon key + the user's session). Used for login and direct-to-Storage uploads. */
export function createBrowserSupabase() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
