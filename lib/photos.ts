/**
 * Clinic photo library: real photos the dentist uploads (space, team, equipment, and
 * patient cases only with written consent). The team designs posts from them, so the
 * artwork never shows invented results. Files live in content/{client}/photo/.
 */
import { isDemoMode } from "./env";
import { createAdminSupabase } from "./supabase/server";

export interface ClinicPhoto {
  path: string;
  url: string;
  created_at: string | null;
}

const BUCKET = "content";

export async function listPhotos(clientId: string): Promise<ClinicPhoto[]> {
  if (isDemoMode) return [];
  const storage = createAdminSupabase().storage.from(BUCKET);
  const folder = `${clientId}/photo`;
  const { data, error } = await storage.list(folder, { limit: 500, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f.name))
    .map((f) => {
      const path = `${folder}/${f.name}`;
      return { path, url: storage.getPublicUrl(path).data.publicUrl, created_at: f.created_at ?? null };
    });
}

export async function deletePhoto(clientId: string, path: string) {
  if (!path.startsWith(`${clientId}/photo/`) || path.includes("..")) throw new Error("Invalid photo.");
  const { error } = await createAdminSupabase().storage.from(BUCKET).remove([path]);
  if (error) throw new Error(error.message);
}
