/**
 * Shared domain types. These mirror the tables in supabase/schema.sql.
 * Safe to import from both server and client components.
 */

export type ContentStatus = "draft" | "ready" | "posted";
export type NewsletterStatus = "draft" | "ready" | "sent";
export type ClientStatus = "onboarding" | "pending_payment" | "active" | "past_due" | "canceled";

export interface Client {
  id: string;
  user_id: string | null;
  name: string; // contact person, e.g. "Dr. Ava Morgan"
  email: string;
  clinic_name: string;
  instagram_handle: string | null;
  city: string | null;
  brand_color: string; // primary brand color (hex)
  accent_color: string; // secondary/accent color (hex)
  logo_url: string | null;
  services: string[];
  instagram_connected: boolean;
  plan: string;
  status: ClientStatus;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
}

export interface Post {
  id: string;
  client_id: string;
  title: string;
  caption: string;
  hashtags: string[];
  image_url: string | null;
  status: ContentStatus;
  scheduled_date: string; // YYYY-MM-DD
  best_time: string | null; // e.g. "11:00 AM"
  category: string | null;
  engagement_score: number | null; // likes + comments + saves, entered by the team after posting
  created_at: string;
}

export interface Video {
  id: string;
  client_id: string;
  title: string;
  video_url: string | null;
  thumbnail_url: string | null;
  script: string;
  duration_seconds: number | null;
  status: ContentStatus;
  created_at: string;
}

export interface Newsletter {
  id: string;
  client_id: string;
  subject: string;
  content: string; // e-mail-ready HTML
  status: NewsletterStatus;
  month: string; // first day of the month, YYYY-MM-DD
  created_at: string;
}

export interface VoiceNote {
  id: string;
  client_id: string;
  /** Storage path inside the private "voice-notes" bucket. A signed playback URL is created on read. */
  audio_url: string | null;
  file_name: string | null;
  transcription: string | null;
  created_at: string;
  /** Short-lived signed URL for playback (not stored). */
  playback_url?: string | null;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  clinic_name: string;
  instagram_handle: string | null;
  city: string | null;
  created_at: string;
}

export interface ClientContent {
  posts: Post[];
  videos: Video[];
  newsletter: Newsletter | null;
  voiceNotes: VoiceNote[];
}

export interface AppUser {
  id: string;
  email: string;
  /** True once the user has set a password (stored in user_metadata.has_password). */
  hasPassword?: boolean;
}

export interface GeneratedCaption {
  title: string;
  caption: string;
  hashtags: string[];
}
