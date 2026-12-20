import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CATEGORIAS_PROGRAMA, categoriaDe } from "@/config/categoriasPrograma";
import { ArrowDown, ArrowUp, Eye, ImagePlus, Loader2, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import {
  eliminarNoticia,
  listarNoticias,
  obtenerNoticia,
  listarCategoriasNoticias,
  type CategoriaNoticia,
  type NoticiaResumen,
} from "@/api/noticiasApi";
import { listarProgramas, type ProgramaResumen } from "@/api/programasApi";
import { type ImagenPaisaje, type TipoBloquePaisaje } from "@/api/paisajesApi";
import { AdminHeading, Notice, Empty, Gallery, field, primary, secondary, panel } from "./ui";
import { AyudaEnlace, LogosEditor, PdfEditor, ResultadosEditor, VistaPreviaLogos, VistaPreviaPdf } from "./BloquesContenido";
import { EditorTexto, estilosTextoEnriquecido } from "./EditorTexto";
import { idsSegmento, useVistaSincronizada } from "./vistaSincronizada";
import { GrupoCifras, LineaTiempo, Resultados, leerHitos, leerResultados, segmentar, type Segmento } from "@/components/contenido/BloquesNarrativos";
import { EnlaceIncrustado, GrillaVideos } from "@/components/contenido/EnlaceIncrustado";
import { sanitize, plain } from "./datos";
import { ErrorBloque, esErrorRed, guardarNoticia, traducirCamposPendientes, type BloqueLocal, type BorradorNoticia } from "./guardado";
import { conCopia, useProgreso, obtenerRegistro } from "./offline";
import { confirmar } from "./Dialogo";
import { AvisoProgreso, PanelPendientes } from "./Pendientes";
import { Selector } from "./Selector";
import { TarjetaRed } from "@/components/contenido/RedSocial";
import { CATEGORIA_REDES, enlaceDeRed, esRedNoticia, REDES_NOTICIAS, type RedNoticia } from "@/config/redesNoticias";

type ErrorCampo = { mensaje: string; destino: string };
type BorradorLocal = BorradorNoticia;

const tipos: { tipo: TipoBloquePaisaje; nombre: string }[] = [
  { tipo: "parrafo", nombre: "Párrafo" },
  { tipo: "subtitulo", nombre: "Subtítulo" },
  { tipo: "imagen", nombre: "Imagen" },
  { tipo: "carrusel", nombre: "Carrusel" },
  { tipo: "logos", nombre: "Logos" },
  { tipo: "cifra", nombre: "Cifra destacada" },
  { tipo: "resultados", nombre: "Resultados" },
  { tipo: "linea_tiempo", nombre: "Línea de tiempo" },
  { tipo: "enlace", nombre: "Enlace" },
  { tipo: "pdf", nombre: "PDF" },
];

// Fecha local de hoy en formato YYYY-MM-DD (valor por defecto de la noticia).
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const vacio = (): BorradorLocal => ({ titulo_es: "", titulo_en: "", fecha_publicacion: hoy(), autor: "", fotos_por: "", texto_imagenes_por: "", red_social: "", red_url: "", id_programa: "", id_categoria_noticia: "", bloques: [] });
let numeroLocal = 0;
const idLocal = () => `bloque-${++numeroLocal}`;
const crearBloque = (tipo: TipoBloquePaisaje): BloqueLocal => ({
  localId: idLocal(), tipo, texto_es: "", texto_en: "", pie_es: "", pie_en: "", url: "",
  ...(tipo === "carrusel" || tipo === "logos" ? { imagenes: [] } : {}),
});

function errorTexto(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado.";
}

function textoImagen(img: ImagenPaisaje | undefined) {
  return img?.archivo || "";
}

function ImagenEditor({ imagen, idioma, onChange, onRemove }: {
  imagen: ImagenPaisaje | undefined;
  idioma: "es" | "en";
  onChange: (value: ImagenPaisaje) => void;
  onRemove: () => void;
}) {
  const [error, setError] = useState("");
  async function cargar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Utiliza JPG, PNG, WEBP o GIF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Cada archivo debe pesar como máximo 5 MB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onerror = () => setError("No se pudo leer la imagen.");
    reader.onload = () => {
      if (typeof reader.result === "string") onChange({
        archivo: reader.result, nombre_archivo: file.name, credito: "",
      });
    };
    reader.readAsDataURL(file);
  }
  function cambiar(campo: keyof ImagenPaisaje, valor: string) {
    if (!imagen) return;
    onChange({ ...imagen, [campo]: valor });
  }
  return (
    <div className="space-y-3 rounded-xl border border-border bg-background p-3">
      {imagen && textoImagen(imagen) && (
        <img src={textoImagen(imagen)} alt="Vista previa" className="max-h-52 w-full rounded-xl object-contain" />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${secondary} cursor-pointer`}>
          <ImagePlus className="size-4" /> {imagen ? "Reemplazar fotografía" : "Subir fotografía"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={cargar} className="sr-only" data-field-id="cargar-imagen" />
        </label>
        {imagen && <button type="button" className={`${secondary} text-red-700`} onClick={onRemove}>Quitar imagen</button>}
      </div>
      <p className="text-xs text-muted-foreground">Tamaño recomendado: 1600 × 900 px (horizontal 16:9), JPG o WebP de menos de 1 MB. Otros tamaños también se muestran completos, sin recortes.</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {imagen && <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium sm:col-span-2">Crédito fotográfico
          <input className={field} value={imagen.credito || ""} onChange={(e) => cambiar("credito", e.target.value)} />
        </label>
      </div>}
    </div>
  );
}

function VistaPrevia({ borrador, idioma }: { borrador: BorradorLocal; idioma: "es" | "en" }) {
  if (borrador.id_categoria_noticia === CATEGORIA_REDES) return esRedNoticia(borrador.red_social) && enlaceDeRed(borrador.red_social, borrador.red_url)
    ? <TarjetaRed red={borrador.red_social} url={borrador.red_url} />
    : <p className="text-sm text-muted-foreground">Elige la red social y pega su enlace para ver cómo quedará.</p>;
  const conjunto = Boolean(plain(borrador.texto_imagenes_por));
  const pintar = (seg: Segmento<BloqueLocal>) => {
    if (seg.tipo === "cifras") return <GrupoCifras key={seg.items[0]?.localId} cifras={seg.items.map((c) => ({ valor: (idioma === "es" ? c.texto_es : c.texto_en) || c.texto_es || "", texto: (idioma === "es" ? c.pie_es : c.pie_en) || c.pie_es || "" }))} />;
    if (seg.tipo === "videos") return <GrillaVideos key={seg.items[0]?.localId} ids={seg.ids} />;
    const b = seg.item;
    const texto = idioma === "es" ? b.texto_es : b.texto_en;
    const pie = idioma === "es" ? b.pie_es : b.pie_en;
    if (b.tipo === "subtitulo") return <h3 key={b.localId} className="font-display text-xl text-brand-deep">{texto}</h3>;
    if (b.tipo === "parrafo") return <div key={b.localId} className={`whitespace-pre-wrap leading-relaxed text-black ${estilosTextoEnriquecido}`} dangerouslySetInnerHTML={{ __html: sanitize(texto || "") }} />;
    if (b.tipo === "imagen") return <figure key={b.localId}>{textoImagen(b.imagen) && <img src={textoImagen(b.imagen)} alt="" className="w-full rounded-xl" />}{pie && <figcaption className="mt-2 text-xs text-muted-foreground">{pie}</figcaption>}</figure>;
    if (b.tipo === "carrusel") return <figure key={b.localId}><Gallery images={(b.imagenes || []).map((foto) => textoImagen(foto)).filter(Boolean)} />{pie && <figcaption className="mt-2 text-xs text-muted-foreground">{pie}</figcaption>}</figure>;
    if (b.tipo === "linea_tiempo") return <LineaTiempo key={b.localId} hitos={leerHitos(texto || b.texto_es)} />;
    if (b.tipo === "resultados") return <Resultados key={b.localId} titulo={pie || b.pie_es || "Resultados"} items={leerResultados(texto || b.texto_es)} />;
    if (b.tipo === "logos") return <VistaPreviaLogos key={b.localId} imagenes={b.imagenes} />;
    if (b.tipo === "pdf") return <VistaPreviaPdf key={b.localId} pdf={b.pdf} />;
    return <EnlaceIncrustado key={b.localId} url={b.url} />;
  };
  return (
    <div className="space-y-5 break-words">
      <h2 className="font-display text-3xl text-brand-deep">{idioma === "es" ? borrador.titulo_es : borrador.titulo_en || "Título"}</h2>
      {segmentar(borrador.bloques, (x) => x.tipo === "cifra", (x) => (x.tipo === "enlace" || x.tipo === "video") ? x.url : null).map((seg) => <div key={idsSegmento(seg)} data-previa={idsSegmento(seg)} className="rounded-lg outline-2 outline-offset-8 outline-transparent transition-[outline-color] data-[activa]:outline-primary/30">{pintar(seg)}</div>)}
      {conjunto && <p className="border-t border-border pt-4 text-sm italic text-muted-foreground">{idioma === "es" ? "Texto e imágenes por:" : "Text and images by:"} <span className={`font-semibold not-italic text-brand-deep ${estilosTextoEnriquecido}`} dangerouslySetInnerHTML={{ __html: sanitize(borrador.texto_imagenes_por) }} /></p>}
      {!conjunto && (borrador.fotos_por.trim() || plain(borrador.autor)) && <div className="space-y-1 border-t border-border pt-4 text-sm italic text-muted-foreground">
        {borrador.fotos_por.trim() && <p>{idioma === "es" ? "Fotos por:" : "Photos by:"} <span className="font-semibold not-italic text-brand-deep">{borrador.fotos_por.trim()}</span></p>}
        {plain(borrador.autor) && <p>{idioma === "es" ? "Texto escrito por:" : "Written by:"} <span className={`font-semibold not-italic text-brand-deep ${estilosTextoEnriquecido}`} dangerouslySetInnerHTML={{ __html: sanitize(borrador.autor) }} /></p>}
      </div>}
    </div>
  );
}

export default function NoticiasAdmin() {
  const [items, setItems] = useState<NoticiaResumen[]>([]);
  const [programas, setProgramas] = useState<ProgramaResumen[]>([]);
  const [categorias, setCategorias] = useState<CategoriaNoticia[]>([]);
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroPrograma, setFiltroPrograma] = useState("");
  const [filtroPaisaje, setFiltroPaisaje] = useState("");
  const [paisajeForm, setPaisajeForm] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [borrador, setBorrador] = useState<BorradorLocal | null>(null);
  const [idioma, setIdioma] = useState<"es" | "en">("es");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fotoError, setFotoError] = useState("");
  const progreso = useProgreso<BorradorLocal>("noticias", borrador);
  const { formulario, vista } = useVistaSincronizada(borrador !== null);
  const editando = useRef(false);
  editando.current = borrador !== null;

  async function cargar() {
    setLoading(true);
    try { const [noticias, opciones, cats] = await Promise.all([conCopia("noticias", listarNoticias), conCopia("programas", listarProgramas), conCopia("categorias", listarCategoriasNoticias)]); setItems(noticias); setProgramas(opciones); setCategorias(cats); setError(""); }
    catch (e) { setError(errorTexto(e)); }
    finally { setLoading(false); }
  }
  useEffect(() => { void cargar(); }, []);

  function patch(next: Partial<BorradorLocal>) {
    setBorrador((old) => old ? { ...old, ...next } : null);
  }
  function patchBloque(id: string, next: Partial<BloqueLocal>) {
    setBorrador((old) => old ? { ...old, bloques: old.bloques.map((b) => b.localId === id ? { ...b, ...next } : b) } : null);
  }
  function cambiarLogos(id: string, cambiar: (logos: ImagenPaisaje[]) => ImagenPaisaje[]) {
    setBorrador((old) => old ? { ...old, bloques: old.bloques.map((b) => b.localId === id ? { ...b, imagenes: cambiar(b.imagenes || []) } : b) } : null);
  }
  function mover(id: string, incremento: number) {
    setBorrador((old) => {
      if (!old) return old;
      const i = old.bloques.findIndex((b) => b.localId === id);
      const j = i + incremento;
      if (j < 0 || j >= old.bloques.length) return old;
      const bloques = [...old.bloques];
      const primero = bloques[i];
      const segundo = bloques[j];
      if (!primero || !segundo) return old;
      bloques[i] = segundo;
      bloques[j] = primero;
      return { ...old, bloques };
    });
  }
  const conIds = (b: BorradorLocal): BorradorLocal => ({ ...vacio(), ...b, bloques: b.bloques.map((x) => ({ ...x, localId: idLocal() })) });
  async function continuar(clave: string) {
    setBusy(true); setError(""); setSuccess("");
    try {
      const guardado = await progreso.continuar(clave, conIds);
      if (guardado) { setBorrador(guardado); setPaisajeForm(""); setIdioma("es"); }
    } catch (e) { setError(errorTexto(e)); }
    finally { setBusy(false); }
  }
  async function editar(id: string) {
    setError(""); setSuccess("");
    const local = await obtenerRegistro(`noticias:${id}`).catch(() => undefined);
    if (local) {
      const seguir = await confirmar({ tono: "aviso", titulo: "Tienes cambios sin subir", detalle: local.titulo || "Sin título", texto: "Este contenido tiene cambios guardados en este equipo. Puedes continuar con ellos o abrir la versión del servidor; si modificas esa versión, reemplazará a los cambios guardados.", aceptar: "Continuar con mis cambios", cancelar: "Abrir la del servidor" });
      if (seguir === null) return;
      if (seguir) return continuar(local.clave);
    }
    setBusy(true);
    try {
      const data = await obtenerNoticia(id);
      const abierto: BorradorLocal = { ...data, fecha_publicacion: (data.fecha_publicacion || hoy()).slice(0, 10), autor: data.autor || "", fotos_por: data.fotos_por || "", texto_imagenes_por: data.texto_imagenes_por || "", red_social: data.red_social || "", red_url: data.red_url || "", bloques: data.bloques.map((b) => ({ ...b, localId: idLocal() })) };
      progreso.iniciar(abierto, id, items.find((item) => item.id_noticia === id)?.updated_at ?? "");
      setBorrador(abierto);
      setPaisajeForm("");
      setIdioma("es");
    } catch (e) { setError(esErrorRed(e) ? "Sin conexión no se puede abrir este contenido. Los que ya empezaste a editar aparecen en «Guardado en este equipo»." : errorTexto(e)); }
    finally { setBusy(false); }
  }
  async function cerrar() {
    await progreso.cerrar();
    setBorrador(null); setError("");
  }
  function nuevo() {
    const inicial: BorradorLocal = { ...vacio(), id_programa: filtroPrograma === "independiente" ? "" : filtroPrograma, id_categoria_noticia: filtroCategoria };
    progreso.iniciar(inicial, "", "");
    setBorrador(inicial); setPaisajeForm(filtroPaisaje); setIdioma("es"); setError(""); setSuccess("");
  }
  async function cambiarCategoria(id_categoria_noticia: string) {
    if (!borrador) return;
    // Al guardar como red social no se conserva el contenido de la noticia: se avisa antes.
    if (id_categoria_noticia === CATEGORIA_REDES && (borrador.bloques.length || borrador.titulo_es.trim())
      && !await confirmar({ tono: "aviso", titulo: "¿Cambiar a Redes sociales?", texto: "En esta categoría solo se guarda la red y su enlace: el título y el contenido que escribiste no se publicarán.", aceptar: "Sí, cambiar" })) return;
    patch({ id_categoria_noticia });
  }
  function elegirPaisaje(id: string) {
    setPaisajeForm(id);
    if (id && borrador?.id_programa && programas.find((p) => p.id_programa === borrador.id_programa)?.id_paisaje !== id) patch({ id_programa: "" });
  }
  function irAError(destino: string) {
    window.requestAnimationFrame(() => {
      const elemento = document.querySelector<HTMLElement>(`[data-field-id="${destino}"]`);
      elemento?.scrollIntoView({ behavior: "smooth", block: "center" });
      elemento?.focus({ preventScroll: true });
    });
  }
  function validar(b: BorradorLocal): ErrorCampo | null {
    if (!categorias.some(c => c.id_categoria_noticia === b.id_categoria_noticia)) return { mensaje: "Selecciona una categoría.", destino: "categoria-noticia" };
    if (b.id_categoria_noticia === CATEGORIA_REDES) {
      if (!esRedNoticia(b.red_social)) return { mensaje: "Selecciona la red social.", destino: "red-social" };
      if (!enlaceDeRed(b.red_social, b.red_url)) return { mensaje: `Pega un enlace de ${REDES_NOTICIAS[b.red_social].nombre} que comience con https://.`, destino: "red-url" };
      return null;
    }
    if (b.id_programa && !programas.some(p => p.id_programa === b.id_programa)) return { mensaje: "Selecciona un programa válido.", destino: "programa-asociado" };
    if (!b.titulo_es.trim()) return { mensaje: "Debes completar el título en español.", destino: "titulo-es" };
    for (const bloque of b.bloques) {
      if (bloque.tipo === "resultados" && !leerResultados(bloque.texto_es).length)
        return { mensaje: "Escribe al menos un resultado.", destino: `bloque-${bloque.localId}` };
      if (["parrafo", "subtitulo", "cifra", "linea_tiempo"].includes(bloque.tipo) && !plain(bloque.texto_es || ""))
        return { mensaje: "Completa el contenido en español.", destino: `bloque-${bloque.localId}` };
      if (bloque.tipo === "imagen" && !bloque.imagen?.archivo && !bloque.imagen?.id_imagen)
        return { mensaje: "Debes adjuntar la fotografía del bloque imagen.", destino: `bloque-${bloque.localId}` };
      if (bloque.tipo === "carrusel" && ((bloque.imagenes?.length || 0) < 2 || bloque.imagenes?.some((imagen) => !imagen.id_imagen && !imagen.archivo)))
        return { mensaje: "Cada carrusel necesita al menos dos fotografías cargadas.", destino: `bloque-${bloque.localId}` };
      if (bloque.tipo === "logos" && !bloque.imagenes?.length)
        return { mensaje: "Sube al menos un logo en el carrusel de logos.", destino: `bloque-${bloque.localId}` };
      if (bloque.tipo === "pdf" && !bloque.pdf?.archivo && !bloque.pdf?.id_archivo_pdf)
        return { mensaje: "Sube el archivo PDF del bloque.", destino: `bloque-${bloque.localId}` };
      if (["enlace", "video"].includes(bloque.tipo)) {
        if (!bloque.url?.trim()) return { mensaje: "Pega el enlace del bloque.", destino: `url-${bloque.localId}` };
        try {
          const url = new URL(bloque.url);
          if (!["https:", "http:"].includes(url.protocol)) throw new Error("Protocolo inválido");
        } catch {
          return { mensaje: "Introduce una URL válida que comience con https:// o http://.", destino: `url-${bloque.localId}` };
        }
      }
    }
    return null;
  }
  async function leerFoto(file: File): Promise<ImagenPaisaje> {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) throw new Error("Utiliza JPG, PNG, WEBP o GIF.");
    if (file.size > 5 * 1024 * 1024) throw new Error("Cada archivo debe pesar como máximo 5 MB.");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la fotografía."));
      reader.onload = () => typeof reader.result === "string"
        ? resolve({ archivo: reader.result, nombre_archivo: file.name, credito: "" })
        : reject(new Error("No se pudo leer la fotografía."));
      reader.readAsDataURL(file);
    });
  }
  async function agregarFotografias(id: string, files: FileList | null) {
    if (!files?.length) return;
    setFotoError("");
    const bloque = borrador?.bloques.find((b) => b.localId === id);
    if (!bloque) return;
    if ((bloque.imagenes?.length || 0) + files.length > 30) {
      setFotoError("El carrusel admite un máximo de 30 fotografías.");
      irAError(`bloque-${id}`);
      return;
    }
    try {
      const imagenes = await Promise.all(Array.from(files).map(leerFoto));
      setBorrador((old) => old ? {
        ...old,
        bloques: old.bloques.map((b) => b.localId === id ? { ...b, imagenes: [...(b.imagenes || []), ...imagenes] } : b),
      } : null);
    } catch (e) {
      setFotoError(errorTexto(e));
      irAError(`bloque-${id}`);
    }
  }
  async function cambiarIdioma(siguiente: "es" | "en") {
    if (busy || !borrador || idioma === siguiente) return;
    if (siguiente === "es") { setIdioma("es"); return; }
    setBusy(true);
    setError("");
    try {
      const traducido = await traducirCamposPendientes(borrador);
      setBorrador(traducido);
      setIdioma("en");
    } catch (e) {
      // Si el navegador no ofrece traducción, se muestra la vista previa en inglés con lo que haya.
      setIdioma("en");
      setError(`No se pudo completar la traducción automática: ${errorTexto(e)}`);
    } finally {
      setBusy(false);
    }
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!borrador || busy) return;
    const errorValidacion = validar(borrador);
    if (errorValidacion) { setError(errorValidacion.mensaje); irAError(errorValidacion.destino); return; }
    setBusy(true); setError(""); setSuccess("");
    const pendiente = async () => {
      if (!await progreso.encolar()) { setError("No hay conexión y no se pudo guardar el contenido en este equipo. No cierres esta página."); return; }
      setBorrador(null);
      setSuccess("Sin conexión: la noticia quedó en este equipo y se subirá automáticamente cuando vuelva el internet.");
    };
    try {
      if (!navigator.onLine) return await pendiente();
      await guardarNoticia(borrador, progreso.envio());
      const esEdicion = Boolean(borrador.id_noticia);
      await progreso.terminar();
      setBorrador(null);
      await cargar();
      setSuccess(esEdicion ? "" : "Noticia creada correctamente.");
    } catch (e) {
      if (esErrorRed(e)) return await pendiente();
      if (e instanceof ErrorBloque) { setIdioma("en"); irAError(e.destino); }
      setError(errorTexto(e));
    }
    finally { setBusy(false); }
  }
  async function borrar(item: NoticiaResumen) {
    if (!await confirmar({ tono: "peligro", titulo: "¿Eliminar esta noticia?", detalle: item.titulo_es, texto: "Esta acción no se puede deshacer.", aceptar: "Eliminar" })) return;
    setBusy(true); setError(""); setSuccess("");
    try { await eliminarNoticia(item.id_noticia); await cargar(); setSuccess("Noticia eliminada correctamente."); }
    catch (e) { setError(errorTexto(e)); }
    finally { setBusy(false); }
  }

  const esRed = borrador?.id_categoria_noticia === CATEGORIA_REDES;
  const conjunto = Boolean(borrador && plain(borrador.texto_imagenes_por));
  // Paisajes que tienen programas (cada programa pertenece a un paisaje).
  const paisajes = [...new Map(programas.map((p) => [p.id_paisaje, { id: p.id_paisaje, label: p.paisaje_titulo_es, color: p.color }])).values()].sort((a, b) => a.label.localeCompare(b.label, "es"));
  const paisajeDe = new Map(programas.map((p) => [p.id_programa, p.id_paisaje]));
  const programasFiltro = programas.filter((p) => !filtroPaisaje || p.id_paisaje === filtroPaisaje);
  const filtrados = items.filter((item) => (!filtroPaisaje || paisajeDe.get(item.id_programa) === filtroPaisaje) && (!filtroPrograma || (filtroPrograma === "independiente" ? !item.id_programa : item.id_programa === filtroPrograma)) && (!filtroCategoria || item.id_categoria_noticia === filtroCategoria) && `${item.titulo_es} ${item.titulo_en} ${item.programa_titulo_es} ${item.categoria_titulo_es}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <AdminHeading title="Noticias" description="Gestiona noticias, categorías y asociaciones opcionales con programas." count={items.length} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4">
        <h2 className="font-display text-xl text-brand-deep">Todas las noticias</h2>
        {!borrador && <button type="button" className={primary} onClick={nuevo} disabled={busy || loading || !categorias.length}><Plus className="size-5" />Añadir noticia</button>}
      </div>
      <Notice error={error} success={success} />
      {!borrador && <PanelPendientes modulo="noticias" ocupado={busy} onContinuar={(clave) => { void continuar(clave); }} onSubido={() => { if (!editando.current) { setSuccess("Se subió el contenido que estaba pendiente."); void cargar(); } }} />}
      {!loading && !borrador && !categorias.length && !error && <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">No hay categorías disponibles. Comprueba la configuración de la base de datos.</p>}
      {!borrador && error && <button type="button" className={secondary} disabled={loading || busy} onClick={() => { void cargar(); }}>Reintentar</button>}
      {borrador ? (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <form ref={formulario} className={`${panel} min-w-0 space-y-5`} onSubmit={guardar}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-brand-deep">{borrador.id_noticia ? "Editar noticia" : "Nueva noticia"}</h2>
              <button type="button" className={secondary} onClick={() => { void cerrar(); }} disabled={busy}><X className="size-4" />Cerrar</button>
            </div>
            <fieldset disabled={busy} className="space-y-5">
              <div className="rounded-xl border border-border bg-muted/20 p-4">
                <Selector label="Categoría de la noticia" required fieldId="categoria-noticia" placeholder="Selecciona una categoría" value={borrador.id_categoria_noticia} onChange={(id) => { void cambiarCategoria(id); }}
                  options={categorias.map((c) => ({ id: c.id_categoria_noticia, label: c.nombre_es }))} />
                {esRed ? <>
                  <Selector label="Red social" required className="mt-4" fieldId="red-social" placeholder="Selecciona la red social" value={borrador.red_social} onChange={(red_social) => patch({ red_social })}
                    options={(Object.keys(REDES_NOTICIAS) as RedNoticia[]).map((id) => ({ id, label: REDES_NOTICIAS[id].nombre, color: REDES_NOTICIAS[id].color }))} />
                  <label className="mt-4 block text-sm font-semibold text-brand-deep">Enlace
                    <input type="url" required maxLength={500} data-field-id="red-url" className={`${field} mt-1.5 font-normal`} value={borrador.red_url} onChange={(e) => patch({ red_url: e.target.value })} placeholder={esRedNoticia(borrador.red_social) ? REDES_NOTICIAS[borrador.red_social].ejemplo : "https://"} />
                  </label>
                  <p className="mt-2 text-xs text-muted-foreground">Aparecerá en Noticias → Redes sociales. Para otra red, crea otro registro.</p>
                </> : <>
                <Selector label="Filtrar programas y proyectos por paisaje (opcional)" className="mt-4" value={paisajeForm} onChange={elegirPaisaje}
                  options={[{ id: "", label: "Todos los paisajes", count: programas.length }, ...paisajes.map((p) => ({ ...p, count: programas.filter((x) => x.id_paisaje === p.id).length }))]} />
                <Selector label="¿La noticia está vinculada a un programa o proyecto?" className="mt-4" fieldId="programa-asociado" value={borrador.id_programa} onChange={(id_programa) => patch({ id_programa })}
                  options={[{ id: "", label: "Publicación independiente (sin programa ni proyecto)" }, ...programas.filter((p) => !paisajeForm || p.id_paisaje === paisajeForm).map((p) => ({ id: p.id_programa, label: p.titulo_es, hint: `${p.paisaje_titulo_es} · ${CATEGORIAS_PROGRAMA.find((c) => c.id === categoriaDe(p.categoria))?.singularEs}`, color: p.color }))]} />
                <p className="mt-2 text-xs text-muted-foreground">La asociación es opcional. Las noticias independientes también aparecen en Noticias.</p>
                </>}
              </div>
              {!esRed && <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold">Título
                  <input required data-field-id="titulo-es" className={field} value={borrador.titulo_es} onChange={(e) => patch({ titulo_es: e.target.value, titulo_en: "" })} />
                </label>
                <label className="text-sm font-semibold">Fecha de la noticia
                  <input type="date" required data-field-id="fecha" className={field} value={borrador.fecha_publicacion} onChange={(e) => patch({ fecha_publicacion: e.target.value })} />
                </label>
              </div>

              <p className="text-xs text-muted-foreground">Escribe todo en español. El inglés se traduce automáticamente al guardar; puedes revisarlo con el botón English de la vista previa.</p>
              {borrador.bloques.map((b, i) => (
                <div key={b.localId} data-field-id={`bloque-${b.localId}`} tabIndex={-1} className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-primary">{i + 1}. {tipos.find((t) => t.tipo === (b.tipo === "video" ? "enlace" : b.tipo))?.nombre}</span>
                    <div className="flex gap-1">
                      <button type="button" className={secondary} disabled={i === 0} title="Mover arriba" onClick={() => mover(b.localId, -1)}><ArrowUp className="size-4" /></button>
                      <button type="button" className={secondary} disabled={i === borrador.bloques.length - 1} title="Mover abajo" onClick={() => mover(b.localId, 1)}><ArrowDown className="size-4" /></button>
                      <button type="button" className={`${secondary} text-red-700`} title="Quitar bloque" onClick={() => patch({ bloques: borrador.bloques.filter((x) => x.localId !== b.localId) })}><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                  {b.tipo === "subtitulo" && (
                    <label className="block text-sm font-medium">Contenido
                      <input className={field} value={b.texto_es || ""} onChange={(e) => patchBloque(b.localId, { texto_es: e.target.value, texto_en: "" })} />
                    </label>
                  )}
                  {b.tipo === "cifra" && <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                    <label className="block text-sm font-medium">Cifra
                      <input className={field} maxLength={40} value={b.texto_es || ""} onChange={(e) => patchBloque(b.localId, { texto_es: e.target.value, texto_en: "" })} placeholder="184" />
                    </label>
                    <label className="block text-sm font-medium">Qué representa
                      <input className={field} maxLength={200} value={b.pie_es || ""} onChange={(e) => patchBloque(b.localId, { pie_es: e.target.value, pie_en: "" })} placeholder="volantones desde 2005" />
                    </label>
                    <p className="text-xs text-muted-foreground sm:col-span-2">Las cifras seguidas se muestran juntas en una fila, con el color del paisaje.</p>
                  </div>}
                  {b.tipo === "linea_tiempo" && <label className="block text-sm font-medium">Hitos (uno por línea)
                    <textarea rows={6} className={field} value={b.texto_es || ""} onChange={(e) => patchBloque(b.localId, { texto_es: e.target.value, texto_en: "" })} placeholder={"2005 | Comienza el programa de cajas nido\n2008 | Se crea la Reserva Natural Barba Azul"} />
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">Escribe el año, una barra vertical y el texto: <strong>2005 | Comienza el programa</strong>. Cada línea es un hito.</span>
                  </label>}
                  {b.tipo === "resultados" && <ResultadosEditor titulo={b.pie_es || ""} valor={b.texto_es || ""}
                    onTitulo={(pie_es) => patchBloque(b.localId, { pie_es, pie_en: "" })} onValor={(texto_es) => patchBloque(b.localId, { texto_es, texto_en: "" })} />}
                  {/* El editor de párrafo NO puede ir dentro de un <label>: el navegador reenvía cada clic al primer botón (Negrita). */}
                  {b.tipo === "parrafo" && (
                    <div className="block text-sm font-medium">Contenido
                      <EditorTexto label="Párrafo" value={b.texto_es || ""} onChange={(value) => { if (value !== (b.texto_es || "")) patchBloque(b.localId, { texto_es: value, texto_en: "" }); }} />
                    </div>
                  )}
                  {(b.tipo === "imagen") && <ImagenEditor idioma="es" imagen={b.imagen} onChange={(imagen) => patchBloque(b.localId, { imagen })} onRemove={() => setBorrador((old) => old ? { ...old, bloques: old.bloques.map((bloque) => { if (bloque.localId !== b.localId) return bloque; const { imagen: _imagen, ...resto } = bloque; return resto; }) } : null)} />}
                  {b.tipo === "carrusel" && <div className="space-y-3">
                    {(b.imagenes || []).map((imagen, n) => <div key={`${b.localId}-${n}`}>
                      <p className="mb-2 text-xs font-semibold">Fotografía {n + 1}</p>
                      <ImagenEditor idioma="es" imagen={imagen} onChange={(value) => patchBloque(b.localId, { imagenes: (b.imagenes || []).map((old, j) => j === n ? value : old) })} onRemove={() => patchBloque(b.localId, { imagenes: (b.imagenes || []).filter((_, j) => j !== n) })} />
                    </div>)}
                    <label className={`${secondary} inline-flex cursor-pointer items-center`}>
                      <ImagePlus className="size-4" />Añadir fotografías
                      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => { void agregarFotografias(b.localId, e.target.files); e.target.value = ""; }} />
                    </label>
                    {fotoError && <p role="alert" className="text-sm text-red-700">{fotoError}</p>}
                    <p className="text-xs text-muted-foreground">Mínimo 2 fotografías, máximo 30. Al seleccionar las imágenes se cargan directamente. Para que el carrusel no deje franjas, súbelas todas en 1600 × 900 px (16:9).</p>
                  </div>}
                  {(b.tipo === "enlace" || b.tipo === "video") && <label className="block text-sm font-medium">Enlace
                    <input type="url" data-field-id={`url-${b.localId}`} className={field} value={b.url || ""} onChange={(e) => patchBloque(b.localId, { url: e.target.value, tipo: "enlace" })} placeholder="https://" />
                    <AyudaEnlace url={b.url || ""} />
                  </label>}
                  {b.tipo === "logos" && <LogosEditor imagenes={b.imagenes || []} onChange={(cambiar) => cambiarLogos(b.localId, cambiar)} />}
                  {b.tipo === "pdf" && <PdfEditor pdf={b.pdf} onChange={(pdf) => patchBloque(b.localId, { pdf })} />}
                  {(["imagen", "carrusel"].includes(b.tipo)) && <label className="block text-sm font-medium">Pie de fotografía
                    <input className={field} value={b.pie_es || ""} onChange={(e) => patchBloque(b.localId, { pie_es: e.target.value, pie_en: "" })} />
                  </label>}
                </div>
              ))}
              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                {tipos.map((tipo) => <button key={tipo.tipo} type="button" className={secondary} onClick={() => patch({ bloques: [...borrador.bloques, crearBloque(tipo.tipo)] })}><Plus className="size-4" />{tipo.nombre}</button>)}
              </div>
              <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                <div inert={conjunto} className={`space-y-3 transition-opacity ${conjunto ? "opacity-45" : ""}`}>
                <label className="block text-sm font-semibold">Fotos por:
                  <input data-field-id="fotos-por" maxLength={200} className={field} value={borrador.fotos_por} onChange={(e) => patch({ fotos_por: e.target.value })} placeholder="Nombre de quien tomó las fotografías" />
                </label>
                {/* Editor de una línea: permite negrita, cursiva y enlaces (no va dentro de un <label>). */}
                <div className="block text-sm font-semibold" data-field-id="autor"><span className="mb-1 block">Texto escrito por:</span>
                  <EditorTexto unaLinea label="Texto escrito por" placeholder="Nombre de quien escribió la noticia" value={borrador.autor} onChange={(value) => { if (value !== borrador.autor) patch({ autor: value }); }} />
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">Para enlazar un nombre (por ejemplo, a su perfil), selecciónalo y pulsa «Enlace».</span>
                </div>
                </div>
                <div className="block border-t border-border pt-3 text-sm font-semibold" data-field-id="texto-imagenes-por"><span className="mb-1 block">Texto e imágenes por:</span>
                  <EditorTexto unaLinea label="Texto e imágenes por" placeholder="Si la misma persona hizo el texto y las imágenes" value={borrador.texto_imagenes_por} onChange={(value) => { if (value !== borrador.texto_imagenes_por) patch({ texto_imagenes_por: value }); }} />
                </div>
                <span className="block text-xs font-normal text-muted-foreground">{conjunto ? "«Fotos por» y «Texto escrito por» están inhabilitados y no se publicarán. Borra este campo para volver a usarlos." : "Los tres son opcionales y se muestran al final de la noticia. Si llenas «Texto e imágenes por», los otros dos se inhabilitan."}</span>
              </div>
              </>}
              <AvisoProgreso estado={progreso.estado} />
              <button type="submit" className={`${primary} w-full`} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}{busy ? "Guardando…" : "Guardar noticia"}</button>
            </fieldset>
          </form>
          <div className={`${panel} flex min-w-0 flex-col !pb-0 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]`}>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Eye className="size-4" />Vista previa · {idioma.toUpperCase()}</span>
              <div className="flex gap-1 rounded-lg bg-muted/40 p-1">
                {(["es", "en"] as const).map((value) => <button key={value} type="button" className={`rounded-md px-3 py-1 text-xs font-semibold ${idioma === value ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`} onClick={() => { void cambiarIdioma(value); }} disabled={busy}>{value === "es" ? "Español" : "English"}</button>)}
              </div>
            </div>
            {/* Con desplazamiento propio: sigue al bloque que se está editando. */}
            <div ref={vista} className="min-h-0 flex-1 overflow-y-auto px-3 py-5 [scrollbar-width:thin] lg:pb-[60dvh]"><VistaPrevia borrador={borrador} idioma={idioma} /></div>
          </div>
        </div>
      ) : <>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Selector label="Filtrar por categoría" value={filtroCategoria} onChange={setFiltroCategoria}
            options={[{ id: "", label: "Todas las categorías", count: items.length }, ...categorias.map((c) => ({ id: c.id_categoria_noticia, label: c.nombre_es, count: items.filter((i) => i.id_categoria_noticia === c.id_categoria_noticia).length }))]} />
          <Selector label="Filtrar por paisaje" value={filtroPaisaje} onChange={(id) => { setFiltroPaisaje(id); if (id && filtroPrograma && paisajeDe.get(filtroPrograma) !== id) setFiltroPrograma(""); }}
            options={[{ id: "", label: "Todos los paisajes" }, ...paisajes.map((p) => ({ ...p, count: items.filter((i) => paisajeDe.get(i.id_programa) === p.id).length }))]} />
          <Selector label="Filtrar por programa" value={filtroPrograma} onChange={setFiltroPrograma}
            options={[{ id: "", label: "Todos los programas", count: items.length }, ...(filtroPaisaje ? [] : [{ id: "independiente", label: "Publicaciones independientes", count: items.filter((i) => !i.id_programa).length }]), ...programasFiltro.map((p) => ({ id: p.id_programa, label: p.titulo_es, hint: p.paisaje_titulo_es, color: p.color, count: items.filter((i) => i.id_programa === p.id_programa).length }))]} />
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3"><Search className="size-4 text-muted-foreground" />
          <input className="w-full bg-transparent py-3 text-sm outline-none" aria-label="Buscar noticias" placeholder="Buscar por título…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <span className="text-xs text-muted-foreground">{filtrados.length}</span>
        </div>
        {loading ? <p className="text-sm text-muted-foreground">Cargando noticias…</p> : filtrados.length === 0 ? <Empty text="No hay noticias para mostrar." /> :
          <div className="grid gap-4 lg:grid-cols-2">{filtrados.map((item) => <article key={item.id_noticia} className="rounded-2xl border border-border bg-background p-5 shadow-sm">
            <div className="flex items-start gap-3"><span className="mt-1 size-4 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
              <div><h3 className="font-display text-xl text-brand-deep">{item.titulo_es}</h3><p className="break-all text-sm text-muted-foreground">{item.red_url || item.titulo_en}</p><p className="mt-2 text-xs font-semibold text-primary">{item.categoria_titulo_es}{!item.red_social && <> · {item.programa_titulo_es || "Publicación independiente"}</>}</p><p className="mt-2 text-xs text-muted-foreground">{!item.red_social && <>{item.cantidad_bloques} bloques · </>}{item.fecha_publicacion.replace("T", " ")}</p></div>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-3">
              <button type="button" className={secondary} disabled={busy} onClick={() => { void editar(item.id_noticia); }}><Pencil className="size-4" />Editar</button>
              <button type="button" className={`${secondary} text-red-700`} disabled={busy} onClick={() => { void borrar(item); }}><Trash2 className="size-4" />Eliminar</button>
            </div>
          </article>)}</div>}
      </>}
    </div>
  );
}
