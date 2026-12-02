import { Mic, Newspaper, Phone, MessagesSquare, Info } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { ContactPage } from "./comun";

/** Teléfonos de prensa: [cómo se muestra, número para marcar]. */
const TELEFONOS: [string, string][] = [["71091062", "+59171091062"], ["72223179", "+59172223179"]];

export default function Prensa() {
  const { lang } = useI18n();
  const es = lang === "es";
  const temas = [
    { Icon: Info, es: "Información institucional", en: "Institutional information" },
    { Icon: Mic, es: "Entrevistas", en: "Interviews" },
    { Icon: MessagesSquare, es: "Declaraciones de nuestros especialistas", en: "Statements from our specialists" },
  ];
  return <ContactPage
    title={es ? "Contacto prensa" : "Press contact"}
    description={es ? "Consultas de medios de comunicación." : "Media enquiries."}
  >
    <section className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1.25fr_1fr]">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-background p-6 shadow-card sm:p-9">
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-primary/5" />
        <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Newspaper className="size-7" aria-hidden="true" /></span>
        <h2 className="mt-5 font-display text-3xl leading-tight text-brand-deep sm:text-4xl">{es ? "Consultas de medios de comunicación" : "Media enquiries"}</h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {es
            ? "Conoce los últimos logros y alcances de Armonía. Si eres parte de un medio de comunicación y necesitas información, entrevistas o declaraciones de nuestros especialistas, contáctanos."
            : "Learn about Armonía’s latest achievements and reach. If you work for a media outlet and need information, interviews or statements from our specialists, get in touch."}
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {temas.map(({ Icon, es: tEs, en }) => <li key={tEs} className="inline-flex items-center gap-2 rounded-[999px] bg-secondary px-3.5 py-2 text-sm font-semibold text-brand-deep">
            <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />{es ? tEs : en}
          </li>)}
        </ul>
      </div>
      <aside className="flex flex-col justify-center rounded-3xl bg-brand-deep p-6 text-white shadow-card sm:p-9">
        <h2 className="font-display text-2xl sm:text-3xl">{es ? "Escríbenos o llámanos" : "Write or call us"}</h2>
        <p className="mt-2 text-sm text-white/80">{es ? "Atendemos a periodistas y medios de todo el país." : "We assist journalists and media outlets from across the country."}</p>
        <div className="mt-6 space-y-3">
          {TELEFONOS.map(([ver, marcar]) => <a key={ver} href={`tel:${marcar}`} className="group flex min-h-14 items-center gap-4 rounded-2xl bg-white/10 px-4 py-3 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand-deep"><Phone className="size-5" aria-hidden="true" /></span>
            <span className="font-display text-2xl font-bold tracking-wide tabular-nums">{ver}</span>
            <span className="ml-auto text-xs font-semibold text-white/80 group-hover:text-white">{es ? "Llamar" : "Call"}</span>
          </a>)}
        </div>
      </aside>
    </section>
  </ContactPage>;
}
