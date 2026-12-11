// Listas de nombres del Informe de 30 años que se muestran debajo de las tarjetas de Nosotros.
import { ChevronDown, HeartHandshake } from "lucide-react";
import {
  AGRADECIMIENTOS, CONSULTORES, DIRECTORIO_ACTUAL, EN_MEMORIA, EXINTEGRANTES, JUNTA_ANTIGUA, JUNTA_FUNDADORA,
  type GrupoNombres, type PersonaRol,
} from "@/config/informe30";

function ListaRoles({ titulo, personas, es }: { titulo: string; personas: PersonaRol[]; es: boolean }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-3 font-display text-xl leading-tight text-brand-deep sm:text-2xl">{titulo}</h3>
      <ul className="overflow-hidden rounded-2xl border border-border bg-white">
        {personas.map((p) => (
          <li key={p.nombre} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-border px-4 py-2.5 last:border-b-0 even:bg-primary/[0.04]">
            <span className="font-medium text-brand-deep">{p.nombre}</span>
            {p.rol && <span className="text-sm text-primary">{es ? p.rol.es : p.rol.en}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Junta Directiva vigente, debajo de las tarjetas del Comité Ejecutivo. */
export function ListasJunta({ es }: { es: boolean }) {
  return (
    <div className="max-w-2xl pt-2">
      <ListaRoles titulo={es ? "Junta Directiva" : "Board of Directors"} personas={DIRECTORIO_ACTUAL.filter((p) => !p.nombre.includes("(+)"))} es={es} />
    </div>
  );
}

/** Material histórico de la Junta, en la página «Treinta años». */
export function JuntaHistorica({ es }: { es: boolean }) {
  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <figure className="flex flex-col gap-4 self-start rounded-2xl bg-brand-deep p-5 text-white sm:flex-row sm:p-6">
          <img src={EN_MEMORIA.foto} alt={EN_MEMORIA.nombre} loading="lazy" width={270} height={275}
            className="size-28 shrink-0 rounded-xl border-2 border-white/80 object-cover sm:size-32" />
          <figcaption>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/70">{es ? "En memoria de" : "In memory of"}</p>
            <p className="mt-1 font-display text-xl leading-snug">{EN_MEMORIA.nombre}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/90">{es ? EN_MEMORIA.es : EN_MEMORIA.en}</p>
          </figcaption>
        </figure>
        <ListaRoles titulo={es ? "Junta Directiva Fundadora" : "Founding Board"} personas={JUNTA_FUNDADORA} es={es} />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <ListaRoles titulo={es ? "Antiguos integrantes de la Junta Directiva" : "Former board members"} personas={JUNTA_ANTIGUA} es={es} />
      </div>
    </div>
  );
}

function Desplegable({ grupo, es, subtitulo }: { grupo: GrupoNombres; es: boolean; subtitulo?: string }) {
  return (
    <details className="group rounded-2xl border border-border bg-white shadow-sm open:shadow-md">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg leading-snug text-brand-deep sm:text-xl">{es ? grupo.titulo.es : grupo.titulo.en}</span>
          {subtitulo && <span className="mt-0.5 block text-sm text-muted-foreground">{subtitulo}</span>}
        </span>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">{grupo.nombres.length}</span>
        <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-border px-4 py-4 sm:px-5">
        <ul className="columns-1 gap-6 text-[15px] leading-relaxed text-brand-deep sm:columns-2 lg:columns-3">
          {grupo.nombres.map((n) => <li key={n} className="break-inside-avoid py-0.5">{n}</li>)}
        </ul>
        {grupo.nota && <p className="mt-3 text-sm italic text-muted-foreground">{es ? grupo.nota.es : grupo.nota.en}</p>}
      </div>
    </details>
  );
}

/** Al final de Nuestro equipo. */
export function ListasEquipo({ es }: { es: boolean }) {
  return (
    <div className="space-y-3 pt-2">
      <Desplegable grupo={CONSULTORES} es={es}
        subtitulo={es ? "Conocimiento, experiencia y compromiso al servicio de la conservación." : "Knowledge, experience and commitment in the service of conservation."} />
      <Desplegable grupo={EXINTEGRANTES} es={es}
        subtitulo={es ? "A quienes, con su trabajo y compromiso, hicieron posibles estos treinta años de conservación." : "To those whose work and commitment made these thirty years of conservation possible."} />
    </div>
  );
}

/** «Nada de esto lo hicimos solos», al final de Socios y aliados. */
export function Agradecimientos({ es }: { es: boolean }) {
  return (
    <div id="agradecimientos" className="scroll-mt-28 space-y-5">
      <div className="rounded-3xl bg-primary/5 p-6 sm:p-8">
        <HeartHandshake className="size-9 text-primary" aria-hidden="true" />
        <h3 className="mt-3 font-display text-2xl leading-tight text-brand-deep sm:text-3xl">{es ? "Nada de esto lo hicimos solos" : "We did none of this alone"}</h3>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
          {es
            ? "A las comunidades, ganaderos, instituciones, universidades, zoológicos, fundaciones y personas que han caminado junto a Armonía durante treinta años. Cada logro es también fruto de su compromiso."
            : "To the communities, ranchers, institutions, universities, zoos, foundations and people who have walked alongside Armonía for thirty years. Every achievement is also the fruit of their commitment."}
        </p>
      </div>
      <div className="space-y-3">
        {AGRADECIMIENTOS.map((g) => <Desplegable key={g.titulo.es} grupo={g} es={es} />)}
      </div>
      <p className="text-center font-display text-xl text-brand-deep">{es ? "Gracias a quienes han sido y siguen siendo parte de nuestra historia." : "Thank you to everyone who has been, and still is, part of our story."}</p>
    </div>
  );
}
