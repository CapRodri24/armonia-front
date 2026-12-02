// Bloques «Cifra destacada» y «Línea de tiempo», con el estilo del Informe de 30 años.
// Usan el color del paisaje (variable CSS --paisaje) cuando la página lo define.
import type { CSSProperties } from "react";
import { detectarEnlace } from "@/lib/enlaces";

export type Cifra = { valor: string; texto: string };
export type Hito = { anio: string; texto: string };

/** Una línea por hito: «2005 | Comienza el programa…» (también vale «2005 — …» o «2005: …»). */
export function leerHitos(texto: string | null | undefined): Hito[] {
  return (texto || "").replace(/<[^>]+>/g, "\n").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /^([^|—–:]{1,24}?)\s*[|—–:]\s*(.+)$/.exec(l);
    return m ? { anio: m[1]!.trim(), texto: m[2]!.trim() } : { anio: "", texto: l };
  });
}

/** Agrupa bloques «cifra» seguidos para mostrarlos juntos en una fila. */
export function agruparCifras<T>(items: T[], esCifra: (item: T) => boolean): ({ tipo: "cifras"; items: T[] } | { tipo: "uno"; item: T })[] {
  const out: ({ tipo: "cifras"; items: T[] } | { tipo: "uno"; item: T })[] = [];
  for (const item of items) {
    const ultimo = out[out.length - 1];
    if (esCifra(item)) { if (ultimo?.tipo === "cifras") ultimo.items.push(item); else out.push({ tipo: "cifras", items: [item] }); }
    else out.push({ tipo: "uno", item });
  }
  return out;
}

const color = { "--c": "var(--paisaje, #2381C4)", "--c-texto": "var(--paisaje-texto, #1c6aa3)" } as CSSProperties;

export function GrupoCifras({ cifras }: { cifras: Cifra[] }) {
  if (!cifras.length) return null;
  const columnas = cifras.length === 1 ? "sm:grid-cols-1 sm:max-w-sm" : cifras.length === 2 ? "sm:grid-cols-2" : cifras.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3";
  return <div style={color} className={`grid grid-cols-2 gap-3 ${columnas}`}>
    {cifras.map((c, i) => <div key={i} className={`flex flex-col justify-center rounded-2xl border border-[color-mix(in_srgb,var(--c)_35%,transparent)] bg-[color-mix(in_srgb,var(--c)_9%,white)] px-4 py-5 text-center ${cifras.length % 2 === 1 && i === cifras.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}>
      <span className="font-display text-3xl font-bold leading-none text-[var(--c-texto)] sm:text-4xl">{c.valor}</span>
      {c.texto && <span className="mt-2 text-sm leading-snug text-brand-deep">{c.texto}</span>}
    </div>)}
  </div>;
}

export function LineaTiempo({ hitos }: { hitos: Hito[] }) {
  if (!hitos.length) return null;
  return <div style={color} className="overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--c)_14%,white)]">
    <ol className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
      {hitos.map((h, i) => <li key={i} className="flex min-w-[78%] shrink-0 snap-start gap-3 border-r border-[color-mix(in_srgb,var(--c)_25%,transparent)] p-4 last:border-r-0 sm:min-w-[45%] lg:min-w-[30%] lg:shrink">
        {h.anio && <span className="shrink-0 font-display text-2xl font-bold leading-none text-[var(--c-texto)] [writing-mode:vertical-rl] rotate-180">{h.anio}</span>}
        <span className="border-l-2 border-[var(--c)] pl-3 text-sm leading-relaxed text-brand-deep">{h.texto}</span>
      </li>)}
    </ol>
  </div>;
}

export type Segmento<T> = { tipo: "cifras"; items: T[] } | { tipo: "videos"; ids: string[]; items: T[] } | { tipo: "uno"; item: T };

/** Agrupa las cifras seguidas en una fila y los videos de YouTube seguidos en una cuadrícula. */
export function segmentar<T>(items: T[], esCifra: (item: T) => boolean, url: (item: T) => string | null | undefined): Segmento<T>[] {
  const out: Segmento<T>[] = [];
  for (const item of items) {
    const ultimo = out[out.length - 1];
    if (esCifra(item)) {
      if (ultimo?.tipo === "cifras") ultimo.items.push(item); else out.push({ tipo: "cifras", items: [item] });
      continue;
    }
    const enlace = detectarEnlace(url(item));
    if (enlace?.tipo === "youtube") {
      if (ultimo?.tipo === "videos") { ultimo.ids.push(enlace.id); ultimo.items.push(item); }
      else out.push({ tipo: "videos", ids: [enlace.id], items: [item] });
    } else out.push({ tipo: "uno", item });
  }
  return out;
}
