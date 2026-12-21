-- ════════════════════════════════════════════════════════════════════
-- Dental Content Engine — database schema
-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to re-run (uses IF NOT EXISTS / ON CONFLICT).
-- ════════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

-- ─── Tables ─────────────────────────────────────────────────────────

create table if not exists public.clients (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid unique references auth.users (id) on delete set null,
  name                   text not null default '',
  email                  text not null,
  clinic_name            text not null,
  instagram_handle       text,
  city                   text,
  brand_color            text not null default '#0F1E3D',
  accent_color           text not null default '#C9A96A',
  logo_url               text,
  services               text[] not null default '{}',
  instagram_connected    boolean not null default false,
  plan                   text not null default 'done_for_you_2500',
  status                 text not null default 'onboarding'
                         check (status in ('onboarding', 'pending_payment', 'active', 'past_due', 'canceled')),
  stripe_customer_id     text,
  stripe_subscription_id text,
  created_at             timestamptz not null default now()
);
create index if not exists clients_email_idx on public.clients (lower(email));

create table if not exists public.voice_notes (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients (id) on delete cascade,
  audio_url     text,  -- path inside the private "voice-notes" bucket
  file_name     text,
  transcription text,
  created_at    timestamptz not null default now()
);
create index if not exists voice_notes_client_idx on public.voice_notes (client_id, created_at desc);

create table if not exists public.posts (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references public.clients (id) on delete cascade,
  title            text not null,
  caption          text not null default '',
  hashtags         text[] not null default '{}',
  image_url        text,
  status           text not null default 'draft' check (status in ('draft', 'ready', 'posted')),
  scheduled_date   date not null default current_date,
  best_time        text,
  category         text,
  engagement_score integer,
  created_at       timestamptz not null default now()
);
create index if not exists posts_client_idx on public.posts (client_id, scheduled_date);

create table if not exists public.videos (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references public.clients (id) on delete cascade,
  title            text not null,
  video_url        text,
  thumbnail_url    text,
  script           text not null default '',
  duration_seconds integer,
  status           text not null default 'draft' check (status in ('draft', 'ready', 'posted')),
  created_at       timestamptz not null default now()
);
create index if not exists videos_client_idx on public.videos (client_id);

create table if not exists public.newsletters (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients (id) on delete cascade,
  subject    text not null,
  content    text not null default '',
  status     text not null default 'draft' check (status in ('draft', 'ready', 'sent')),
  month      date not null default date_trunc('month', now())::date,
  created_at timestamptz not null default now()
);
create index if not exists newsletters_client_idx on public.newsletters (client_id, month desc);

-- "Book a Free Sample Post" requests from the landing page
create table if not exists public.leads (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  email            text not null,
  clinic_name      text not null,
  instagram_handle text,
  city             text,
  created_at       timestamptz not null default now()
);

-- ─── Row Level Security ─────────────────────────────────────────────
-- The app's server uses the service-role key (which bypasses RLS) after
-- checking permissions in code. These policies are a second line of defense:
-- with the public anon key, a dentist can only ever read their own clinic.

alter table public.clients     enable row level security;
alter table public.voice_notes enable row level security;
alter table public.posts       enable row level security;
alter table public.videos      enable row level security;
alter table public.newsletters enable row level security;
alter table public.leads       enable row level security; -- no policies: server only

drop policy if exists "own clinic" on public.clients;
create policy "own clinic" on public.clients for select using (user_id = auth.uid());

drop policy if exists "own posts" on public.posts;
create policy "own posts" on public.posts for select
  using (client_id in (select id from public.clients where user_id = auth.uid()));

drop policy if exists "own videos" on public.videos;
create policy "own videos" on public.videos for select
  using (client_id in (select id from public.clients where user_id = auth.uid()));

drop policy if exists "own newsletters" on public.newsletters;
create policy "own newsletters" on public.newsletters for select
  using (client_id in (select id from public.clients where user_id = auth.uid()));

drop policy if exists "own voice notes" on public.voice_notes;
create policy "own voice notes" on public.voice_notes for select
  using (client_id in (select id from public.clients where user_id = auth.uid()));

-- ─── Storage buckets ────────────────────────────────────────────────
-- logos + content are public (images/videos the dentist downloads and posts);
-- voice notes are private and played through short-lived signed URLs.
-- Uploads use signed upload URLs created by the server, so no insert policies are needed.

insert into storage.buckets (id, name, public) values
  ('logos', 'logos', true),
  ('content', 'content', true),
  ('voice-notes', 'voice-notes', false)
on conflict (id) do nothing;
