// Bloques «Cifra destacada» y «Línea de tiempo», con el estilo del Informe de 30 años.
// Usan el color del paisaje (variable CSS --paisaje) cuando la página lo define.
import type { CSSProperties } from "react";
import { CircleCheck } from "lucide-react";
import { detectarEnlace } from "@/lib/enlaces";

export type Cifra = { valor: string; texto: string };
export type Hito = { anio: string; texto: string };
export type Resultado = { dato: string; texto: string };

/** Una línea por hito: «2005 | Comienza el programa…» (también vale «2005 — …» o «2005: …»). */
export function leerHitos(texto: string | null | undefined): Hito[] {
  return (texto || "").replace(/<[^>]+>/g, "\n").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /^([^|—–:]{1,24}?)\s*[|—–:]\s*(.+)$/.exec(l);
    return m ? { anio: m[1]!.trim(), texto: m[2]!.trim() } : { anio: "", texto: l };
  });
}

/** Bloque «Resultados»: un logro por línea, «dato | texto». Sin recortar, para que el editor conserve lo que se escribe. */
export const filasResultados = (texto: string | null | undefined): Resultado[] => (texto || "").split("\n").map((l) => {
  const i = l.indexOf("|");
  return i < 0 ? { dato: "", texto: l } : { dato: l.slice(0, i), texto: l.slice(i + 1) };
});
export const unirResultados = (filas: Resultado[]) => filas.map((f) => `${f.dato.replace(/[|\n]/g, " ")}|${f.texto.replace(/\n/g, " ")}`).join("\n");
/** Solo los logros con texto, listos para mostrar. */
export const leerResultados = (texto: string | null | undefined) =>
  filasResultados(texto).map((r) => ({ dato: r.dato.trim(), texto: r.texto.trim() })).filter((r) => r.texto);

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

const color = { "--c": "var(--paisaje, #2381C4)", "--c-texto": "var(--brand-deep)" } as CSSProperties;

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

/** Logros del programa o paisaje: el dato destacado en grande y debajo su explicación. */
export function Resultados({ titulo, items }: { titulo: string; items: Resultado[] }) {
  if (!items.length) return null;
  return <section className="rounded-3xl bg-secondary p-5 sm:p-8">
    <h2 className="font-display text-2xl leading-tight text-brand-deep sm:text-3xl">{titulo}</h2>
    <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))] gap-4">
      {items.map((r, i) => <li key={i} className="rounded-2xl border-t-4 border-primary bg-background p-5 shadow-sm">
        {r.dato
          ? <p className="break-words font-display text-3xl font-bold leading-none text-brand-deep">{r.dato}</p>
          : <CircleCheck className="size-8 text-primary" aria-hidden="true" />}
        <p className="mt-3 text-sm leading-relaxed text-tinta sm:text-base">{r.texto}</p>
      </li>)}
    </ul>
  </section>;
}

export function LineaTiempo({ hitos }: { hitos: Hito[] }) {
  if (!hitos.length) return null;
  return <div style={color} className="overflow-hidden rounded-2xl bg-[color-mix(in_srgb,var(--c)_14%,white)]">
    <ol className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:thin]">
      {hitos.map((h, i) => <li key={i} className="flex min-w-[78%] shrink-0 snap-start gap-3 border-r border-[color-mix(in_srgb,var(--c)_25%,transparent)] p-4 last:border-r-0 sm:min-w-[45%] lg:min-w-[30%] lg:shrink">
        {h.anio && <span className="shrink-0 font-display text-2xl font-bold leading-none text-[var(--c-texto)] [writing-mode:vertical-rl] rotate-180">{h.anio}</span>}
        <span className="border-l-2 border-[var(--c)] pl-3 text-sm leading-relaxed text-tinta">{h.texto}</span>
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
