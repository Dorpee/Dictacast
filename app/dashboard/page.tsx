import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { BillingButton } from "@/components/dashboard/BillingButton";
import { ContentCalendar } from "@/components/dashboard/ContentCalendar";
import { NewsletterPreview } from "@/components/dashboard/NewsletterPreview";
import { PostGrid } from "@/components/dashboard/PostGrid";
import { ReportCards } from "@/components/dashboard/ReportCards";
import { SubscribeBanner } from "@/components/dashboard/SubscribeBanner";
import { ClipUpload } from "@/components/dashboard/ClipUpload";
import { PhotoLibrary } from "@/components/PhotoLibrary";
import { SetPassword } from "@/components/SetPassword";
import { listPhotos } from "@/lib/photos";
import { VideoCard } from "@/components/dashboard/VideoCard";
import { VoiceNotes } from "@/components/dashboard/VoiceNotes";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { confirmCheckout, refreshBilling } from "@/lib/billing";
import { getClientContent, getClientForUser } from "@/lib/repo";
import { PLAN } from "@/lib/env";
import { headers } from "next/headers";
import { currencyFromHeaders, money } from "@/lib/currency";
import { countSince, formatMonth, parseDay } from "@/lib/utils";

export const metadata = { title: "Panel" };
export const dynamic = "force-dynamic";

const SECTIONS = [
  ["calendar", "Calendario"],
  ["posts", "Publicaciones"],
  ["videos", "Vídeos"],
  ["photos", "Fotos"],
  ["newsletter", "Newsletter"],
  ["voice-notes", "Audios"],
  ["report", "Informe"],
];

export default async function DashboardPage(props: { searchParams: Promise<{ welcome?: string; checkout?: string; session_id?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const admin = isAdmin(user);
  const found = await getClientForUser(user);
  if (!found) redirect(admin ? "/admin" : "/onboarding");
  // Sync payment status straight from Stripe (no webhook needed).
  const client =
    searchParams.checkout === "success" ? await confirmCheckout(found, searchParams.session_id) : await refreshBilling(found);

  const [{ posts, videos, newsletter, voiceNotes }, photos] = await Promise.all([getClientContent(client.id), listPhotos(client.id)]);
  const month = posts[0] ? parseDay(posts[0].scheduled_date) : new Date();
  const ready = posts.filter((p) => p.status !== "draft").length + videos.filter((v) => v.status !== "draft").length + (newsletter && newsletter.status !== "draft" ? 1 : 0);
  // Voice notes from the last 7 days count toward this week's goal of 2.
  const notesThisWeek = countSince(voiceNotes, 7);
  const total = PLAN.deliverables.posts + PLAN.deliverables.videos + PLAN.deliverables.newsletters;
  const needsPayment = client.status === "pending_payment" || client.status === "past_due" || client.status === "onboarding";

  return (
    <>
      <AppHeader showAdmin={admin} clinicName={client.clinic_name} />
      <main className="container-x space-y-16 py-10">
        {searchParams.checkout === "success" && <p className="rounded-2xl bg-emerald-50 p-4 text-emerald-800">¡Pago confirmado! Bienvenido. Tu equipo ya está trabajando.</p>}
        {searchParams.welcome && <p className="rounded-2xl bg-gold-50 p-4">¡Bienvenido! Aquí tienes un mes de contenido de ejemplo con tu marca. Graba tu primer audio abajo para empezar con tu contenido real.</p>}
        {!user.hasPassword && <SetPassword banner />}
        {needsPayment && <SubscribeBanner status={client.status} price={money(PLAN.priceMonthly, currencyFromHeaders(await headers()))} />}

        {/* Hero summary + calendar */}
        <section id="calendar" className="grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="flex items-center gap-3">
              {client.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={client.logo_url} alt="" className="h-10 w-10 rounded-lg object-contain" />
              )}
              <p className="text-sm font-medium text-grana first-letter:uppercase">{formatMonth(month)}</p>
            </div>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{ready} de {total} piezas listas</h1>
            <p className="mt-3 max-w-lg text-muted">{PLAN.deliverables.posts} publicaciones, {PLAN.deliverables.videos} vídeos y la newsletter para los pacientes de {client.clinic_name}. Descarga, copia y publica. Todo con tu marca.</p>
            <nav className="mt-8 flex flex-wrap gap-2" aria-label="Secciones">
              {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-navy">{label}</a>)}
              {client.stripe_customer_id && <BillingButton />}
            </nav>
          </div>
          <div className="card p-5">
            <h2 className="mb-4 font-semibold">Calendario de contenido del mes</h2>
            <ContentCalendar posts={posts} month={month} />
          </div>
        </section>

        <section id="posts" className="scroll-mt-24">
          <h2 className="section-title mb-6">Publicaciones de Instagram</h2>
          <PostGrid posts={posts} />
        </section>

        <section id="videos" className="scroll-mt-24">
          <h2 className="section-title mb-6">Vídeos cortos</h2>
          <ClipUpload clientId={client.id} />
          <div className="grid gap-6 lg:grid-cols-2">
            {videos.map((v) => <VideoCard key={v.id} video={v} />)}
          </div>
        </section>

        <section id="photos" className="scroll-mt-24">
          <h2 className="section-title mb-2">Fotos de tu clínica</h2>
          <p className="mb-6 text-muted">Tus publicaciones se diseñan con fotos reales de tu clínica: más confianza y nada inventado.</p>
          <PhotoLibrary clientId={client.id} photos={photos} />
        </section>

        <section id="newsletter" className="scroll-mt-24">
          <h2 className="section-title mb-6">Newsletter para pacientes</h2>
          <NewsletterPreview newsletter={newsletter} />
        </section>

        <section id="voice-notes" className="scroll-mt-24">
          <h2 className="section-title mb-2">Audios</h2>
          <p className="mb-6 text-muted">Tu única tarea: 2 audios a la semana. Los convertimos en el contenido del mes que viene. No menciones nombres ni datos de pacientes.</p>
          <VoiceNotes notes={voiceNotes} clientId={client.id} thisWeek={notesThisWeek} />
        </section>

        <section id="report" className="scroll-mt-24 pb-10">
          <h2 className="section-title mb-6">Informe del mes</h2>
          <ReportCards posts={posts} videos={videos} />
        </section>
      </main>
    </>
  );
}
