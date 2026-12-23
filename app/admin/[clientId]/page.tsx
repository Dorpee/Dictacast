import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AiGenerator } from "@/components/admin/AiGenerator";
import { BrandForm } from "@/components/admin/BrandForm";
import { NewsletterEditor } from "@/components/admin/NewsletterEditor";
import { PostsManager } from "@/components/admin/PostsManager";
import { VideosManager } from "@/components/admin/VideosManager";
import { AppHeader } from "@/components/AppHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { refreshBilling } from "@/lib/billing";
import { reelsEnabled } from "@/lib/reels";
import { listPhotos } from "@/lib/photos";
import { PhotoLibrary } from "@/components/PhotoLibrary";
import { getClient, getClientContent } from "@/lib/repo";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Manage clinic" };
export const dynamic = "force-dynamic";

/** Everything the team does for one clinic, on one page. */
export default async function ManageClientPage(props: { params: Promise<{ clientId: string }> }) {
  const params = await props.params;
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdmin(user)) redirect("/dashboard");

  const found = await getClient(params.clientId);
  if (!found) notFound();
  const client = await refreshBilling(found); // latest payment status from Stripe
  const [{ posts, videos, newsletter, voiceNotes }, photos] = await Promise.all([getClientContent(client.id), listPhotos(client.id)]);

  return (
    <>
      <AppHeader showAdmin />
      <main className="container-x space-y-14 py-10">
        <div>
          <Link href="/admin" className="text-sm text-muted hover:text-navy">← All clients</Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-semibold tracking-tight">{client.clinic_name}</h1>
            <StatusBadge status={client.status} />
          </div>
          <nav className="mt-6 flex flex-wrap gap-2 text-sm" aria-label="Sections">
            {[["brand", "Brand"], ["voice", "Voice notes & AI"], ["posts", "Posts"], ["videos", "Videos"], ["newsletter", "Newsletter"]].map(([id, l]) => (
              <a key={id} href={`#${id}`} className="rounded-full border border-line px-4 py-2 font-medium hover:border-navy">{l}</a>
            ))}
          </nav>
        </div>

        <section id="brand" className="scroll-mt-24"><h2 className="section-title mb-4">Brand &amp; account</h2><BrandForm client={client} /></section>

        <section id="voice" className="scroll-mt-24 space-y-4">
          <h2 className="section-title">Voice notes &amp; AI</h2>
          {voiceNotes.length > 0 && (
            <ul className="grid gap-3 md:grid-cols-2">
              {voiceNotes.slice(0, 6).map((n) => (
                <li key={n.id} className="rounded-2xl bg-mist p-4 text-sm">
                  <p className="font-semibold">{n.file_name ?? "Voice note"} <span className="font-normal text-muted">· {formatDateTime(n.created_at)}</span></p>
                  {n.playback_url && <audio controls preload="none" src={n.playback_url} className="mt-2 w-full" />}
                  <p className="mt-2 line-clamp-3 text-navy/80">{n.transcription ?? <em className="text-muted">Not transcribed yet</em>}</p>
                </li>
              ))}
            </ul>
          )}
          <AiGenerator clientId={client.id} notes={voiceNotes} />
        </section>

        <section id="photos" className="scroll-mt-24"><h2 className="section-title mb-4">Photos ({photos.length})</h2><PhotoLibrary clientId={client.id} photos={photos} /></section>
        <section id="posts" className="scroll-mt-24"><h2 className="section-title mb-4">Posts ({posts.length})</h2><PostsManager clientId={client.id} posts={posts} photos={photos} brand={{ clinicName: client.clinic_name, brand: client.brand_color, accent: client.accent_color, logoUrl: client.logo_url }} /></section>
        <section id="videos" className="scroll-mt-24"><h2 className="section-title mb-4">Videos ({videos.length})</h2><VideosManager clientId={client.id} videos={videos} reelStyle={{ brand: client.brand_color, accent: client.accent_color, logoUrl: client.logo_url }} creatomate={reelsEnabled()} /></section>
        <section id="newsletter" className="scroll-mt-24 pb-10"><h2 className="section-title mb-4">Newsletter</h2><NewsletterEditor clientId={client.id} newsletter={newsletter} /></section>
      </main>
    </>
  );
}
