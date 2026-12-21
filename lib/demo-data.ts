/**
 * Sample content for one month: 12 posts, 4 videos, 1 newsletter and 2 voice notes.
 *
 * Used by:
 *  - scripts/seed.ts        → loads "Beverly Hills Smile Studio" into Supabase
 *  - lib/demo-store.ts      → in-memory data for DEMO MODE
 *  - onboarding             → every new clinic starts with sample content in its own brand
 *
 * All copy is illustrative marketing content. It contains no patient data, photos
 * or testimonials.
 */
import { renderNewsletterHtml } from "./newsletter";
import { placeholderUrl } from "./placeholder";
import type { Client, Newsletter, Post, Video, VoiceNote } from "./types";
import { monthStart, toDay } from "./utils";

export const DEMO_CLINIC = {
  name: "Dr. Ava Morgan",
  clinic_name: "Beverly Hills Smile Studio",
  instagram_handle: "@bhsmile.demo",
  city: "Beverly Hills, CA",
  brand_color: "#0F1E3D",
  accent_color: "#C9A96A",
  services: ["Porcelain Veneers", "Teeth Whitening", "Invisalign", "Dental Implants", "Botox", "Smile Makeovers"],
};

type Ctx = Pick<Client, "clinic_name" | "city" | "brand_color" | "accent_color">;

/** {clinic} and {city} are replaced with the clinic's own details. */
const POSTS: Array<{ title: string; category: string; caption: string; hashtags: string[] }> = [
  {
    title: "Veneers vs. Bonding",
    category: "Education",
    caption:
      "Not sure whether you need veneers or bonding? Bonding is ideal for small chips and gaps and is usually done in one visit. Porcelain veneers change shape, color and length for the long term. At {clinic} we design both digitally first, so you see your result before we begin.\n\nBook your smile consultation. Link in bio.",
    hashtags: ["veneers", "dentalbonding", "smiledesign", "cosmeticdentistry"],
  },
  {
    title: "Porcelain Veneers, Explained",
    category: "Treatment spotlight",
    caption:
      "Ultra-thin porcelain, shaped by hand and matched to your face. Our veneer process: 1) digital smile design, 2) a trial smile you can preview, 3) final porcelain placed in our {city} studio.\n\nCurious what veneers would look like on you? Send us a DM.",
    hashtags: ["porcelainveneers", "smilemakeover", "luxurydentistry", "veneers"],
  },
  {
    title: "Inside Our Smile Design Studio",
    category: "Behind the scenes",
    caption:
      "Every smile at {clinic} starts on screen. We map proportions, lip line and tooth shade, then refine it together with you. No guesswork, no surprises.\n\nSave this post for your consultation day.",
    hashtags: ["digitalsmiledesign", "behindthescenes", "cosmeticdentist", "dentaltech"],
  },
  {
    title: "Does Whitening Damage Enamel?",
    category: "FAQ",
    caption:
      "Short answer: professionally supervised whitening is considered safe for healthy enamel. Some temporary sensitivity is common and fades within days. What we avoid: abrasive at-home hacks like charcoal powders.\n\nQuestions? Ask us in the comments.",
    hashtags: ["teethwhitening", "dentalfaq", "whitesmile", "enamelcare"],
  },
  {
    title: "Invisalign for Busy Professionals",
    category: "Treatment spotlight",
    caption:
      "Clear aligners that fit your calendar. Digital scans, virtual check-ins between visits and a plan built around your schedule. Straighter teeth without putting life on hold.\n\nBook a complimentary aligner assessment. Link in bio.",
    hashtags: ["invisalign", "clearaligners", "straightteeth", "busyprofessionals"],
  },
  {
    title: "Meet Your Care Team",
    category: "Team",
    caption:
      "The people behind every smile at {clinic}. From your first call to your final polish, you are cared for by the same dedicated team.\n\nSay hello in the comments.",
    hashtags: ["meettheteam", "dentalteam", "patientcare", "smilestudio"],
  },
  {
    title: "3 Habits That Stain Your Smile",
    category: "Education",
    caption:
      "1) Sipping coffee slowly all morning. 2) Red wine without water. 3) Brushing right after acidic drinks. Swap to: drink coffee in one sitting, alternate wine with water, and wait 30 minutes before brushing.\n\nShare with a coffee lover.",
    hashtags: ["whiteteeth", "smiletips", "dentalcare", "coffeelover"],
  },
  {
    title: "Our 3D Digital Scanner",
    category: "Technology",
    caption:
      "No more goopy impression trays. Our 3D scanner captures your entire smile in minutes, so treatments are planned with precision and comfort.\n\nTechnology you can feel. Book your visit.",
    hashtags: ["3dscanner", "digitaldentistry", "dentaltechnology", "comfortfirst"],
  },
  {
    title: "How Long Do Veneers Last?",
    category: "FAQ",
    caption:
      "With good care, porcelain veneers commonly last 10 to 15 years or more. The secret: regular cleanings, a night guard if you grind, and no opening packages with your teeth.\n\nPlanning veneers? Let's talk. Link in bio.",
    hashtags: ["veneers", "dentalfaq", "smilecare", "cosmeticdentistry"],
  },
  {
    title: "Your Smile Makeover Consultation",
    category: "Treatment spotlight",
    caption:
      "What happens in a smile makeover consultation at {clinic}: photos and a 3D scan, a conversation about your goals, and a personalized plan with clear timelines and pricing.\n\nReserve your consultation today.",
    hashtags: ["smilemakeover", "consultation", "luxurydentistry", "newsmile"],
  },
  {
    title: "The Event-Ready Smile Package",
    category: "Seasonal",
    caption:
      "Wedding, gala or big presentation coming up? Our Event-Ready package combines professional whitening and a polish in one visit. Limited appointments this month in {city}.\n\nDM \"EVENT\" to reserve yours.",
    hashtags: ["eventready", "weddingsmile", "teethwhitening", "glowup"],
  },
  {
    title: "Your Smile Maintenance Plan",
    category: "Education",
    caption:
      "Beautiful results deserve protection: cleanings every 6 months, a custom night guard if you clench, and whitening touch-ups when you need them. We will remind you, you just show up.\n\nSave this for later.",
    hashtags: ["smilecare", "dentalhygiene", "preventivecare", "healthysmile"],
  },
];

const VIDEOS: Array<{ title: string; duration: number; script: string }> = [
  {
    title: "What Getting Veneers Actually Feels Like",
    duration: 45,
    script:
      "HOOK (0-3s): \"Do veneers hurt?\" Here's the honest answer.\nBODY (3-35s): Doctor explains numbing, the trial smile, and what patients usually feel the next day.\nCTA (35-45s): \"Thinking about veneers? Book a consultation at {clinic}. Link in bio.\"",
  },
  {
    title: "A Morning at {clinic}",
    duration: 55,
    script:
      "HOOK (0-3s): 7:00 AM, before the first patient arrives.\nBODY (3-45s): Quick cuts: lights on, sterilization, team huddle, smile design screen, first patient welcome.\nCTA (45-55s): \"Come see us in {city}.\"",
  },
  {
    title: "Whitening Myths in 30 Seconds",
    duration: 32,
    script:
      "HOOK (0-3s): \"Charcoal toothpaste whitens teeth.\" Myth.\nBODY (3-25s): Three myths, three facts, text on screen.\nCTA (25-32s): \"Want a safe, brighter smile? Book professional whitening.\"",
  },
  {
    title: "Your First Consultation, Step by Step",
    duration: 48,
    script:
      "HOOK (0-3s): Nervous about your first visit? Watch this.\nBODY (3-40s): Walkthrough: arrival, photos, 3D scan, conversation with the doctor, your plan.\nCTA (40-48s): \"Your first step is one message away. Link in bio.\"",
  },
];

const fill = (s: string, c: Ctx) => s.replaceAll("{clinic}", c.clinic_name).replaceAll("{city}", c.city || "our studio");

/** Mondays, Wednesdays and Fridays of the month (any month has at least 12). */
function postingDays(monthDate: Date): Date[] {
  const days: Date[] = [];
  const d = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  while (d.getMonth() === monthDate.getMonth()) {
    if ([1, 3, 5].includes(d.getDay())) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days.slice(0, 12);
}

const BEST_TIME: Record<number, string> = { 1: "11:00 AM", 3: "7:00 PM", 5: "12:30 PM" };

/**
 * Build one month of sample content for a clinic.
 * Status follows the calendar: past dates are "posted", the next week is "ready", the rest "draft".
 */
export function buildSampleContent(client: Ctx & { id: string }, now = new Date()) {
  const created = new Date().toISOString();
  const today = toDay(now);
  const inAWeek = toDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));
  const days = postingDays(now);

  const posts: Post[] = POSTS.map((p, i) => {
    const day = toDay(days[i]);
    const status = day < today ? "posted" : day <= inAWeek ? "ready" : "draft";
    const title = fill(p.title, client);
    return {
      id: crypto.randomUUID(),
      client_id: client.id,
      title,
      caption: fill(p.caption, client),
      hashtags: p.hashtags.map((h) => `#${h}`),
      image_url: placeholderUrl({ kind: "post", title, category: p.category, brand: client.brand_color, accent: client.accent_color, clinic: client.clinic_name }),
      status,
      scheduled_date: day,
      best_time: BEST_TIME[days[i].getDay()] ?? "12:00 PM",
      category: p.category,
      // Illustrative engagement numbers for posts already published.
      engagement_score: status === "posted" ? [412, 268, 535, 301, 389, 244, 476, 330, 298, 361, 510, 287][i] : null,
      created_at: created,
    };
  });

  const videoStatus: Video["status"][] = ["posted", "ready", "ready", "draft"];
  const videos: Video[] = VIDEOS.map((v, i) => {
    const title = fill(v.title, client);
    return {
      id: crypto.randomUUID(),
      client_id: client.id,
      title,
      video_url: null, // the edited .mp4 is uploaded by the team from /admin
      thumbnail_url: placeholderUrl({ kind: "video", title, brand: client.brand_color, accent: client.accent_color }),
      script: fill(v.script, client),
      duration_seconds: v.duration,
      status: videoStatus[i],
      created_at: created,
    };
  });

  const monthName = new Intl.DateTimeFormat("en-US", { month: "long" }).format(now);
  const subject = `Your ${monthName} smile guide`;
  const newsletter: Newsletter = {
    id: crypto.randomUUID(),
    client_id: client.id,
    subject,
    status: "ready",
    month: monthStart(now),
    created_at: created,
    content: renderNewsletterHtml({
      clinicName: client.clinic_name,
      brandColor: client.brand_color,
      accentColor: client.accent_color,
      subject,
      preheader: "A seasonal offer, one easy tip and what's new at the studio.",
      greeting: `Hello from all of us at ${client.clinic_name}. Here is what's new this month.`,
      sections: [
        { heading: "This month's offer", body: "Book a professional whitening session this month and receive a complimentary polish at your next cleaning." },
        { heading: "One easy tip", body: "Drink a glass of water with every coffee or glass of wine. It rinses away pigments and helps keep your smile bright." },
        { heading: "New in the studio", body: "Our 3D digital scanner means no more impression trays. Your next scan takes just a few minutes." },
      ],
      ctaText: "Book my visit",
      ctaUrl: "https://example.com/book",
    }),
  };

  const voiceNotes: VoiceNote[] = [
    {
      id: crypto.randomUUID(),
      client_id: client.id,
      audio_url: null,
      file_name: "week-1-veneers.m4a",
      transcription:
        "This week we finished a full set of eight porcelain veneers. The patient wanted something natural, not too white. We did a trial smile first and she loved it. I'd like to talk about how veneers can look natural when they're designed properly.",
      created_at: new Date(now.getFullYear(), now.getMonth(), 2, 9, 15).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      client_id: client.id,
      audio_url: null,
      file_name: "week-1-whitening.m4a",
      transcription:
        "A lot of patients are asking about whitening before the holidays. I want people to know professional whitening is safe, and that the charcoal stuff online can actually be abrasive. We also have a new 3D scanner the team loves.",
      created_at: new Date(now.getFullYear(), now.getMonth(), 4, 18, 40).toISOString(),
    },
  ];

  return { posts, videos, newsletter, voiceNotes };
}
