import { useState } from "react";
import { Bird, Check, ChevronDown, Copy, Download, FileText, Mail, MapPin, MessageCircle } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { CONTACTO_TURISMO, DOCUMENTOS, INTRO_RESERVAS, PREGUNTAS, RESERVAS, type Bi } from "@/content/reservasVisita";
import { ContactPage } from "./comun";

/** El correo es el canal principal para reservar; WhatsApp queda como alternativa. */
function ContactoReserva({ es, reserva }: { es: boolean; reserva?: string }) {
  const [copiado, setCopiado] = useState(false);
  const correo = CONTACTO_TURISMO.correos[es ? 0 : 1]!;
  const asunto = es ? `Consulta de reserva${reserva ? `: ${reserva}` : ""}` : `Booking enquiry${reserva ? `: ${reserva}` : ""}`;
  const cuerpo = es
    ? `Hola, quisiera visitar ${reserva ? `la ${reserva}` : "sus reservas naturales"}.\n\nNombre:\nPaís:\nFechas previstas:\nNúmero de personas:\nNúmero de noches:\nConsultas:\n`
    : `Hello, I would like to visit ${reserva ? `the ${reserva}` : "your nature reserves"}.\n\nName:\nCountry:\nPlanned dates:\nNumber of people:\nNumber of nights:\nQuestions:\n`;
  const saludo = es ? `Hola, quisiera información para visitar ${reserva ? `la ${reserva}` : "sus reservas naturales"}.` : `Hello, I would like information about visiting ${reserva ? `the ${reserva}` : "your nature reserves"}.`;
  async function copiar() {
    try { await navigator.clipboard.writeText(correo); setCopiado(true); window.setTimeout(() => setCopiado(false), 2500); } catch { /* sin permiso: la dirección queda a la vista */ }
  }
  return <div className="space-y-2">
    <a href={`mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"><Mail className="size-5" aria-hidden="true" />{es ? "Reservar por correo" : "Book by email"}</a>
    <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
      <button type="button" onClick={() => void copiar()} className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-deep hover:underline" aria-label={es ? `Copiar el correo ${correo}` : `Copy the email ${correo}`}>{correo}{copiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}<span role="status" className="text-xs font-normal text-muted-foreground">{copiado ? (es ? "Copiado" : "Copied") : ""}</span></button>
      <a href={`https://wa.me/${CONTACTO_TURISMO.whatsapp}?text=${encodeURIComponent(saludo)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-brand-deep hover:underline"><MessageCircle className="size-4" aria-hidden="true" />{es ? "o escribe por WhatsApp" : "or message us on WhatsApp"}</a>
    </div>
  </div>;
}

export default function VisitaNuestrasReservas() {
  const { lang } = useI18n();
  const es = lang === "es";
  const t = (x: Bi) => (es ? x.es : x.en);

  return <ContactPage
    title={es ? "Visita nuestras reservas" : "Visit our reserves"}
    description={es ? "Descubre los singulares paisajes y la vida silvestre de Bolivia, con un viaje de ecoturismo que apoya la conservación de la naturaleza y el empoderamiento de la gente." : "Discover Bolivia’s wildlands and wildlife, with an ecotourism trip that supports nature conservation and empowerment of local people."}
  >
    <div className="max-w-4xl space-y-4 leading-relaxed text-muted-foreground sm:text-lg">
      {INTRO_RESERVAS.map((p) => <p key={p.es}>{t(p)}</p>)}
    </div>

    <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
      {RESERVAS.map((r) => <article key={r.id} id={r.id} className="scroll-mt-28 overflow-hidden rounded-3xl border border-border bg-background shadow-card">
        <img src={r.imagen} alt={t(r.alt)} loading="lazy" className="aspect-[16/9] w-full object-cover" />
        <div className="p-5 sm:p-7">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><MapPin className="size-4 shrink-0" aria-hidden="true" />{t(r.lugar)}</p>
          <h2 className="mt-2 font-display text-2xl leading-tight text-brand-deep sm:text-3xl">{t(r.nombre)}</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{t(r.texto)}</p>
          <dl className="mt-5 grid grid-cols-3 gap-2">
            {r.cifras.map((c) => <div key={c.texto.es} className="flex flex-col rounded-2xl bg-secondary/70 px-1 py-3 text-center">
              <dt className="order-2 text-xs leading-snug text-muted-foreground">{t(c.texto)}</dt>
              <dd className="whitespace-nowrap font-display text-sm font-bold text-brand-deep sm:text-xl">{es ? c.valor : c.valor.replace("11.000", "11,000")}</dd>
            </div>)}
          </dl>
          <details className="group mt-5 rounded-2xl border border-border">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-primary [&::-webkit-details-marker]:hidden">
              {es ? "Cómo visitar la reserva" : "How to visit the reserve"}
              <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </summary>
            <div className="space-y-4 border-t border-border p-4">
              <img src={r.fotoDetalle.src} alt={t(r.fotoDetalle.alt)} loading="lazy" className="mx-auto max-w-full rounded-2xl" />
              {r.datos.map((d) => <div key={d.titulo.es}>
                <h3 className="font-semibold text-brand-deep">{t(d.titulo)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">{t(d.texto)}</p>
              </div>)}
              <a href={r.ebird} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"><Bird className="size-4" aria-hidden="true" />{es ? "Ver la lista de aves en eBird" : "See the bird list on eBird"}</a>
              <a href={r.ficha} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"><FileText className="size-4 shrink-0" aria-hidden="true" />{es ? "Hoja informativa para ecoturistas (PDF)" : "Ecotourist information sheet (PDF, in Spanish)"}</a>
            </div>
          </details>
          <div className="mt-5"><ContactoReserva es={es} reserva={t(r.nombre)} /></div>
        </div>
      </article>)}
    </div>

    <section className="mt-12" aria-labelledby="preguntas-reservas">
      <h2 id="preguntas-reservas" className="font-display text-2xl text-brand-deep sm:text-3xl">{es ? "Preguntas frecuentes" : "Frequently asked questions"}</h2>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-3">
        {PREGUNTAS.map((g) => <div key={g.grupo.es}>
          <h3 className="font-semibold text-primary">{t(g.grupo)}</h3>
          <div className="mt-2 divide-y divide-border rounded-2xl border border-border bg-background">
            {g.items.map((q) => <details key={q.p.es} className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-brand-deep [&::-webkit-details-marker]:hidden">{t(q.p)}<ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" /></summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{t(q.r)}</p>
            </details>)}
          </div>
        </div>)}
      </div>
    </section>

    <section className="mt-12" aria-labelledby="documentos-reservas">
      <h2 id="documentos-reservas" className="font-display text-2xl text-brand-deep sm:text-3xl">{es ? "Voluntariado e investigación en Barba Azul" : "Volunteering and research at Barba Azul"}</h2>
      {es && <p className="mt-2 text-sm text-muted-foreground">Documentos disponibles en inglés.</p>}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {DOCUMENTOS.map((d) => <a key={d.archivo} href={`/documentos/reservas/${d.archivo}`} download className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 transition-colors hover:border-primary">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="size-5" aria-hidden="true" /></span>
          <span className="min-w-0 flex-1"><span className="block font-semibold text-brand-deep">{t(d.nombre)}</span><span className="text-sm text-muted-foreground">{es ? d.detalle : d.detalle.replace(",", ".")}</span></span>
          <Download className="size-5 shrink-0 text-primary" aria-hidden="true" />
        </a>)}
      </div>
    </section>

    <section className="mt-12 grid overflow-hidden rounded-3xl bg-secondary lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="p-6 sm:p-9">
      <h2 className="font-display text-2xl text-brand-deep sm:text-3xl">{es ? "Reserva tus vacaciones" : "Book your holiday"}</h2>
      <p className="mt-3 max-w-4xl leading-relaxed text-muted-foreground">{es ? "Es posible viajar independientemente a las reservas o participar en una gira con una agencia que se especializa en observación de aves, vida silvestre y fotografía. Escríbenos y nuestro equipo te ayudará a planear unas vacaciones de observación de fauna únicas en Bolivia." : "It is possible to travel independently to the reserves or join a tour with an agency that specializes in bird watching, wildlife and photography packages. Contact us so our team can help you plan a unique wildlife watching holiday in Bolivia."}</p>
      <div className="mt-5 max-w-md"><ContactoReserva es={es} /></div>
      </div>
      <img src="/images/reservas/visitantes-en-el-corredor.jpg" alt={es ? "Visitantes descansando en el corredor, con hamacas y vista a la sabana (foto: Márton Hardy, Asociación Armonía)" : "Visitors resting on the porch, with hammocks and a view of the savanna (photo: Márton Hardy, Asociación Armonía)"} loading="lazy" className="size-full max-h-80 object-cover object-left lg:max-h-none lg:min-h-full" />
    </section>
  </ContactPage>;
}
