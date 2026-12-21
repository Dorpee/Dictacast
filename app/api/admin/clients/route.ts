import { NextResponse } from "next/server";
import { HttpError, readJson, requireAdmin, route } from "@/lib/guards";
import { createClient, insertSampleContent } from "@/lib/repo";
import { cleanClient } from "@/lib/validate";

/**
 * POST /api/admin/clients (admin) — add a clinic by e-mail.
 * When the dentist later signs in with that e-mail, the clinic is linked to them.
 */
export const POST = route(async (req: Request) => {
  await requireAdmin();
  const body = await readJson(req);
  const data = cleanClient(body);
  if (!data.email || !data.clinic_name) throw new HttpError(400, "E-mail and clinic name are required.");
  const client = await createClient({ ...data, email: data.email as string, clinic_name: data.clinic_name as string });
  if (body.withSample) await insertSampleContent(client);
  return NextResponse.json({ client });
});
