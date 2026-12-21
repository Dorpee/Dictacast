/**
 * Public Supabase settings for the production project.
 *
 * Both values are public by design: they are shipped to every visitor's browser
 * and Row Level Security decides what they can read. Environment variables, when
 * set, take precedence (useful for a staging project or local development).
 * The secret key (SUPABASE_SERVICE_ROLE_KEY) is NEVER stored here: it lives only
 * in the hosting provider's environment variables.
 */
export const SUPABASE_PUBLIC_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://turupuxafrvpwbipilfh.supabase.co";

export const SUPABASE_PUBLIC_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_irFXvrSlsrOMiWl9dLk_TQ_hw66wR5p";
