// Envío de noticias, programas y paisajes al servidor (traducción incluida).
// Vive fuera de los editores para que los pendientes sin conexión se puedan subir desde cualquier pantalla del panel.
import { actualizarNoticia, crearNoticia, listarNoticias, type NoticiaEntrada } from "@/api/noticiasApi";
import { actualizarPrograma, crearPrograma, listarProgramas, type ProgramaEntrada } from "@/api/programasApi";
import { actualizarPaisaje, crearPaisaje, listarPaisajes, type BloquePaisaje, type PaisajeEntrada } from "@/api/paisajesApi";
import { CATEGORIA_REDES, esRedNoticia, REDES_NOTICIAS } from "@/config/redesNoticias";
import { filasResultados, unirResultados } from "@/components/contenido/BloquesNarrativos";
import { plain, sanitize } from "./datos";
import { withTranslator } from "./traduccion";

export type Modulo = "noticias" | "programas" | "paisajes";
export type BloqueLocal = BloquePaisaje & { localId: string };
/** Borrador de cualquiera de los tres editores. */
export type BorradorBase = { titulo_es: string; titulo_en: string; bloques: BloqueLocal[] };
export type BorradorNoticia = Omit<NoticiaEntrada, "bloques"> & { id_noticia?: string; bloques: BloqueLocal[] };
export type BorradorPrograma = Omit<ProgramaEntrada, "bloques"> & { id_programa?: string; bloques: BloqueLocal[] };
export type BorradorPaisaje = Omit<PaisajeEntrada, "bloques"> & { id_paisaje?: string; bloques: BloqueLocal[] };

/** Bloques con texto que se traduce al inglés al guardar. */
export const TEXTOS: string[] = ["parrafo", "subtitulo", "cifra", "linea_tiempo", "resultados"];

export class ErrorBloque extends Error {
  constructor(message: string, public destino: string) { super(message); }
}

const ERROR_RED = "No se pudo conectar con el servidor.";
export const esErrorRed = (error: unknown) => error instanceof Error && error.message === ERROR_RED;
export const esErrorSesion = (error: unknown) => error instanceof Error && /sesi[oó]n/i.test(error.message);

export async function traducirCamposPendientes<T extends BorradorBase>(origen: T): Promise<T> {
  const traducido: T = {
    ...origen,
    bloques: origen.bloques.map((bloque) => ({
      ...bloque,
      ...(bloque.imagen ? { imagen: { ...bloque.imagen } } : {}),
      ...(bloque.imagenes ? { imagenes: bloque.imagenes.map((imagen) => ({ ...imagen })) } : {}),
    })),
  };
  const faltaIngles = (traducido.titulo_es.trim() && !traducido.titulo_en.trim()) ||
    traducido.bloques.some((bloque) =>
      (TEXTOS.includes(bloque.tipo) && plain(bloque.texto_es || "") && !plain(bloque.texto_en || "")) ||
      (bloque.pie_es?.trim() && !bloque.pie_en?.trim())
    );
  if (!faltaIngles) return traducido;

  await withTranslator(async (traducir) => {
    if (traducido.titulo_es.trim() && !traducido.titulo_en.trim()) {
      traducido.titulo_en = await traducir(traducido.titulo_es);
    }
    for (const bloque of traducido.bloques) {
      if (TEXTOS.includes(bloque.tipo) &&
          plain(bloque.texto_es || "") && !plain(bloque.texto_en || "")) {
        if (bloque.tipo === "resultados") {
          // Cada parte se traduce por separado para no perder la separación «dato | texto».
          const filas = [];
          for (const f of filasResultados(bloque.texto_es)) filas.push({ dato: /[a-záéíóúñ]/i.test(f.dato) ? await traducir(f.dato) : f.dato, texto: await traducir(f.texto) });
          bloque.texto_en = unirResultados(filas);
        } else bloque.texto_en = await traducir(bloque.texto_es || "", bloque.tipo === "parrafo");
      }
      if (bloque.pie_es?.trim() && !bloque.pie_en?.trim()) {
        bloque.pie_en = await traducir(bloque.pie_es);
      }
    }
  });
  return traducido;
}

async function preparar<T extends BorradorBase>(borrador: T): Promise<T> {
  const traducido = await traducirCamposPendientes(borrador);
  if (!traducido.titulo_en.trim()) throw new Error("No se pudo traducir el título al inglés. Inténtalo de nuevo.");
  const incompleto = traducido.bloques.find((bloque) => TEXTOS.includes(bloque.tipo) && !plain(bloque.texto_en || ""));
  if (incompleto) throw new ErrorBloque("No se pudo traducir uno de los bloques al inglés. Inténtalo de nuevo.", `bloque-${incompleto.localId}`);
  return traducido;
}

const sinLocal = (bloques: BloqueLocal[]): BloquePaisaje[] => bloques.map(({ localId, ...bloque }) => bloque);
const credito = (html: string) => plain(html) ? sanitize(html).trim() : "";

/** `clave` identifica el envío de un registro nuevo: al reintentar, el servidor no crea otro. */
export async function guardarNoticia(b: BorradorNoticia, clave: string): Promise<void> {
  let datos: NoticiaEntrada;
  if (b.id_categoria_noticia === CATEGORIA_REDES) {
    const nombre = esRedNoticia(b.red_social) ? REDES_NOTICIAS[b.red_social].nombre : "";
    datos = { titulo_es: nombre, titulo_en: nombre, fecha_publicacion: b.fecha_publicacion, autor: "", fotos_por: "", texto_imagenes_por: "",
      red_social: b.red_social, red_url: b.red_url.trim(), id_programa: "", id_categoria_noticia: b.id_categoria_noticia, bloques: [] };
  } else {
    const t = await preparar(b);
    const conjunto = credito(t.texto_imagenes_por);
    datos = { titulo_es: t.titulo_es, titulo_en: t.titulo_en, fecha_publicacion: t.fecha_publicacion,
      autor: conjunto ? "" : credito(t.autor), fotos_por: conjunto ? "" : t.fotos_por.trim(), texto_imagenes_por: conjunto,
      red_social: "", red_url: "", id_programa: t.id_programa, id_categoria_noticia: t.id_categoria_noticia, bloques: sinLocal(t.bloques) };
  }
  if (b.id_noticia) await actualizarNoticia(b.id_noticia, datos);
  else await crearNoticia({ ...datos, clave_cliente: clave });
}

export async function guardarPrograma(b: BorradorPrograma, clave: string): Promise<void> {
  const t = await preparar(b);
  const datos: ProgramaEntrada = { titulo_es: t.titulo_es, titulo_en: t.titulo_en, id_paisaje: t.id_paisaje, categoria: t.categoria ?? "programa", bloques: sinLocal(t.bloques) };
  if (b.id_programa) await actualizarPrograma(b.id_programa, datos);
  else await crearPrograma({ ...datos, clave_cliente: clave });
}

/** Textos del inicio en ambos idiomas; solo traduce lo que falta. */
export async function traducirHome(b: BorradorPaisaje) {
  const subtitulo = b.home_subtitulo_es?.trim() || "", texto = b.home_texto_es?.trim() || "";
  const en = { subtitulo: subtitulo ? b.home_subtitulo_en?.trim() || "" : "", texto: texto ? b.home_texto_en?.trim() || "" : "" };
  if ((subtitulo && !en.subtitulo) || (texto && !en.texto)) await withTranslator(async (traducir) => {
    if (subtitulo && !en.subtitulo) en.subtitulo = await traducir(subtitulo);
    if (texto && !en.texto) en.texto = await traducir(texto);
  });
  return { home_subtitulo_es: subtitulo, home_subtitulo_en: en.subtitulo, home_texto_es: texto, home_texto_en: en.texto };
}

export async function guardarPaisaje(b: BorradorPaisaje, clave: string): Promise<void> {
  const t = await preparar(b);
  const datos: PaisajeEntrada = { titulo_es: t.titulo_es, titulo_en: t.titulo_en, color: t.color, bloques: sinLocal(t.bloques) };
  // Un borrador anterior a estos campos no los envía y el servidor conserva los que tenga.
  if (b.mostrar_home !== undefined) Object.assign(datos, {
    mostrar_home: b.mostrar_home, linea_grafica: b.linea_grafica || null, orden_home: b.orden_home || 1, portada: b.portada ?? null, ...await traducirHome(b),
  });
  if (b.id_paisaje) await actualizarPaisaje(b.id_paisaje, datos);
  else await crearPaisaje({ ...datos, clave_cliente: clave });
}

export async function guardarBorrador(modulo: Modulo, borrador: BorradorBase, clave: string): Promise<void> {
  if (modulo === "noticias") return guardarNoticia(borrador as BorradorNoticia, clave);
  if (modulo === "programas") return guardarPrograma(borrador as BorradorPrograma, clave);
  return guardarPaisaje(borrador as BorradorPaisaje, clave);
}

/** Versión actual en el servidor: sirve para no pisar cambios hechos por otra persona. `null` si ya no existe. */
export async function versionServidor(modulo: Modulo, id: string): Promise<string | null> {
  if (modulo === "noticias") return (await listarNoticias()).find((n) => n.id_noticia === id)?.updated_at ?? null;
  if (modulo === "programas") return (await listarProgramas()).find((p) => p.id_programa === id)?.updated_at ?? null;
  return (await listarPaisajes()).find((p) => p.id_paisaje === id)?.updated_at ?? null;
}
