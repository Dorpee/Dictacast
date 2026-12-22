# Dictacast

**You dictate. We cast.** A done-for-you content platform for health practices, launching with luxury dental and aesthetic clinics in the USA.

The clinic pays **$1,500/month (founding rate; regular $2,500)** and receives, inside this app, every month:
**12 Instagram posts · 8 short videos · 1 patient newsletter · 1 performance report.**
The dentist only sends **2 voice notes a week**.

Built with Next.js 16 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres, Storage) · Stripe · OpenAI.

---

## Quick start (demo mode, 1 minute)

```bash
npm install
npm run dev
```

Open http://localhost:3000.

With no keys in `.env.local`, the app runs in **demo mode**:

- no login needed: you are the demo dentist *and* an admin;
- the demo clinic **Beverly Hills Smile Studio** is preloaded with 12 posts, 4 videos, 1 newsletter and 2 voice notes for the current month;
- AI generation is simulated and "Start subscription" activates instantly;
- data lives in memory and resets when the server restarts.

Use it to explore the product or run sales demos. Add the keys below to go live.

| Page | What it is |
|---|---|
| `/` | Landing page: hero, deliverables, how it works, pricing, testimonials (hidden until real ones are added), "Book a Free Sample Post" form |
| `/login` | Passwordless magic-link sign-in |
| `/onboarding` | 4 steps: clinic + colors + logo → services → connect Instagram (mock) → done |
| `/dashboard` | The dentist's month: calendar, posts, videos, newsletter, voice notes, report |
| `/admin` | All clients, add a clinic, free-sample requests |
| `/admin/[clientId]` | Brand settings, voice notes + **Generate Content with AI**, posts, videos, newsletter |

---

## Going live

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste `supabase/schema.sql` and run it. This creates the tables, Row Level Security policies and the storage buckets (`logos`, `content` public; `voice-notes` private).
3. **Authentication → URL Configuration**: set *Site URL* to your domain and add `https://YOUR-DOMAIN/auth/callback` (and `http://localhost:3000/auth/callback`) to *Redirect URLs*.
4. **Project Settings → API**: copy the URL, the `anon` key and the `service_role` key into `.env.local` (see below).

### 2. Environment variables

```bash
cp .env.example .env.local
```

| Variable | Your brief called it | Where to find it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `SUPABASE_KEY` | same page, `anon` / public key |
| `SUPABASE_SERVICE_ROLE_KEY` | (needed for the server) | same page, `service_role` key. **Server only, never expose it.** |
| `OPENAI_API_KEY` | `OPENAI_API_KEY` | platform.openai.com → API keys |
| `STRIPE_SECRET_KEY` | `STRIPE_KEY` | Stripe → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | | optional: Stripe → Developers → Webhooks (step 4) |
| `STRIPE_PRICE_ID` | optional | a monthly recurring price (founding rate $1,500). Empty = created inline at checkout |
| `ADMIN_EMAILS` | | comma-separated e-mails that can open `/admin` |
| `DEMO_CLIENT_EMAIL` | | e-mail that owns the seeded demo clinic |
| `NEXT_PUBLIC_SITE_URL` | | e.g. `https://app.yourdomain.com` |

Supabase needs both a public key (browser login + uploads) and a secret key (server). That is why there are three Supabase variables instead of two.

### 3. Seed the demo clinic

```bash
npm run seed
```

This loads **Beverly Hills Smile Studio** with 12 posts, 4 videos, 1 newsletter and 2 voice notes for the current month. Sign in with `DEMO_CLIENT_EMAIL` to see it as the dentist; sign in with an `ADMIN_EMAILS` address to manage it. Re-run any time to refresh the month.

### 4. Stripe

Only `STRIPE_SECRET_KEY` is required (start with the `sk_test_...` key, switch to `sk_live_...` when the Stripe account is activated). The rest is automatic:

- The monthly price (`PLAN.priceMonthlyUsd`, $1,500 founding rate) is created inline at checkout (or set `STRIPE_PRICE_ID` to use your own Price).
- After checkout, the dashboard confirms the session with Stripe and activates the clinic; every dashboard load re-reads the subscription, so cancellations and failed payments show up without a webhook (`lib/billing.ts`).
- The Customer Portal configuration (update card, invoices, cancel anytime) is created on first use.

*(Optional, for instant updates)* **Developers → Webhooks → Add endpoint**: `https://YOUR-DOMAIN/api/stripe/webhook`, with the events `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`. Local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

### 5. OpenAI (optional)

With `OPENAI_API_KEY` set:

- **voice notes are transcribed** automatically on upload (models are picked automatically, see below);
- **Generate Content with AI** writes 3 captions from a voice note;
- **Generate with AI** in the newsletter editor drafts the e-mail from the month's voice notes.

Models are tried in order until one answers (`TEXT_MODELS` and `TRANSCRIBE_MODELS` in `lib/ai.ts`), so a model retired by OpenAI does not break the app. Force one with `OPENAI_MODEL` / `OPENAI_TRANSCRIBE_MODEL`. The prompts in `lib/ai.ts` forbid invented patient stories, reviews, results and medical claims. Still, have a person review every caption before it goes out.

### Automatic Reels

Without any extra service, **Make Reel** edits in the browser (`lib/reel-browser.ts`): the clip's audio is sent to OpenAI for word timings, then the clip plays once onto a 1080×1920 canvas with the hook title, word-by-word captions and the logo, and the recording is uploaded. It takes as long as the clip; keep the screen on. With `CREATOMATE_API_KEY` set, the button renders on Creatomate instead (below).

The dentist sends short talking-to-camera clips from the dashboard (**Send video clips**, up to 50 MB each on Supabase's free plan). In the admin panel each video with a clip gets **Make Reel**: Creatomate renders a 1080×1920 Reel with captions from the speech, the video title as a hook in the brand color and the clinic logo. The finished file is copied to Supabase Storage and the video turns *ready* for the dentist. Set `CREATOMATE_API_KEY`. Each clinic may render at most 16 reels a month (8 videos plus one redo each, `MAX_REELS_PER_MONTH` in `lib/reels.ts`), which keeps the credit bill predictable: about 37 credits per minute of 1080p video.

### 6. Deploy to Vercel

1. Push the project to GitHub and import it in Vercel (framework preset: Next.js).
2. Add every variable from `.env.local` in **Settings → Environment Variables**.
3. Deploy, then update Supabase's redirect URLs and the Stripe webhook URL to the production domain.

---

## How it works

### Monthly workflow

1. The dentist uploads 2 voice notes a week (drag and drop on the dashboard). They are transcribed automatically.
2. Your team opens `/admin/[clientId]`, picks a voice note and clicks **Generate Content with AI** → 3 captions → **Save as draft post**.
3. The team designs the artwork in Canva and drops the image onto the post, edits videos and uploads the `.mp4`, then sets each item to **Ready**.
4. The dentist sees everything on `/dashboard`: **Download**, **Copy Caption**, **Copy HTML** for the newsletter, and **Mark as posted**.
5. After posting, the team enters each post's engagement (likes + comments + saves). The report cards and "Top performing post" update automatically.

### Architecture

```
app/                      pages (App Router) and API routes
  api/admin/*             admin-only CRUD (clients, posts, videos, newsletters)
  api/ai/generate         captions / newsletter with OpenAI (or simulated)
  api/uploads             signed upload URLs → browser uploads straight to Supabase Storage
  api/voice-notes         save + transcribe voice notes
  api/stripe/*            checkout, billing portal, webhook
  api/placeholder         branded SVG artwork for sample content
components/               UI (dashboard, admin, onboarding, landing)
lib/
  repo.ts                 data layer: Supabase or the in-memory demo store
  guards.ts               authorization: who may touch which clinic
  validate.ts             input cleaning for admin forms
  demo-data.ts            the sample month (seed, demo mode, onboarding)
  ai.ts · stripe.ts · newsletter.ts
supabase/schema.sql       tables, RLS policies, storage buckets
scripts/seed.ts           seeds Beverly Hills Smile Studio
```

**Security model.** The server reads and writes with the Supabase service-role key, and every API route first checks the caller with `lib/guards.ts`: dentists can only reach their own clinic, and admin routes require an `ADMIN_EMAILS` address. Row Level Security is also enabled, so the public anon key can only ever read a user's own clinic. Files are uploaded with one-time signed URLs scoped to the clinic's folder. Voice notes stay in a private bucket and play through 1-hour signed links.

**Linking dentists.** Add a clinic in `/admin` with the dentist's e-mail. When they first sign in with that e-mail, the clinic is linked to their account. A dentist who signs up on their own goes through `/onboarding` instead, and their dashboard starts with a sample month in their brand colors.

---

## Before you launch: checklist

- [ ] **Testimonials.** `components/landing/testimonials.ts` holds clearly labeled placeholders, not fake reviews. Replace them with real quotes, used with written permission. Invented testimonials are prohibited by the FTC (16 CFR Part 465) and can lead to civil penalties.
- [ ] **Demo clinic name.** "Beverly Hills Smile Studio" is sample data. A real practice may use a similar name, so keep it off public marketing, or rename it in `lib/demo-data.ts`.
- [ ] **Images.** Sample posts use generated, on-brand artwork (`/api/placeholder`). They contain no patient photos. To use stock photos instead, set a post's `image_url` to an `https://images.unsplash.com/...` URL (already allowed in `next.config.mjs`) and follow the Unsplash license. Only post patient before/after photos with signed, HIPAA-compliant consent.
- [ ] **Instagram.** Onboarding step 3 is a mock. Real performance data needs the Instagram Graph API (a Meta app + review).
- [ ] **Health data.** Keep patient-identifying information out of voice notes and captions. This app is not set up as a HIPAA-compliant system, and Supabase and OpenAI need business associate agreements (BAAs) before you store protected health information (PHI).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run build` / `npm start` | Production build / server |
| `npm run seed` | Load the demo clinic into Supabase |
| `npm run lint` · `npm run typecheck` | Code checks |
