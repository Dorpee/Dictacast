import Link from "next/link";
import { isDemoMode } from "@/lib/env";
import { Logo } from "./Logo";

/** Top bar for the signed-in area (dashboard + admin). */
export function AppHeader({ showAdmin, clinicName }: { showAdmin?: boolean; clinicName?: string }) {
  return (
    <header className="border-b border-line bg-white">
      {isDemoMode && (
        <div className="bg-navy px-4 py-2 text-center text-xs text-white/80">
          Modo demo: datos de ejemplo en memoria.
        </div>
      )}
      <div className="container-x flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-4">
          <Logo href="/dashboard" />
          {clinicName && <span className="hidden text-sm text-muted sm:inline">{clinicName}</span>}
        </div>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link href="/dashboard" className="rounded-full px-3 py-2 hover:bg-mist">Panel</Link>
          {showAdmin && <Link href="/admin" className="rounded-full px-3 py-2 hover:bg-mist">Admin</Link>}
          {!isDemoMode && <Link href="/account" className="rounded-full px-3 py-2 hover:bg-mist">Cuenta</Link>}
          {!isDemoMode && (
            <form action="/auth/signout" method="post">
              <button className="rounded-full px-3 py-2 text-muted hover:bg-mist hover:text-navy">Salir</button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
