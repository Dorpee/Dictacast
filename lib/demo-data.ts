/**
 * Sample content for one month (Spanish): 12 posts, 4 videos, 1 newsletter and 2 voice notes.
 *
 * Used by:
 *  - scripts/seed.ts        → loads "Clínica Sonrisa Mar (demo)" into Supabase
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
  name: "Dra. Laura Martín",
  clinic_name: "Clínica Sonrisa Mar (demo)",
  instagram_handle: "@sonrisamar.demo",
  city: "Marbella",
  brand_color: "#0B1638",
  accent_color: "#F2B705",
  services: ["Carillas de porcelana", "Blanqueamiento dental", "Ortodoncia invisible", "Implantes dentales", "Toxina botulínica", "Diseño de sonrisa"],
};

type Ctx = Pick<Client, "clinic_name" | "city" | "brand_color" | "accent_color">;

/** {clinic} and {city} are replaced with the clinic's own details. */
const POSTS: Array<{ title: string; category: string; caption: string; hashtags: string[] }> = [
  {
    title: "Carillas o composite",
    category: "Educación",
    caption:
      "¿No sabes si necesitas carillas o composite? El composite es ideal para pequeñas fracturas y espacios, y suele hacerse en una sola visita. Las carillas de porcelana cambian forma, color y longitud a largo plazo. En {clinic} diseñamos ambas opciones en digital primero, para que veas el camino antes de empezar.\n\nPide tu cita de valoración. Enlace en la bio.",
    hashtags: ["carillas", "composite", "diseñodesonrisa", "esteticadental"],
  },
  {
    title: "Carillas de porcelana, explicadas",
    category: "Tratamiento",
    caption:
      "Porcelana ultrafina, trabajada a mano y adaptada a tu rostro. Nuestro proceso: 1) diseño digital de la sonrisa, 2) una prueba que puedes ver en boca, 3) colocación final en nuestra clínica de {city}.\n\n¿Quieres saber cómo te quedarían? Escríbenos por mensaje.",
    hashtags: ["carillasdeporcelana", "diseñodesonrisa", "odontologiaestetica", "carillas"],
  },
  {
    title: "Así diseñamos tu sonrisa",
    category: "Detrás de cámaras",
    caption:
      "Cada sonrisa en {clinic} empieza en la pantalla. Analizamos proporciones, línea del labio y tono de los dientes, y lo ajustamos contigo. Sin improvisar y sin sorpresas.\n\nGuarda esta publicación para el día de tu cita.",
    hashtags: ["diseñodigitaldesonrisa", "detrasdecamaras", "clinicadental", "tecnologiadental"],
  },
  {
    title: "¿El blanqueamiento daña el esmalte?",
    category: "Preguntas",
    caption:
      "Respuesta corta: el blanqueamiento supervisado por un profesional se considera seguro para un esmalte sano. Es habitual notar algo de sensibilidad pasajera durante unos días. Lo que evitamos: trucos caseros abrasivos como el carbón activado.\n\n¿Dudas? Pregúntanos en comentarios.",
    hashtags: ["blanqueamientodental", "preguntasfrecuentes", "sonrisablanca", "cuidadodental"],
  },
  {
    title: "Ortodoncia invisible sin pausas",
    category: "Tratamiento",
    caption:
      "Alineadores transparentes que se adaptan a tu agenda. Escaneo digital, revisiones a distancia entre visitas y un plan pensado para tu ritmo. Dientes alineados sin parar tu vida.\n\nPide tu valoración de ortodoncia invisible. Enlace en la bio.",
    hashtags: ["ortodonciainvisible", "alineadores", "invisalign", "sonrisaalineada"],
  },
  {
    title: "Conoce a nuestro equipo",
    category: "Equipo",
    caption:
      "Las personas detrás de cada sonrisa en {clinic}. Desde la primera llamada hasta el último detalle, te acompaña siempre el mismo equipo.\n\nSalúdanos en comentarios.",
    hashtags: ["nuestroequipo", "equipodental", "atencionalpaciente", "clinicadental"],
  },
  {
    title: "3 hábitos que manchan tu sonrisa",
    category: "Educación",
    caption:
      "1) Tomar el café a sorbos toda la mañana. 2) Vino tinto sin agua. 3) Cepillarte justo después de bebidas ácidas. Mejor: toma el café de una vez, alterna el vino con agua y espera 30 minutos antes de cepillarte.\n\nCompártelo con alguien muy cafetero.",
    hashtags: ["dientesblancos", "consejosdentales", "cuidadodental", "cafe"],
  },
  {
    title: "Nuestro escáner 3D",
    category: "Tecnología",
    caption:
      "Adiós a las pastas de impresión. Nuestro escáner 3D registra toda tu sonrisa en minutos, para planificar cada tratamiento con precisión y comodidad.\n\nTecnología que se nota. Reserva tu visita.",
    hashtags: ["escaner3d", "odontologiadigital", "tecnologiadental", "comodidad"],
  },
  {
    title: "¿Cuánto duran las carillas?",
    category: "Preguntas",
    caption:
      "Con un buen cuidado, las carillas de porcelana suelen durar muchos años. Las claves: limpiezas periódicas, férula de descarga si aprietas los dientes y no abrir envases con la boca.\n\n¿Estás pensando en carillas? Hablemos. Enlace en la bio.",
    hashtags: ["carillas", "preguntasfrecuentes", "cuidadodental", "esteticadental"],
  },
  {
    title: "Tu primera cita de valoración",
    category: "Tratamiento",
    caption:
      "Qué pasa en una cita de valoración en {clinic}: fotos y escaneo 3D, una conversación sobre lo que buscas y un plan personalizado con plazos y presupuesto claros.\n\nReserva tu cita hoy.",
    hashtags: ["diseñodesonrisa", "citadevaloracion", "esteticadental", "nuevasonrisa"],
  },
  {
    title: "Sonrisa lista para el verano",
    category: "Temporada",
    caption:
      "¿Boda, evento o una presentación importante? Nuestro plan Sonrisa Lista combina blanqueamiento profesional y pulido en una sola visita. Plazas limitadas este mes en {city}.\n\nEscríbenos \"EVENTO\" por mensaje para reservar.",
    hashtags: ["sonrisadeboda", "blanqueamientodental", "verano", "evento"],
  },
  {
    title: "Cómo mantener tu sonrisa",
    category: "Educación",
    caption:
      "Un buen resultado merece cuidado: limpiezas cada 6 meses, férula a medida si aprietas y retoques de blanqueamiento cuando los necesites. Nosotros te lo recordamos; tú solo vienes.\n\nGuárdalo para más tarde.",
    hashtags: ["cuidadodental", "higienedental", "prevencion", "sonrisasana"],
  },
];

const VIDEOS: Array<{ title: string; duration: number; script: string }> = [
  {
    title: "¿Qué se siente al ponerse carillas?",
    duration: 45,
    script:
      "GANCHO (0-3s): \"¿Duelen las carillas?\" Te lo contamos con sinceridad.\nDESARROLLO (3-35s): La doctora explica la anestesia, la prueba de sonrisa y qué suelen notar los pacientes al día siguiente.\nLLAMADA (35-45s): \"¿Pensando en carillas? Pide tu cita en {clinic}. Enlace en la bio.\"",
  },
  {
    title: "Una mañana en {clinic}",
    duration: 55,
    script:
      "GANCHO (0-3s): 8:00, antes del primer paciente.\nDESARROLLO (3-45s): Planos rápidos: luces, esterilización, reunión del equipo, diseño de sonrisa en pantalla, bienvenida al primer paciente.\nLLAMADA (45-55s): \"Ven a conocernos en {city}.\"",
  },
  {
    title: "Mitos del blanqueamiento en 30 segundos",
    duration: 32,
    script:
      "GANCHO (0-3s): \"La pasta de carbón blanquea los dientes.\" Mito.\nDESARROLLO (3-25s): Tres mitos y tres realidades, con texto en pantalla.\nLLAMADA (25-32s): \"¿Quieres una sonrisa más luminosa de forma segura? Reserva tu blanqueamiento profesional.\"",
  },
  {
    title: "Tu primera visita, paso a paso",
    duration: 48,
    script:
      "GANCHO (0-3s): ¿Nervios por tu primera visita? Mira esto.\nDESARROLLO (3-40s): Recorrido: llegada, fotos, escaneo 3D, conversación con la doctora y tu plan.\nLLAMADA (40-48s): \"Tu primer paso está a un mensaje. Enlace en la bio.\"",
  },
];

const fill = (s: string, c: Ctx) => s.replaceAll("{clinic}", c.clinic_name).replaceAll("{city}", c.city || "nuestra clínica");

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

const BEST_TIME: Record<number, string> = { 1: "11:00", 3: "19:00", 5: "12:30" };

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
      best_time: BEST_TIME[days[i].getDay()] ?? "12:00",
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

  const monthName = new Intl.DateTimeFormat("es-ES", { month: "long" }).format(now);
  const subject = `Tu guía de sonrisa de ${monthName}`;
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
      preheader: "Una propuesta del mes, un consejo sencillo y novedades de la clínica.",
      greeting: `Un saludo de todo el equipo de ${client.clinic_name}. Estas son las novedades del mes.`,
      sections: [
        { heading: "Este mes", body: "Reserva tu blanqueamiento profesional este mes e incluimos un pulido en tu próxima limpieza." },
        { heading: "Un consejo sencillo", body: "Bebe un vaso de agua después de cada café o copa de vino. Arrastra los pigmentos y ayuda a mantener tu sonrisa luminosa." },
        { heading: "Novedad en la clínica", body: "Con nuestro escáner 3D ya no hacen falta pastas de impresión. Tu próximo escaneo dura solo unos minutos." },
      ],
      ctaText: "Reservar cita",
      ctaUrl: "https://example.com/book",
    }),
  };

  const voiceNotes: VoiceNote[] = [
    {
      id: crypto.randomUUID(),
      client_id: client.id,
      audio_url: null,
      file_name: "semana-1-carillas.m4a",
      transcription:
        "Esta semana terminamos un caso de ocho carillas de porcelana. Se buscaba algo natural, no demasiado blanco. Hicimos primero una prueba de sonrisa y gustó mucho. Me gustaría hablar de cómo las carillas pueden verse naturales cuando se diseñan bien.",
      created_at: new Date(now.getFullYear(), now.getMonth(), 2, 9, 15).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      client_id: client.id,
      audio_url: null,
      file_name: "semana-1-blanqueamiento.m4a",
      transcription:
        "Muchos pacientes preguntan por el blanqueamiento antes de las fiestas. Quiero que sepan que el blanqueamiento profesional es seguro y que los productos de carbón de internet pueden ser abrasivos. Además, tenemos un escáner 3D nuevo que encanta al equipo.",
      created_at: new Date(now.getFullYear(), now.getMonth(), 4, 18, 40).toISOString(),
    },
  ];

  return { posts, videos, newsletter, voiceNotes };
}
