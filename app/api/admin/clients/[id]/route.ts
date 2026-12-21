import { NextResponse } from "next/server";
import { readJson, requireAdmin, requireClientAccess, route } from "@/lib/guards";
import { updateClient } from "@/lib/repo";
import { cleanClient } from "@/lib/validate";

/** PATCH /api/admin/clients/:id (admin) — clinic name, brand colors, logo, status… */
export const PATCH = route(async (req: Request, { params }: { params: { id: string } }) => {
  const user = await requireAdmin();
  const client = await requireClientAccess(user, params.id);
  return NextResponse.json({ client: await updateClient(client.id, cleanClient(await readJson(req))) });
});
