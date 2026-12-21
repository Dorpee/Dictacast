import { NextResponse } from "next/server";
import { HttpError, readJson, requireAdmin, requireClientAccess, route } from "@/lib/guards";
import { createNewsletter, getNewsletter, updateNewsletter } from "@/lib/repo";
import type { NewsletterStatus } from "@/lib/types";
import { monthStart } from "@/lib/utils";

/**
 * PUT /api/admin/newsletters (admin) — create or update the clinic's newsletter.
 * Body: { clientId, id?, subject, content, status }
 */
export const PUT = route(async (req: Request) => {
  const user = await requireAdmin();
  const b = await readJson<{ clientId?: string; id?: string; subject?: string; content?: string; status?: NewsletterStatus }>(req);
  const client = await requireClientAccess(user, b.clientId);

  const status: NewsletterStatus = ["draft", "ready", "sent"].includes(String(b.status)) ? (b.status as NewsletterStatus) : "draft";
  const data = { subject: String(b.subject || "").slice(0, 200), content: String(b.content || "").slice(0, 200_000), status };
  if (!data.subject) throw new HttpError(400, "Subject is required.");

  if (b.id) {
    const existing = await getNewsletter(b.id);
    if (!existing || existing.client_id !== client.id) throw new HttpError(404, "Newsletter not found.");
    return NextResponse.json({ newsletter: await updateNewsletter(b.id, data) });
  }
  return NextResponse.json({ newsletter: await createNewsletter({ ...data, client_id: client.id, month: monthStart() }) });
});
