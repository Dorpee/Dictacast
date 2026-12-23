import Link from "next/link";
import { Logo } from "@/components/Logo";
import { isDemoMode } from "@/lib/env";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Acceder" };

export default async function LoginPage(props: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const searchParams = await props.searchParams;
  const next = searchParams.next?.startsWith("/") && !searchParams.next.startsWith("//") ? searchParams.next : "/dashboard";
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="card w-full max-w-md p-8">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold">Accede a tu panel</h1>
        <p className="mt-2 text-sm text-muted">Sin contraseña. Te enviamos un enlace seguro por e-mail.</p>
        {searchParams.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">Ese enlace ha caducado. Pide uno nuevo.</p>}
        <div className="mt-6">
          {isDemoMode ? (
            <div className="space-y-3">
              <p className="rounded-2xl bg-gold-50 p-4 text-sm">Modo demo activo: no hace falta acceder.</p>
              <Link href={next} className="btn-primary w-full">Abrir el panel demo</Link>
              <Link href="/admin" className="btn-ghost w-full">Abrir el panel de administración</Link>
            </div>
          ) : (
            <LoginForm next={next} />
          )}
        </div>
      </div>
    </main>
  );
}
