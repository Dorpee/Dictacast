import { redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { BillingButton } from "@/components/dashboard/BillingButton";
import { ContentCalendar } from "@/components/dashboard/ContentCalendar";
import { NewsletterPreview } from "@/components/dashboard/NewsletterPreview";
import { PostGrid } from "@/components/dashboard/PostGrid";
import { ReportCards } from "@/components/dashboard/ReportCards";
import { SubscribeBanner } from "@/components/dashboard/SubscribeBanner";
import { ClipUpload } from "@/components/dashboard/ClipUpload";
import { VideoCard } from "@/components/dashboard/VideoCard";
import { VoiceNotes } from "@/components/dashboard/VoiceNotes";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { confirmCheckout, refreshBilling } from "@/lib/billing";
import { getClientContent, getClientForUser } from "@/lib/repo";
import { PLAN } from "@/lib/env";
import { countSince, formatMonth, parseDay, usd } from "@/lib/utils";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const SECTIONS = [
  ["calendar", "Calendar"],
  ["posts", "Posts"],
  ["videos", "Videos"],
  ["newsletter", "Newsletter"],
  ["voice-notes", "Voice notes"],
  ["report", "Report"],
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

  const { posts, videos, newsletter, voiceNotes } = await getClientContent(client.id);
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
        {searchParams.checkout === "success" && <p className="rounded-2xl bg-emerald-50 p-4 text-emerald-800">Payment confirmed. Welcome aboard! Your team is on it.</p>}
        {searchParams.welcome && <p className="rounded-2xl bg-gold-50 p-4">Welcome! Here is a month of sample content in your brand. Record your first voice note below to get your real content started.</p>}
        {needsPayment && <SubscribeBanner status={client.status} price={usd(PLAN.priceMonthlyUsd)} />}

        {/* Hero summary + calendar */}
        <section id="calendar" className="grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="flex items-center gap-3">
              {client.logo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={client.logo_url} alt="" className="h-10 w-10 rounded-lg object-contain" />
              )}
              <p className="text-sm font-medium text-gold-600">{formatMonth(month)}</p>
            </div>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{ready} of {total} pieces ready</h1>
            <p className="mt-3 max-w-lg text-muted">{PLAN.deliverables.posts} posts, {PLAN.deliverables.videos} videos and your patient newsletter for {client.clinic_name}. Download, copy and post. Everything is in your brand.</p>
            <nav className="mt-8 flex flex-wrap gap-2" aria-label="Sections">
              {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-navy">{label}</a>)}
              {client.stripe_customer_id && <BillingButton />}
            </nav>
          </div>
          <div className="card p-5">
            <h2 className="mb-4 font-semibold">Monthly content calendar</h2>
            <ContentCalendar posts={posts} month={month} />
          </div>
        </section>

        <section id="posts" className="scroll-mt-24">
          <h2 className="section-title mb-6">Instagram posts</h2>
          <PostGrid posts={posts} />
        </section>

        <section id="videos" className="scroll-mt-24">
          <h2 className="section-title mb-6">Short videos</h2>
          <ClipUpload clientId={client.id} />
          <div className="grid gap-6 lg:grid-cols-2">
            {videos.map((v) => <VideoCard key={v.id} video={v} />)}
          </div>
        </section>

        <section id="newsletter" className="scroll-mt-24">
          <h2 className="section-title mb-6">Patient newsletter</h2>
          <NewsletterPreview newsletter={newsletter} />
        </section>

        <section id="voice-notes" className="scroll-mt-24">
          <h2 className="section-title mb-2">Voice notes</h2>
          <p className="mb-6 text-muted">Your only job: 2 notes a week. We turn them into next month&apos;s content.</p>
          <VoiceNotes notes={voiceNotes} clientId={client.id} thisWeek={notesThisWeek} />
        </section>

        <section id="report" className="scroll-mt-24 pb-10">
          <h2 className="section-title mb-6">This month&apos;s report</h2>
          <ReportCards posts={posts} videos={videos} />
        </section>
      </main>
    </>
  );
}
