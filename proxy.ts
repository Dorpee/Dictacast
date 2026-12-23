import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_PUBLIC_ANON_KEY, SUPABASE_PUBLIC_URL } from "@/lib/supabase/public-config";

/**
 * Next.js proxy (formerly "middleware").
 * Keeps the Supabase session cookie fresh and protects private pages.
 * In demo mode (no Supabase keys) every page is open.
 */
const PROTECTED = ["/dashboard", "/admin", "/onboarding"];

export async function proxy(request: NextRequest) {
  const url = SUPABASE_PUBLIC_URL;
  const anon = SUPABASE_PUBLIC_ANON_KEY;
  // Demo mode until the server's secret key is set: every page stays open.
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return NextResponse.next();

  // A sign-in link that Supabase sent to the Site URL instead of /auth/callback
  // (its redirect didn't match the allow list) lands as /?code=…: finish it there.
  const strayCode = request.nextUrl.searchParams.get("code");
  if (strayCode && request.nextUrl.pathname === "/") {
    const cb = new URL("/auth/callback", request.url);
    cb.searchParams.set("code", strayCode);
    cb.searchParams.set("next", "/dashboard");
    return NextResponse.redirect(cb);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  if (!user && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  // Skip static files, images and the Stripe webhook (it must receive the raw body untouched).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/placeholder|api/stripe/webhook).*)"],
};
