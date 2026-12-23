import { DEFAULT_ACCENT, DEFAULT_BRAND } from "@/lib/placeholder";
import { NextResponse } from "next/server";
import { HttpError, readJson, requireUser, route } from "@/lib/guards";
import { createClient, getClientForUser, getClientContent, insertSampleContent, updateClient } from "@/lib/repo";
import { isDemoMode } from "@/lib/env";
import { isHexColor, normalizeHandle } from "@/lib/utils";

interface Body {
  name?: string;
  clinic_name?: string;
  instagram_handle?: string;
  city?: string;
  brand_color?: string;
  accent_color?: string;
  logo_url?: string | null;
  services?: string[];
  instagram_connected?: boolean;
}

/**
 * POST /api/onboarding — saves the 4-step onboarding and loads a month of
 * sample content in the clinic's colors, so the dashboard is never empty.
 */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  const b = await readJson<Body>(req);

  const clinic_name = String(b.clinic_name || "").trim().slice(0, 160);
  if (!clinic_name) throw new HttpError(400, "El nombre de la clínica es obligatorio.");

  const profile = {
    name: String(b.name || "").trim().slice(0, 120),
    clinic_name,
    instagram_handle: normalizeHandle(b.instagram_handle),
    city: String(b.city || "").trim().slice(0, 120) || null,
    brand_color: isHexColor(b.brand_color) ? b.brand_color : DEFAULT_BRAND,
    accent_color: isHexColor(b.accent_color) ? b.accent_color : DEFAULT_ACCENT,
    logo_url: typeof b.logo_url === "string" && (b.logo_url.startsWith("https://") || b.logo_url.startsWith("data:image/")) ? b.logo_url : null,
    services: Array.isArray(b.services) ? b.services.map((s) => String(s).trim().slice(0, 60)).filter(Boolean).slice(0, 30) : [],
    instagram_connected: Boolean(b.instagram_connected),
  };

  const existing = await getClientForUser(user);
  const client = existing
    ? await updateClient(existing.id, profile)
    : await createClient({ ...profile, email: user.email, user_id: user.id, status: isDemoMode ? "active" : "pending_payment" });

  const content = await getClientContent(client.id);
  if (content.posts.length === 0) await insertSampleContent(client);

  return NextResponse.json({ ok: true, clientId: client.id });
});
