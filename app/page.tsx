import Link from "next/link";
import { SampleRequestForm } from "@/components/landing/SampleRequestForm";
import { TESTIMONIALS } from "@/components/landing/testimonials";
import { Logo } from "@/components/Logo";
import { PLAN } from "@/lib/env";
import { placeholderUrl } from "@/lib/placeholder";
import { usd } from "@/lib/utils";

const REAL_TESTIMONIALS = TESTIMONIALS.filter((t) => !t.placeholder);

/** Public marketing page. */

const GRID = [
  ["Veneers vs. Bonding", "Education"],
  ["Inside Our Smile Design Studio", "Behind the scenes"],
  ["Invisalign for Busy Professionals", "Treatment"],
  ["Does Whitening Damage Enamel?", "FAQ"],
  ["Our 3D Digital Scanner", "Technology"],
  ["The Event-Ready Smile Package", "Seasonal"],
];

const DELIVERABLES = [
  { n: 12, title: "Instagram posts", text: "On-brand artwork, ready-to-post captions with a booking CTA, hashtags and the best time to post." },
  { n: 8, title: "Short videos", text: "Reels, TikTok and Shorts of 30–60 seconds, edited and captioned from your clips or voice." },
  { n: 1, title: "Patient newsletter", text: "A monthly e-mail with an offer, a tip and clinic news that brings patients back." },
  { n: 1, title: "Performance report", text: "What we published, what performed best and what we will do next month." },
];

const STEPS = [
  { title: "Record 2 voice notes a week", text: "Three minutes each, from your phone. Talk about a case, a question patients asked, or what's new." },
  { title: "We create everything", text: "Our team and AI turn your words into posts, videos and a newsletter in your clinic's look and voice." },
  { title: "Approve and post", text: "Everything lands in your dashboard, ready to download, copy and publish. Or we post for you." },
];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      {/* Navigation */}
      <header className="container-x flex items-center justify-between py-6">
        <Logo />
        <nav className="flex items-center gap-2 text-sm font-medium">
          <a href="#pricing" className="hidden rounded-full px-3 py-2 hover:bg-mist sm:inline">Pricing</a>
          <Link href="/login" className="rounded-full px-3 py-2 hover:bg-mist">Client login</Link>
          <a href="#sample" className="btn-primary">Free sample post</a>
        </nav>
      </header>

      {/* Hero */}
      <section className="container-x grid items-center gap-12 pb-20 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-gold-50 px-3 py-1 text-sm font-medium text-gold-600">For luxury dental &amp; aesthetic clinics in the USA</p>
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            We create all your clinic content. You just record 2 voice notes a week.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            12 Instagram posts, 8 short videos, a patient newsletter and a performance report every month. Done for you, in your brand, delivered in one simple dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#sample" className="btn-gold">Book a Free Sample Post</a>
            <a href="#how" className="btn-ghost">How it works</a>
          </div>
        </div>

        {/* Phone mock-up with a content grid */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gold-50" aria-hidden="true" />
          <div className="rounded-[2.5rem] border-[10px] border-navy bg-white p-3 shadow-card">
            <div className="mb-3 flex items-center gap-3 px-1 pt-1">
              <span className="h-10 w-10 rounded-full bg-navy ring-2 ring-gold" />
              <div className="text-sm"><p className="font-semibold">yourclinic</p><p className="text-xs text-muted">12 new posts this month</p></div>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {GRID.map(([t, c]) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={t} src={placeholderUrl({ kind: "post", title: t, category: c })} alt={`Sample post: ${t}`} className="aspect-[4/5] w-full rounded-md object-cover" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="bg-mist py-20">
        <div className="container-x">
          <h2 className="section-title max-w-2xl">Every month, delivered to your dashboard</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DELIVERABLES.map((d) => (
              <div key={d.title} className="card p-6">
                <p className="text-5xl font-semibold text-gold">{d.n}</p>
                <h3 className="mt-3 text-lg font-semibold">{d.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container-x py-20">
        <h2 className="section-title">Your part takes 6 minutes a week</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-navy pt-5">
              <span className="text-sm font-semibold text-gold-600">Step {i + 1}</span>
              <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-navy py-20 text-white">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">One plan. Everything done for you.</h2>
            <p className="mt-4 max-w-md text-white/70">No contracts, no setup fee, no calls needed. Cancel anytime from your dashboard.</p>
          </div>
          <div className="rounded-4xl bg-white p-8 text-navy">
            <p className="text-sm font-semibold text-gold-600">{PLAN.name}</p>
            <p className="mt-2 flex items-baseline gap-3">
              <span className="text-5xl font-semibold">{usd(PLAN.priceMonthlyUsd)}</span>
              <span className="text-muted">/ month</span>
              <s className="text-lg text-muted" aria-label={`Regular price ${usd(PLAN.regularPriceMonthlyUsd)}`}>{usd(PLAN.regularPriceMonthlyUsd)}</s>
            </p>
            <p className="mt-3 inline-block rounded-full bg-gold-50 px-3 py-1 text-sm font-semibold text-gold-600">Founding rate · limited spots</p>
            <p className="mt-2 text-sm text-muted">A full content agency typically costs $5,000 to $8,000 a month.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {["12 Instagram posts with captions & hashtags", "8 edited short videos (Reels, TikTok, Shorts)", "1 patient newsletter, ready to send", "1 monthly performance report", "Your brand colors, logo and tone of voice", "Cancel anytime"].map((f) => (
                <li key={f} className="flex gap-3"><span className="text-gold" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/onboarding" className="btn-primary">Get started</Link>
              <a href="#sample" className="btn-ghost">Try a free sample first</a>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials: only real, approved client quotes are shown. The section
          stays hidden until at least one entry in testimonials.ts is real. */}
      {REAL_TESTIMONIALS.length > 0 && (
        <section className="container-x py-20">
          <h2 className="section-title">What clinics say</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {REAL_TESTIMONIALS.map((t, i) => (
              <figure key={i} className="card flex flex-col p-6">
                <blockquote className="flex-1 text-lg leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-6 text-sm"><span className="font-semibold">{t.person}</span><span className="text-muted"> · {t.clinic}, {t.city}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Sample request */}
      <section id="sample" className="bg-gold-50 py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="section-title">See it with your own brand first</h2>
            <p className="mt-4 text-muted">Tell us about your clinic. We will design one free Instagram post in your colors, with a caption written in your voice. No commitment.</p>
          </div>
          <SampleRequestForm />
        </div>
      </section>

      <footer className="container-x flex flex-wrap items-center justify-between gap-4 py-10 text-sm text-muted">
        <Logo />
        <p>© {new Date().getFullYear()} MKTZ Barcel. All artwork shown is illustrative.</p>
      </footer>
    </main>
  );
}
