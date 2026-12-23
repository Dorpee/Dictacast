import { headers } from "next/headers";
import Link from "next/link";
import { SampleRequestForm } from "@/components/landing/SampleRequestForm";
import { TESTIMONIALS } from "@/components/landing/testimonials";
import { Logo } from "@/components/Logo";
import { currencyFromHeaders, money } from "@/lib/currency";
import { PLAN } from "@/lib/env";
import { placeholderUrl } from "@/lib/placeholder";

const REAL_TESTIMONIALS = TESTIMONIALS.filter((t) => !t.placeholder);

/** Public marketing page (Spanish). Prices in € for Europe and US$ elsewhere. */

const GRID = [
  ["Carillas o composite", "Educación"],
  ["Así diseñamos tu sonrisa", "Detrás de cámaras"],
  ["Ortodoncia invisible sin pausas", "Tratamiento"],
  ["¿El blanqueamiento daña el esmalte?", "Preguntas"],
  ["Nuestro escáner 3D", "Tecnología"],
  ["Sonrisa lista para el verano", "Temporada"],
];

const DELIVERABLES = [
  { n: 12, title: "Publicaciones de Instagram", text: "Diseños con tu marca, textos listos con llamada a reservar, hashtags y la mejor hora para publicar." },
  { n: 8, title: "Vídeos cortos", text: "Reels, TikTok y Shorts de 30 a 60 segundos, editados y subtitulados a partir de tus clips." },
  { n: 1, title: "Newsletter para pacientes", text: "Un e-mail mensual con una oferta, un consejo y novedades de la clínica que hace volver a tus pacientes." },
  { n: 1, title: "Informe de resultados", text: "Qué publicamos, qué funcionó mejor y qué haremos el próximo mes." },
];

const STEPS = [
  { title: "Graba 2 audios a la semana", text: "Tres minutos cada uno, desde el móvil. Habla de un caso, de una pregunta de un paciente o de una novedad." },
  { title: "Nosotros creamos todo", text: "Nuestro equipo y nuestra IA convierten tus palabras en publicaciones, vídeos y newsletter con la imagen y el tono de tu clínica." },
  { title: "Aprueba y publica", text: "Todo llega a tu panel, listo para descargar, copiar y publicar. O lo publicamos por ti." },
];

const FEATURES = [
  "12 publicaciones de Instagram con textos y hashtags",
  "8 vídeos cortos editados (Reels, TikTok, Shorts)",
  "1 newsletter para pacientes, lista para enviar",
  "1 informe mensual de resultados",
  "Tus colores, tu logo y tu tono de voz",
  "Sin permanencia: cancela cuando quieras",
];

export default async function Home() {
  const currency = currencyFromHeaders(await headers());
  const price = money(PLAN.priceMonthly, currency);
  const regular = money(PLAN.regularPriceMonthly, currency);

  return (
    <main className="overflow-x-clip">
      {/* Navigation */}
      <header className="container-x flex items-center justify-between py-6">
        <Logo />
        <nav className="flex items-center gap-2 text-sm font-medium">
          <a href="#pricing" className="hidden rounded-full px-3 py-2 hover:bg-mist sm:inline">Precio</a>
          <Link href="/login" className="whitespace-nowrap rounded-full px-3 py-2 hover:bg-mist">Acceder</Link>
          <a href="#sample" className="btn-primary whitespace-nowrap">Muestra gratis</a>
        </nav>
      </header>

      {/* Hero */}
      <section className="container-x grid items-center gap-12 pb-20 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-grana-50 px-3 py-1 text-sm font-medium text-grana">Para clínicas dentales y de medicina estética de alto nivel</p>
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Creamos todo el contenido de tu clínica. Tú solo grabas 2 audios a la semana.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            12 publicaciones de Instagram, 8 vídeos cortos, una newsletter para pacientes y un informe de resultados cada mes. Hecho por nosotros, con tu marca, en un panel muy sencillo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#sample" className="btn-gold">Pide tu publicación de muestra</a>
            <a href="#how" className="btn-ghost">Cómo funciona</a>
          </div>
        </div>

        {/* Phone mock-up with a content grid */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-coral-50" aria-hidden="true" />
          <div className="rounded-[2.5rem] border-[10px] border-navy bg-white p-3 shadow-card">
            <div className="mb-3 flex items-center gap-3 px-1 pt-1">
              <span className="h-10 w-10 rounded-full bg-navy ring-2 ring-gold" />
              <div className="text-sm"><p className="font-semibold">tuclinica</p><p className="text-xs text-muted">12 publicaciones nuevas este mes</p></div>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {GRID.map(([t, c]) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={t} src={placeholderUrl({ kind: "post", title: t, category: c })} alt={`Publicación de ejemplo: ${t}`} className="aspect-[4/5] w-full rounded-md object-cover" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="bg-mist py-20">
        <div className="container-x">
          <h2 className="section-title max-w-2xl">Cada mes, directo a tu panel</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DELIVERABLES.map((d) => (
              <div key={d.title} className="card p-6">
                <p className="text-5xl font-semibold text-grana">{d.n}</p>
                <h3 className="mt-3 text-lg font-semibold">{d.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container-x py-20">
        <h2 className="section-title">Tu parte: 6 minutos a la semana</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-navy pt-5">
              <span className="text-sm font-semibold text-coral-700">Paso {i + 1}</span>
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
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Un solo plan. Todo hecho por nosotros.</h2>
            <p className="mt-4 max-w-md text-white/70">Sin permanencia, sin coste de alta y sin llamadas. Cancela cuando quieras desde tu panel.</p>
          </div>
          <div className="rounded-4xl bg-white p-8 text-navy">
            <p className="text-sm font-semibold text-grana">{PLAN.name}</p>
            <p className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="text-5xl font-semibold">{price}</span>
              <span className="text-muted">/ mes</span>
              <s className="text-lg text-muted" aria-label={`Precio normal ${regular}`}>{regular}</s>
            </p>
            <p className="mt-3 inline-block rounded-full bg-gold-50 px-3 py-1 text-sm font-semibold text-navy">Precio de fundador · plazas limitadas</p>
            <p className="mt-2 text-sm text-muted">Las primeras clínicas mantienen este precio mientras sigan con nosotros.</p>
            <ul className="mt-6 space-y-3 text-sm">
              {FEATURES.map((f) => (
                <li key={f} className="flex gap-3"><span className="font-bold text-grana" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/onboarding" className="btn-primary">Empezar</Link>
              <a href="#sample" className="btn-ghost">Primero, una muestra gratis</a>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials: only real, approved client quotes are shown. The section
          stays hidden until at least one entry in testimonials.ts is real. */}
      {REAL_TESTIMONIALS.length > 0 && (
        <section className="container-x py-20">
          <h2 className="section-title">Lo que dicen las clínicas</h2>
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
            <h2 className="section-title">Míralo primero con tu propia marca</h2>
            <p className="mt-4 text-muted">Cuéntanos sobre tu clínica. Diseñamos gratis una publicación de Instagram con tus colores y un texto escrito con tu tono. Sin compromiso.</p>
          </div>
          <SampleRequestForm />
        </div>
      </section>

      <footer className="container-x flex flex-wrap items-center justify-between gap-4 py-10 text-sm text-muted">
        <Logo />
        <p>© {new Date().getFullYear()} MKTZ Barce. Las imágenes mostradas son ilustrativas.</p>
      </footer>
    </main>
  );
}
