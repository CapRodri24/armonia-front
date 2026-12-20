// LÍNEAS GRÁFICAS de los paisajes. Este es el único lugar donde se definen.
//
// Para añadir una: copia un renglón de LINEAS_GRAFICAS y cambia sus datos.
//   id     → identificador que se guarda en la base (paisaje.linea_grafica). Minúsculas, números y guiones.
//            No lo cambies ni lo borres si ya hay un paisaje que lo usa.
//   nombre → como aparece en la administración.
//   d      → el trazo SVG: UNA sola línea abierta, dibujada de izquierda a derecha en un lienzo de 120 × 24.
//   clave  → opcional: reconoce la línea por el nombre cuando un paisaje o un área no tiene una elegida.
// El color no va aquí: es el «Color del paisaje» de la administración.

export type LineaGrafica = { id: string; nombre: string; d: string; clave?: RegExp };

export const LINEAS_GRAFICAS: LineaGrafica[] = [
  // El bosque seco «interandino» va antes que los Andes para que el nombre no se confunda.
  { id: "seco", nombre: "Escalones (Bosque Seco)", clave: /seco|interandino|valles/, d: "M3 20 L16 20 L23 14 L43 14 L51 5 L73 5 L79 12 L95 12 L100 17 L117 17" },
  { id: "beni", nombre: "Ondulación suave (Beni)", clave: /beni|pastizal|moxos/, d: "M3 15 C14 10 24 10 34 13 C44 16 52 17 62 14 C72 11 80 9 90 12 C100 15 110 15 117 12" },
  { id: "yungas", nombre: "Colina (Yungas)", clave: /yunga/, d: "M3 19 C16 17 26 6 44 5 C60 4 66 14 76 17 C88 20 104 17 117 19" },
  { id: "andes", nombre: "Montañas (Andes)", clave: /andes altos|alto andino|altiplano/, d: "M3 21 L30 10 L42 16 L62 3 L82 16 L92 11 L117 21" },
  { id: "amazonia", nombre: "Río (Amazonía)", clave: /amazon/, d: "M3 20 C12 12 38 14 54 14 C70 14 76 7 64 5 C55 4 57 1 70 1 C88 1 106 4 117 9" },
  { id: "nacional", nombre: "Arco amplio (Impacto Nacional)", clave: /programas clave|impacto nacional|alcance nacional|kba/, d: "M3 17 C28 7 92 7 117 17" },
];

/** Eje del sistema visual, para lo que no tiene una línea propia. */
const LINEA_MADRE = "M3 14 C23 7 39 7 60 12 C80 17 96 17 117 9";

const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Trazo de una línea: primero la elegida en la administración, después la que corresponde al nombre. */
export function trazoLinea(id: string | null | undefined, nombre = ""): string {
  const n = normalizar(nombre);
  return (LINEAS_GRAFICAS.find((l) => l.id === id) ?? LINEAS_GRAFICAS.find((l) => l.clave?.test(n)))?.d ?? LINEA_MADRE;
}
