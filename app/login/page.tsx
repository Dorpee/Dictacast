import Link from "next/link";
import { Logo } from "@/components/Logo";
import { isDemoMode } from "@/lib/env";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage(props: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const searchParams = await props.searchParams;
  const next = searchParams.next?.startsWith("/") && !searchParams.next.startsWith("//") ? searchParams.next : "/dashboard";
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="card w-full max-w-md p-8">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold">Sign in to your dashboard</h1>
        <p className="mt-2 text-sm text-muted">No password needed. We will e-mail you a secure link.</p>
        {searchParams.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">That link expired. Please request a new one.</p>}
        <div className="mt-6">
          {isDemoMode ? (
            <div className="space-y-3">
              <p className="rounded-2xl bg-gold-50 p-4 text-sm">Demo mode is on (no Supabase keys yet), so no sign-in is needed.</p>
              <Link href={next} className="btn-primary w-full">Open the demo dashboard</Link>
              <Link href="/admin" className="btn-ghost w-full">Open the admin panel</Link>
            </div>
          ) : (
            <LoginForm next={next} />
          )}
        </div>
      </div>
    </main>
  );
}
