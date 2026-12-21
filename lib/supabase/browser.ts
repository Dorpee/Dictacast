"use client";
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_PUBLIC_ANON_KEY, SUPABASE_PUBLIC_URL } from "./public-config";

/** Browser Supabase client (anon key + the user's session). Used for login and direct-to-Storage uploads. */
export function createBrowserSupabase() {
  return createBrowserClient(SUPABASE_PUBLIC_URL, SUPABASE_PUBLIC_ANON_KEY);
}
