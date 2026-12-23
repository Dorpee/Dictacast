import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { SetPassword } from "@/components/SetPassword";
import { getCurrentUser, isAdmin } from "@/lib/auth";

export const metadata = { title: "Cuenta" };
export const dynamic = "force-dynamic";

/** Account settings: create or change the password. */
export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  return (
    <>
      <AppHeader showAdmin={isAdmin(user)} />
      <main className="container-x max-w-lg py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Tu cuenta</h1>
        <p className="mt-2 text-muted">{user.email}</p>
        <section className="card mt-8 p-6">
          <h2 className="mb-1 text-lg font-semibold">{user.hasPassword ? "Cambiar contraseña" : "Crear contraseña"}</h2>
          <p className="mb-5 text-sm text-muted">Con contraseña entras directamente, sin esperar un e-mail.</p>
          <SetPassword />
        </section>
      </main>
    </>
  );
}
