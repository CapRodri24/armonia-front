// Firma visual de cada paisaje: la línea de su ícono (ondulación, colina, montañas, escalones o río)
// dibujada con el color que se eligió en el panel.

import { trazoLinea } from "@/config/lineasGraficas";

const COLOR_BASE = "#2381C4";

export const colorPaisaje = (color: string | null | undefined) => (color && /^#[0-9a-f]{6}$/i.test(color) ? color : COLOR_BASE);

function luminancia(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** Variables CSS para usar el color del paisaje en una sección. */
export const varsPaisaje = (color: string | null | undefined) => {
  const c = colorPaisaje(color);
  return { "--paisaje": c, "--paisaje-suave": `${c}12` } as React.CSSProperties;
};

/** Trama nacional: las cinco geometrías sobre la línea madre, cada una con su color. */
function TramaNacional({ className }: { className: string }) {
  return <svg viewBox="0 0 240 40" aria-hidden="true" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 22 C14 18 24 18 34 21 C42 24 48 24 54 22" stroke="#F0BC08" strokeWidth="4" />
    <path d="M54 30 C62 30 68 14 80 14 C92 14 96 26 104 30" stroke="#60A026" strokeWidth="4" />
    <path d="M102 32 L118 18 L126 25 L138 8 L150 22 L156 18 L166 30" stroke="#0A7BC8" strokeWidth="4" />
    <path d="M164 30 L174 30 L176 24 L184 24 L188 18 L198 18 L200 24 L206 24 L208 30" stroke="#CC6230" strokeWidth="4" />
    <path d="M208 30 C220 33 228 26 220 24 C212 22 226 16 236 16" stroke="#7C8C18" strokeWidth="4" />
    <path d="M4 34 C40 28 80 38 120 33 C160 28 200 38 236 32" stroke="#0A7BC8" strokeWidth="4" />
  </svg>;
}

/** Color del trazo sobre una foto oscura: los tonos muy oscuros se aclaran para que se vean. */
export const colorSobreFoto = (color: string | null | undefined) => {
  const c = colorPaisaje(color);
  return luminancia(c) < 0.2 ? `color-mix(in srgb, ${c} 60%, white)` : c;
};

/** `linea` es la elegida en la administración; sin ella se reconoce por el nombre. `sobreFoto` aclara los tonos oscuros. */
export function LineaPaisaje({ nombre, color, linea, sobreFoto = false, className = "h-8 w-32" }: { nombre: string; color: string | null | undefined; linea?: string | null | undefined; sobreFoto?: boolean; className?: string }) {
  // El mapa general reúne a todos los paisajes: se dibuja la trama nacional completa.
  if (!linea && /mapa|general/i.test(nombre)) return <TramaNacional className={className} />;
  return <svg viewBox="0 0 120 24" aria-hidden="true" className={`overflow-visible ${className}`} fill="none">
    <path d={trazoLinea(linea, nombre)} stroke={sobreFoto ? colorSobreFoto(color) : colorPaisaje(color)} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

/** Texto blanco u oscuro según el color de fondo (por ejemplo, botones amarillos con texto oscuro). */
export const textoSobre = (color: string | null | undefined) => {
  const l = luminancia(colorPaisaje(color));
  // Se elige el que más contrasta: blanco o el azul oscuro de la marca.
  return 1.05 / (l + 0.05) >= (l + 0.05) / (luminancia("#0b2a44") + 0.05) ? "#ffffff" : "#0b2a44";
};
