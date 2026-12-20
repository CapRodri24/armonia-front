// Color del paisaje: muestra, código HEX o RGB, canales y colores del sistema visual, siempre a la vista.
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { field } from "./ui";

const SUGERIDOS = ["#F0BC08", "#60A026", "#0A7BC8", "#CC6230", "#7C8C18", "#8D47B3", "#00622E", "#2381C4"];
const aRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0);
const aHex = (rgb: number[]) => `#${rgb.map((v) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/** Acepta «#2381C4», «2381c4», «#28c», «35, 129, 196» o «rgb(35 129 196)»; null si no es un color. */
export function leerColor(texto: string): string | null {
  const t = texto.trim();
  const hex = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(t)?.[1];
  if (hex) return `#${hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex}`.toUpperCase();
  const rgb = /^(?:rgb\()?\s*(\d{1,3})[\s,;]+(\d{1,3})[\s,;]+(\d{1,3})\s*\)?$/i.exec(t)?.slice(1).map(Number);
  return rgb?.every((v) => v <= 255) ? aHex(rgb) : null;
}

export function SelectorColor({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [codigo, setCodigo] = useState(value.toUpperCase());
  useEffect(() => { setCodigo((c) => leerColor(c) === value.toUpperCase() ? c : value.toUpperCase()); }, [value]);
  const rgb = aRgb(value);
  const invalido = leerColor(codigo) === null;
  return <div role="group" aria-label="Color del paisaje" className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
    <p className="text-sm font-semibold">Color del paisaje</p>
    <div className="flex flex-wrap items-end gap-3">
      <label className="relative block size-16 shrink-0 cursor-pointer rounded-xl border border-border shadow-sm focus-within:ring-2 focus-within:ring-ring" style={{ backgroundColor: value }} title="Elegir en la paleta">
        <span className="sr-only">Elegir en la paleta</span>
        <input type="color" className="absolute inset-0 size-full cursor-pointer opacity-0" value={value.toLowerCase()} onChange={(e) => onChange(e.target.value.toUpperCase())} />
      </label>
      <label className="min-w-40 flex-1 text-sm font-medium">Código HEX o RGB
        <input className={`${field} !text-base font-semibold ${invalido ? "!border-red-400" : ""}`} value={codigo} spellCheck={false} autoComplete="off" placeholder="#2381C4 o 35, 129, 196" aria-invalid={invalido}
          onChange={(e) => { setCodigo(e.target.value); const c = leerColor(e.target.value); if (c) onChange(c); }}
          onBlur={() => setCodigo(value.toUpperCase())} />
      </label>
      <div className="flex gap-2">
        {["R", "G", "B"].map((canal, i) => <label key={canal} className="w-[4.5rem] text-sm font-medium">{canal}
          <input type="number" min={0} max={255} className={`${field} !text-base`} value={rgb[i]}
            onChange={(e) => onChange(aHex(rgb.map((v, j) => j === i ? Number(e.target.value) || 0 : v)))} />
        </label>)}
      </div>
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Colores del sistema visual">
      {SUGERIDOS.map((c) => <button key={c} type="button" title={c} aria-label={`Usar ${c}`} aria-pressed={c === value.toUpperCase()} onClick={() => onChange(c)}
        className="grid size-9 place-items-center rounded-full border-2 border-white text-white shadow ring-1 ring-border transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none" style={{ backgroundColor: c }}>{c === value.toUpperCase() && <Check className="size-4" />}</button>)}
    </div>
  </div>;
}
