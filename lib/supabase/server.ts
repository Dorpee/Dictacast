import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "../env";

/**
 * Supabase client bound to the signed-in user's cookies.
 * Use it for auth (who is this user?). Data access goes through lib/repo.ts.
 */
export function createServerSupabase() {
  const cookieStore = cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are read-only there. middleware.ts refreshes them.
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses Row Level Security, so it is used only on the server,
 * and only after lib/guards.ts has checked who the caller is and what they may touch.
 */
let admin: ReturnType<typeof createClient> | null = null;
export function createAdminSupabase() {
  if (!admin) {
    admin = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return admin;
}
