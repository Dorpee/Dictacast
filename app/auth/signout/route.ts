import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabase } from "@/lib/supabase/server";

/** POST /auth/signout */
export async function POST(req: NextRequest) {
  if (isSupabaseConfigured) await (await createServerSupabase()).auth.signOut();
  return NextResponse.redirect(new URL("/", req.url), { status: 303 });
}
