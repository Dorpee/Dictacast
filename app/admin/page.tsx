import Link from "next/link";
import { PLAN } from "@/lib/env";
import { redirect } from "next/navigation";
import { AddClientForm } from "@/components/admin/AddClientForm";
import { AppHeader } from "@/components/AppHeader";
import { SetPassword } from "@/components/SetPassword";
import { StatusBadge } from "@/components/StatusBadge";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getClientContent, listClients, listLeads } from "@/lib/repo";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

/** Admin home: all clinics with their monthly progress, plus sample-post requests. */
export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdmin(user)) redirect("/dashboard");

  const [clients, leads] = await Promise.all([listClients(), listLeads()]);
  const rows = await Promise.all(
    clients.map(async (c) => {
      const { posts, videos, voiceNotes } = await getClientContent(c.id);
      return { c, ready: posts.filter((p) => p.status !== "draft").length, videos: videos.filter((v) => v.status !== "draft").length, notes: voiceNotes.length };
    }),
  );

  return (
    <>
      <AppHeader showAdmin />
      <main className="container-x space-y-12 py-10">
        {!user.hasPassword && <SetPassword banner />}
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Clients</h1>
          <p className="mt-2 text-muted">{clients.length} clinic{clients.length === 1 ? "" : "s"} · {clients.filter((c) => c.status === "active").length} active</p>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr><th className="p-4 font-medium">Clinic</th><th className="p-4 font-medium">Status</th><th className="p-4 font-medium">Posts ready</th><th className="p-4 font-medium">Videos ready</th><th className="p-4 font-medium">Voice notes</th><th className="p-4" /></tr>
            </thead>
            <tbody>
              {rows.map(({ c, ready, videos, notes }) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="p-4">
                    {/* The whole clinic cell opens the clinic (the Manage button can be off-screen on phones). */}
                    <Link href={`/admin/${c.id}`} className="group flex items-center gap-3">
                      <span className="h-8 w-8 shrink-0 rounded-lg" style={{ background: `linear-gradient(135deg, ${c.brand_color} 60%, ${c.accent_color} 60%)` }} aria-hidden="true" />
                      <div><p className="font-semibold group-hover:underline">{c.clinic_name}</p><p className="text-xs text-muted">{c.email}{c.city ? ` · ${c.city}` : ""}</p></div>
                    </Link>
                  </td>
                  <td className="p-4"><StatusBadge status={c.status} /></td>
                  <td className="p-4">{ready} / 12</td>
                  <td className="p-4">{videos} / {PLAN.deliverables.videos}</td>
                  <td className="p-4">{notes}</td>
                  <td className="p-4 text-right"><Link href={`/admin/${c.id}`} className="btn-ghost btn-sm">Manage</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <AddClientForm />

        <section>
          <h2 className="section-title mb-4">Free sample requests</h2>
          {leads.length === 0 ? (
            <p className="rounded-2xl bg-mist p-6 text-muted">No requests yet. They arrive from the form on the landing page.</p>
          ) : (
            <ul className="card divide-y divide-line">
              {leads.map((l) => (
                <li key={l.id} className="flex flex-wrap justify-between gap-2 p-4 text-sm">
                  <span><strong>{l.clinic_name}</strong> · {l.name} · <a className="text-gold-600 underline" href={`mailto:${l.email}`}>{l.email}</a>{l.instagram_handle ? ` · ${l.instagram_handle}` : ""}{l.city ? ` · ${l.city}` : ""}</span>
                  <span className="text-muted">{formatDateTime(l.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
