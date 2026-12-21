import { NextResponse } from "next/server";
import { HttpError, readJson, route } from "@/lib/guards";
import { createLead } from "@/lib/repo";
import { normalizeHandle } from "@/lib/utils";

/** POST /api/leads — "Book a Free Sample Post" form on the landing page. Public. */
export const POST = route(async (req: Request) => {
  const b = await readJson<Record<string, string>>(req);
  const email = String(b.email || "").trim().toLowerCase();
  const name = String(b.name || "").trim().slice(0, 120);
  const clinic = String(b.clinic_name || "").trim().slice(0, 160);
  if (!name || !clinic || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, "Please add your name, clinic and a valid e-mail.");
  }
  // Honeypot field: real visitors never fill it.
  if (b.website) return NextResponse.json({ ok: true });

  await createLead({
    name,
    email,
    clinic_name: clinic,
    instagram_handle: normalizeHandle(b.instagram_handle),
    city: String(b.city || "").trim().slice(0, 120) || null,
  });
  return NextResponse.json({ ok: true });
});
