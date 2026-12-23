import "server-only";
import { env, isDemoMode } from "./env";
import { createServerSupabase } from "./supabase/server";
import type { AppUser } from "./types";

/** The user every visitor "is" in demo mode. Owns the demo clinic and can open /admin. */
export const DEMO_USER: AppUser = { id: "demo-user", email: "demo@example.com", hasPassword: true };

/** The signed-in user, or null. */
export async function getCurrentUser(): Promise<AppUser | null> {
  if (isDemoMode) return DEMO_USER;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { id: user.id, email: (user.email || "").toLowerCase(), hasPassword: Boolean(user.user_metadata?.has_password) } : null;
}

/** Admins are listed in ADMIN_EMAILS. In demo mode the visitor is admin so the panel can be explored. */
export function isAdmin(user: AppUser | null): boolean {
  if (!user) return false;
  if (isDemoMode) return true;
  return env.adminEmails.includes(user.email.toLowerCase());
}
