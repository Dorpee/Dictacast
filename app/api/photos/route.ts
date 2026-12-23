import { NextResponse } from "next/server";
import { HttpError, readJson, requireClientAccess, requireUser, route } from "@/lib/guards";
import { deletePhoto } from "@/lib/photos";

/** DELETE /api/photos — removes one photo from the clinic's library (its dentist or an admin). */
export const DELETE = route(async (req: Request) => {
  const user = await requireUser();
  const b = await readJson<{ clientId?: string; path?: string }>(req);
  const client = await requireClientAccess(user, b.clientId);
  if (!b.path) throw new HttpError(400, "Falta la foto.");
  await deletePhoto(client.id, String(b.path));
  return NextResponse.json({ ok: true });
});
