import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "./auth";
import { getClient, getClientForUser } from "./repo";
import type { AppUser, Client } from "./types";

/**
 * Authorization helpers for API routes. Because data access uses the
 * service-role key, every route must call one of these before touching data.
 */

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Inicia sesión.");
  return user;
}

export async function requireAdmin(): Promise<AppUser> {
  const user = await requireUser();
  if (!isAdmin(user)) throw new HttpError(403, "Admins only.");
  return user;
}

/**
 * The clinic a request may act on.
 * Admins may pass any clientId; dentists always get their own clinic.
 */
export async function requireClientAccess(user: AppUser, clientId?: string | null): Promise<Client> {
  if (clientId && isAdmin(user)) {
    const c = await getClient(clientId);
    if (!c) throw new HttpError(404, "Clinic not found.");
    return c;
  }
  const own = await getClientForUser(user);
  if (!own) throw new HttpError(404, "Esta cuenta todavía no tiene una clínica.");
  if (clientId && own.id !== clientId) throw new HttpError(403, "Esta clínica no es tuya.");
  return own;
}

/** Wrap a route handler: turns thrown HttpErrors into JSON responses. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Algo salió mal. Inténtalo de nuevo." }, { status: 500 });
    }
  };
}

/** Parse a JSON body, or fail with 400. */
export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "Invalid JSON body.");
  }
}

/** Keep only the listed keys of an object (simple input whitelisting). */
export function pick<T extends Record<string, unknown>, K extends string>(obj: T, keys: readonly K[]) {
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out as Partial<Record<K, unknown>>;
}
