// Firma visual de cada paisaje: la línea de su ícono (ondulación, colina, montañas, escalones o río)
// dibujada con el color que se eligió en el panel.

const COLOR_BASE = "#2381C4";

export const colorPaisaje = (color: string | null | undefined) => (color && /^#[0-9a-f]{6}$/i.test(color) ? color : COLOR_BASE);

function luminancia(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** Versión del color que se lee bien como texto sobre fondo blanco (contraste ≥ 4.5:1). */
export function colorTexto(color: string) {
  let [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let n = 0; n < 40 && 1.05 / (luminancia(`#${[r, g, b].map((v) => v!.toString(16).padStart(2, "0")).join("")}`) + 0.05) < 4.5; n++) {
    [r, g, b] = [r, g, b].map((v) => Math.round(v! * 0.92));
  }
  return `#${[r, g, b].map((v) => v!.toString(16).padStart(2, "0")).join("")}`;
}

/** Variables CSS para usar el color del paisaje en una sección. */
export const varsPaisaje = (color: string | null | undefined) => {
  const c = colorPaisaje(color);
  return { "--paisaje": c, "--paisaje-texto": colorTexto(c), "--paisaje-suave": `${c}12` } as React.CSSProperties;
};

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Geometrías territoriales del sistema visual de Armonía.
const GEOMETRIAS = {
  beni: "M4 20 C18 14 30 14 44 19 C58 24 70 24 84 19 C96 15 106 15 116 18",
  yungas: "M4 26 C22 26 30 8 50 8 C68 8 74 22 92 22 C104 22 110 24 116 26",
  andes: "M4 28 L30 12 L46 22 L70 4 L88 18 L100 12 L116 22",
  seco: "M4 26 L30 26 L34 16 L52 16 L58 6 L80 6 L84 16 L100 16 L104 24 L116 24",
  amazonia: "M10 26 C40 32 60 18 40 14 C22 10 52 2 78 4 C100 6 112 4 116 2",
  // Impacto Nacional: arco amplio y suave.
  nacional: "M4 22 C30 8 90 8 116 22",
};
/** Línea madre: eje del sistema visual, para los paisajes sin geometría propia. */
const LINEA_MADRE = "M4 20 C24 12 40 12 60 17 C80 22 96 22 116 14";

/** Geometría según el nombre; null si el paisaje no tiene una propia. */
function geometria(nombre: string): string | null {
  const n = normalizar(nombre);
  // El bosque seco «interandino» se revisa antes que los Andes.
  if (/seco|interandino|valles/.test(n)) return GEOMETRIAS.seco;
  if (/beni|pastizal|moxos/.test(n)) return GEOMETRIAS.beni;
  if (/yunga/.test(n)) return GEOMETRIAS.yungas;
  if (/andes altos|alto andino|altiplano/.test(n)) return GEOMETRIAS.andes;
  if (/amazon/.test(n)) return GEOMETRIAS.amazonia;
  if (/programas clave|impacto nacional|alcance nacional|kba/.test(n)) return GEOMETRIAS.nacional;
  return null;
}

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

export function LineaPaisaje({ nombre, color, className = "h-8 w-32" }: { nombre: string; color: string | null | undefined; className?: string }) {
  const n = normalizar(nombre);
  // El mapa general reúne a todos los paisajes: se dibuja la trama nacional completa.
  if (/mapa|general/.test(n)) return <TramaNacional className={className} />;
  return <svg viewBox="0 0 120 32" aria-hidden="true" className={className} fill="none">
    <path d={geometria(nombre) ?? LINEA_MADRE} stroke={colorPaisaje(color)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

/** Texto blanco u oscuro según el color de fondo (por ejemplo, botones amarillos con texto oscuro). */
export const textoSobre = (color: string | null | undefined) => {
  const l = luminancia(colorPaisaje(color));
  // Se elige el que más contrasta: blanco o el azul oscuro de la marca.
  return 1.05 / (l + 0.05) >= (l + 0.05) / (luminancia("#0b2a44") + 0.05) ? "#ffffff" : "#0b2a44";
};
