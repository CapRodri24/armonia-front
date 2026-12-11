// Cada contenido de un paisaje es un programa, un proyecto o una iniciativa anterior.
export type CategoriaPrograma = "programa" | "proyecto" | "anterior";

export const CATEGORIAS_PROGRAMA: { id: CategoriaPrograma; es: string; en: string; singularEs: string; singularEn: string }[] = [
  { id: "programa", es: "Programas", en: "Programs", singularEs: "Programa", singularEn: "Program" },
  { id: "proyecto", es: "Proyectos", en: "Projects", singularEs: "Proyecto", singularEn: "Project" },
  { id: "anterior", es: "Iniciativas anteriores", en: "Past initiatives", singularEs: "Iniciativa anterior", singularEn: "Past initiative" },
];

export const categoriaDe = (c: string | null | undefined): CategoriaPrograma =>
  c === "proyecto" || c === "anterior" ? c : "programa";

/** Agrupa en el orden Programas → Proyectos → Iniciativas anteriores (solo grupos con contenido). */
export function agruparPorCategoria<T extends { categoria?: string | null }>(items: T[]) {
  return CATEGORIAS_PROGRAMA.map((c) => ({ ...c, items: items.filter((i) => categoriaDe(i.categoria) === c.id) })).filter((g) => g.items.length);
}

/** El «Mapa General de Paisajes» ya no es un paisaje del menú: el mapa vive en la página de Paisajes. */
export const esMapaGeneral = (titulo: string) => /mapa general/i.test(titulo);
