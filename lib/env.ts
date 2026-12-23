/**
 * Central place for environment configuration.
 * Server-only values must never be imported into client components.
 */

import { SUPABASE_PUBLIC_ANON_KEY, SUPABASE_PUBLIC_URL } from "./supabase/public-config";

export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supabaseUrl: SUPABASE_PUBLIC_URL,
  supabaseAnonKey: SUPABASE_PUBLIC_ANON_KEY,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  adminEmails: (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  demoClientEmail: (process.env.DEMO_CLIENT_EMAIL || "demo@example.com").toLowerCase(),
  openaiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "", // empty: pick automatically (lib/ai.ts)
  openaiTranscribeModel: process.env.OPENAI_TRANSCRIBE_MODEL || "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripePriceId: process.env.STRIPE_PRICE_ID || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  creatomateKey: process.env.CREATOMATE_API_KEY || "",
};

/**
 * When Supabase is not configured the app runs in DEMO MODE:
 * no login, an in-memory database preloaded with the demo clinic,
 * and payments/AI simulated. Perfect for local previews and sales demos.
 */
export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceKey,
);
export const isDemoMode = !isSupabaseConfigured;

/** Plan constants */
export const PLAN = {
  id: "done_for_you",
  name: "Contenido Hecho Para Ti",
  /** Founding rate charged at checkout, in euros or US dollars (lib/currency.ts). */
  priceMonthly: 1500,
  /** Regular price, shown crossed out next to the founding rate. */
  regularPriceMonthly: 2500,
  deliverables: { posts: 12, videos: 8, newsletters: 1, reports: 1 },
};
