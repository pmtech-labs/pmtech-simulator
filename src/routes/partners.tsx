import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Handshake,
  Loader2,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useState } from "react";

import { MarketingShell } from "@/components/landing/MarketingShell";
import { sendPartnerContact } from "@/services/partnerContactService";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { property: "og:image", content: "https://toppmsimulator.glacimonto.com/og-image.jpg" },
      { name: "twitter:image", content: "https://toppmsimulator.glacimonto.com/og-image.jpg" },
      { title: "Partners · Simulador PMP® para centros de formación y empresas" },
      {
        name: "description",
        content:
          "Contrato anual con plazas de alumno, panel de escuela y generación de preguntas con IA. Desde 38 €/alumno.",
      },
      { property: "og:title", content: "Partners · Simulador PMP® para centros y empresas" },
      {
        property: "og:description",
        content:
          "Contrato anual con plazas de alumno, panel de escuela y generación de preguntas con IA. Desde 38 €/alumno.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnersPage,
});

const DIFERENCIADORES = [
  {
    icon: Sparkles,
    title: "Nativo ECO 2026 / PMBOK® 8",
    body: "Construido desde cero sobre el examen vigente desde el 9 de julio de 2026 — no es un banco antiguo remapeado. Tus alumnos practican exactamente lo que se les va a preguntar.",
  },
  {
    icon: Target,
    title: "Motor adaptativo real",
    body: "Mide el dominio de cada alumno tarea a tarea del ECO y prioriza sus áreas débiles. Menos horas de aula perdidas repasando lo que ya dominan.",
  },
  {
    icon: TrendingUp,
    title: "Practicum interactivo, no solo test",
    body: "Casos narrativos, paneles de datos, hotspots y emparejamiento: el juicio situacional que hunde a los candidatos en el examen real.",
  },
];

const BENEFICIOS = [
  {
    icon: BarChart3,
    title: "Datos para tu tutor, no solo para el alumno",
    body: "Ves en qué dominios ECO falla el grupo y puedes ajustar la siguiente sesión con evidencia, no por intuición.",
  },
  {
    icon: ShieldCheck,
    title: "Mejor tasa de aprobados = mejor reputación",
    body: "El simulacro realista es el mayor predictor de aprobado. Súbelo y tus testimonios y renovaciones suben contigo.",
  },
  {
    icon: Rocket,
    title: "Diferencia tu programa en la propuesta comercial",
    body: "Incluir un simulador nativo ECO 2026 en español es un argumento que tu competencia hoy no puede poner en su folleto.",
  },
  {
    icon: Clock,
    title: "Cero carga operativa",
    body: "Nosotros mantenemos el banco común, las actualizaciones del estándar y la infraestructura. Tu equipo gestiona alumnos y preguntas desde un único panel.",
  },
  {
    icon: Users,
    title: "Alta de grupos en minutos",
    body: "Das de alta alumnos y revisores desde tu propio panel, sin esperar a que tramitemos cada incorporación.",
  },
  {
    icon: Handshake,
    title: "Acuerdo flexible",
    body: "Un único contrato anual para todas tus convocatorias, con facturación única.",
  },
];

const PASOS = [
  {
    n: "01",
    title: "Nos cuentas tu programa",
    body: "Número de alumnos, convocatorias al año y formato (presencial, online o mixto).",
  },
  {
    n: "02",
    title: "Recibes propuesta en 48 h",
    body: "Te proponemos el tramo anual que mejor encaja con tus alumnos y una demo con acceso completo para tu equipo docente.",
  },
  {
    n: "03",
    title: "Activa tu Panel de escuela",
    body: "Te damos acceso al Panel de escuela y das de alta a tus alumnos tú mismo, cuando quieras.",
  },
];

const CASOS = [
  {
    icon: GraduationCap,
    title: "Centros de formación y escuelas de negocio",
    body: "Añade el simulador a tu curso de preparación PMP® como valor incluido o como upsell con margen.",
  },
  {
    icon: Building2,
    title: "Empresas y departamentos de PMO",
    body: "Certifica a tu equipo interno con un plan de estudio medible y reporting agregado del avance.",
  },
  {
    icon: Users,
    title: "Formadores y consultores independientes",
    body: "Ofrece práctica ilimitada a tus alumnos sin construir ni mantener tu propio banco de preguntas.",
  },
];

const FAQ_PARTNERS = [
  {
    q: "¿Hay un mínimo de alumnos?",
    a: "El tramo Inicio cubre hasta 15 alumnos al año. Si prefieres no comprometerte, el tramo Sin compromiso te permite pagar solo los alumnos que des de alta.",
  },
  {
    q: "¿Podemos probarlo antes de contratar?",
    a: "Sí. Damos acceso completo gratuito a tu equipo docente durante la evaluación, sin compromiso.",
  },
  {
    q: "¿Podemos crear nuestras propias preguntas?",
    a: "Sí. Generas preguntas con nuestra IA dentro de la cuota de tu tramo. Cada una pasa una auditoría de calidad automática y tu equipo decide cuáles publicar. Solo las ven tus alumnos.",
  },
  {
    q: "¿Puedo usarlo con la marca de mi academia?",
    a: "Sí. Subes tu logo y eliges tus colores desde el Panel de escuela, y tus alumnos entran por una página de acceso propia con tu marca. En el tramo Pro puedes tener además un subdominio propio.",
  },
  {
    q: "¿Qué pasa si cambia el estándar del PMI®?",
    a: "Las actualizaciones de contenido están incluidas en el contrato: mantenemos el banco alineado al ECO vigente.",
  },
];

const PRICING_TIERS = [
  { name: "Inicio", students: "15", price: "55 €", total: "825 €", questions: "30", highlight: false },
  { name: "Estándar", students: "40", price: "45 €", total: "1.800 €", questions: "75", highlight: true },
  { name: "Pro", students: "80", price: "38 €", total: "3.040 €", questions: "150", highlight: false },
  { name: "Sin compromiso", students: "Los que necesites", price: "60 €", total: "según alumnos", questions: "20", highlight: false },
];

function PartnersPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" />
            Para centros de formación y empresas
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold leading-tight sm:text-5xl">
            Sube la tasa de aprobados de tus alumnos{" "}
            <span className="text-accent-ink">con el simulador PMP® que nadie más tiene</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Un contrato anual con plazas de alumno para el único simulador en español construido
            nativamente para el examen actual (ECO 2026 / PMBOK® 8), con panel de escuela y
            generación de preguntas con IA. Te preparamos la propuesta en menos de 48 horas.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#contacto"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Pedir propuesta para mi centro
            </a>
            <a
              href="#pricing"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold transition-colors hover:border-accent/40"
            >
              Ver precios
            </a>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Demo gratuita para tu equipo docente · Contrato anual · Facturación única
          </p>
        </div>

        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { k: "180", v: "preguntas por simulacro" },
            { k: "48 h", v: "para tu propuesta" },
            { k: "38 €", v: "desde, por alumno y año" },
            { k: "100 %", v: "alineado al ECO 2026" },
          ].map((s) => (
            <div key={s.v} className="rounded-xl border border-border bg-card p-4 text-center">
              <dt className="font-display text-2xl font-bold text-accent-ink">{s.k}</dt>
              <dd className="mt-1 text-[11px] leading-snug text-muted-foreground">{s.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
            Por qué un centro elige esto en vez de un banco de test genérico
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {DIFERENCIADORES.map((d) => (
              <div key={d.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/10">
                  <d.icon className="h-5 w-5 text-accent" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{d.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
          Lo que gana tu centro (no solo tu alumno)
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFICIOS.map((b) => (
            <div key={b.title} className="rounded-2xl border border-border bg-card p-6">
              <b.icon className="h-5 w-5 text-accent" />
              <h3 className="mt-3 text-sm font-semibold">{b.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
            Encaja con tu modelo
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {CASOS.map((c) => (
              <div key={c.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/10">
                  <c.icon className="h-5 w-5 text-accent" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
          Cómo empezamos
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {PASOS.map((p) => (
            <div key={p.n} className="rounded-2xl border border-border bg-card p-6">
              <span className="font-display text-3xl font-bold text-accent-ink/70">{p.n}</span>
              <h3 className="mt-3 text-base font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
            Ya colaboramos con
          </h2>
          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-14 gap-y-8">
            <img
              src="/partners/unir-logo.svg"
              alt="UNIR — Universidad Internacional de La Rioja"
              className="h-8 w-auto opacity-80 grayscale transition-all hover:opacity-100 hover:grayscale-0 sm:h-9"
            />
            <img
              src="/partners/camara-madrid-logo.png"
              alt="Cámara de Comercio de Madrid"
              className="h-14 w-auto opacity-80 grayscale transition-all hover:opacity-100 hover:grayscale-0 sm:h-16"
            />
          </div>
        </div>
      </section>

      <section id="pricing" className="border-t border-border">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Contrato anual por escuela</h2>
            <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Cada contrato incluye plazas de alumno durante un año. Cada alta consume una plaza
              durante todo el año de contrato, y el alumno conserva el acceso hasta su finalización.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Tramo</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Alumnos/año</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Precio por alumno</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Total anual</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Preguntas IA/mes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PRICING_TIERS.map((tier) => (
                  <tr key={tier.name} className={tier.highlight ? "bg-accent/5" : undefined}>
                    <th scope="row" className="px-5 py-5 font-semibold">
                      <span className="flex flex-wrap items-center gap-2">
                        {tier.name}
                        {tier.highlight && (
                          <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold normal-case text-accent-foreground">
                            Más elegido
                          </span>
                        )}
                      </span>
                    </th>
                    <td className="px-5 py-5">{tier.students}</td>
                    <td className="px-5 py-5 font-semibold">{tier.price}</td>
                    <td className="px-5 py-5">{tier.total}</td>
                    <td className="px-5 py-5">{tier.questions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Precios por alumno y año de contrato, en EUR, IVA no incluido. Más de 80 alumnos: precio
            a medida. ¿Tu centro está en Latinoamérica? Tenemos tarifas en USD adaptadas: consúltanos.
          </p>

          <div className="mx-auto mt-8 max-w-3xl rounded-2xl border-2 border-accent bg-card p-6 text-left sm:p-8">
            <p className="text-sm font-medium">Todos los tramos incluyen</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                "Acceso completo de cada alumno al simulador (simulacros completos y medios, práctica por dominio, análisis de errores) hasta el fin del contrato.",
                "Panel de escuela: alta de alumnos y revisores, seguimiento y gestión de plazas.",
                "Generación de preguntas propias con IA, con la cuota mensual del tramo.",
                "Auditoría de calidad automática de cada pregunta y revisión por tu equipo antes de publicarla.",
                "Banco común de más de 550 preguntas originales alineadas con el ECO 2026 y la guía PMBOK® 8.",
                "Tu marca: logo, colores y página de acceso propia para tus alumnos (subdominio propio en el tramo Pro).",
                "Actualizaciones de contenido incluidas.",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <a
              href="#contacto"
              className="mx-auto mt-6 block w-full max-w-sm rounded-lg bg-accent px-6 py-3 text-center text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Solicitar propuesta
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
            Dudas habituales de un partner
          </h2>
          <div className="mt-8 space-y-4">
            {FAQ_PARTNERS.map((f) => (
              <div key={f.q} className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm font-semibold">{f.q}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contacto" className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
          Cuéntanos sobre tu centro o empresa
        </h2>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Te respondemos en menos de 48 horas laborables con una propuesta a medida.
        </p>
        <ContactForm />
      </section>
    </MarketingShell>
  );
}


function ContactForm() {
  const [nombre, setNombre] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!nombre.trim() || !empresa.trim() || !email.trim() || !mensaje.trim()) {
      setError("Rellena nombre, empresa, email y mensaje antes de enviar.");
      return;
    }
    setLoading(true);
    const result = await sendPartnerContact({ nombre, empresa, email, telefono, mensaje, website });
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? "No se pudo enviar el mensaje.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mt-8 rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
        <p className="mt-3 text-sm font-medium">Mensaje enviado — gracias por escribirnos.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Te contactaremos en menos de 48 horas laborables.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-3 rounded-2xl border border-border bg-card p-6">
      {/* Honeypot: campo oculto para navegadores humanos, visible solo para bots que rellenan todo. */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="absolute -left-[9999px]"
        aria-hidden="true"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className="text-xs font-medium text-muted-foreground">
            Nombre y apellidos
          </label>
          <input
            id="nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            autoComplete="name"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="empresa" className="text-xs font-medium text-muted-foreground">
            Empresa / centro de formación
          </label>
          <input
            id="empresa"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            autoComplete="organization"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="text-xs font-medium text-muted-foreground">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label htmlFor="telefono" className="text-xs font-medium text-muted-foreground">
            Teléfono (opcional)
          </label>
          <input
            id="telefono"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            autoComplete="tel"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>
      <div>
        <label htmlFor="mensaje" className="text-xs font-medium text-muted-foreground">
          Cuéntanos cuántos alumnos/año y qué necesitas
        </label>
        <textarea
          id="mensaje"
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          rows={4}
          className="mt-1 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
        {loading ? "Enviando..." : "Enviar mensaje"}
      </button>
    </form>
  );
}
