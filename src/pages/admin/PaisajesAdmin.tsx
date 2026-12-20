import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Eye, ImagePlus, Loader2, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import {
  eliminarPaisaje,
  listarPaisajes,
  obtenerPaisaje,
  type ImagenPaisaje,
  type PaisajeResumen,
  type TipoBloquePaisaje,
} from "@/api/paisajesApi";
import { AdminHeading, Notice, Empty, Gallery, field, primary, secondary, panel } from "./ui";
import { AyudaEnlace, LogosEditor, PdfEditor, ResultadosEditor, VistaPreviaLogos, VistaPreviaPdf } from "./BloquesContenido";
import { EditorTexto, estilosTextoEnriquecido } from "./EditorTexto";
import { idsSegmento, useVistaSincronizada } from "./vistaSincronizada";
import { GrupoCifras, Resultados, leerResultados, segmentar, type Segmento } from "@/components/contenido/BloquesNarrativos";
import { EnlaceIncrustado, GrillaVideos } from "@/components/contenido/EnlaceIncrustado";
import { sanitize, plain } from "./datos";
import { ErrorBloque, esErrorRed, guardarPaisaje, traducirCamposPendientes, traducirHome, type BloqueLocal, type BorradorPaisaje } from "./guardado";
import { conCopia, useProgreso, obtenerRegistro } from "./offline";
import { confirmar } from "./Dialogo";
import { SelectorColor } from "./SelectorColor";
import { FondoPortada } from "@/components/contenido/SinFoto";
import { LineaPaisaje } from "@/components/contenido/LineaPaisaje";
import { LINEAS_GRAFICAS } from "@/config/lineasGraficas";
import { AvisoProgreso, PanelPendientes } from "./Pendientes";

type ErrorCampo = { mensaje: string; destino: string };
type BorradorLocal = BorradorPaisaje;

const tipos: { tipo: TipoBloquePaisaje; nombre: string }[] = [
  { tipo: "parrafo", nombre: "Párrafo" },
  { tipo: "subtitulo", nombre: "Subtítulo" },
  { tipo: "imagen", nombre: "Imagen" },
  { tipo: "carrusel", nombre: "Carrusel" },
  { tipo: "logos", nombre: "Logos" },
  { tipo: "cifra", nombre: "Cifra destacada" },
  { tipo: "resultados", nombre: "Resultados" },
  { tipo: "enlace", nombre: "Enlace" },
  { tipo: "pdf", nombre: "PDF" },
];

const vacio = (): BorradorLocal => ({ titulo_es: "", titulo_en: "", color: "#2381C4", bloques: [], portada: null, mostrar_home: false, linea_grafica: null, orden_home: 1 });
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

function ImagenEditor({ imagen, onChange, onRemove, ayuda }: {
  ayuda?: string;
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
      <p className="text-xs text-muted-foreground">{ayuda ?? "Tamaño recomendado: 1600 × 900 px (horizontal 16:9), JPG o WebP de menos de 1 MB. Otros tamaños también se muestran completos, sin recortes."}</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {imagen && <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium sm:col-span-2">Crédito fotográfico
          <input className={field} value={imagen.credito || ""} onChange={(e) => cambiar("credito", e.target.value)} />
        </label>
      </div>}
    </div>
  );
}

/** «Mostrar en el Home»: al activarlo hay que elegir una de las líneas gráficas definidas en el código. */
function HomeEditor({ borrador, patch, enHome }: { borrador: BorradorLocal; patch: (p: Partial<BorradorLocal>) => void; enHome: PaisajeResumen[] }) {
  const activo = borrador.mostrar_home === true;
  return <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
    <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
      <input type="checkbox" className="size-5 accent-[#2381C4]" checked={activo} onChange={(e) => patch({ mostrar_home: e.target.checked,
        // Al añadirlo se propone la última posición.
        ...(e.target.checked && !enHome.some((i) => i.id_paisaje === borrador.id_paisaje) ? { orden_home: Math.max(0, ...enHome.map((i) => i.orden_home ?? 1)) + 1 } : {}) })} />Mostrar en el Home
    </label>
    {activo && <>
      <fieldset data-field-id="linea-grafica" tabIndex={-1} className="rounded-lg focus-visible:outline-none">
        <legend className="text-sm font-medium">Línea gráfica (obligatoria)</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LINEAS_GRAFICAS.map((l) => <label key={l.id} className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-border bg-background p-3 text-center text-xs font-medium hover:border-primary/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
            <input type="radio" name="linea-grafica" className="sr-only" checked={borrador.linea_grafica === l.id} onChange={() => patch({ linea_grafica: l.id })} />
            <LineaPaisaje nombre="" linea={l.id} color={borrador.color} className="h-6 w-full max-w-[110px]" />{l.nombre}
          </label>)}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
        <label className="text-sm font-medium">Subtítulo (opcional)
          <input className={field} maxLength={80} value={borrador.home_subtitulo_es || ""} onChange={(e) => patch({ home_subtitulo_es: e.target.value, home_subtitulo_en: "" })} placeholder="Sabanas y humedales" />
        </label>
        <label className="text-sm font-medium">Posición
          <input type="number" min={1} max={99} data-field-id="posicion-home" className={field} value={borrador.orden_home || ""} onChange={(e) => patch({ orden_home: Math.min(99, Math.max(0, Math.trunc(Number(e.target.value)) || 0)) })} />
        </label>
      </div>
      <label className="block text-sm font-medium">Texto corto (opcional)
        <textarea rows={3} maxLength={320} className={field} value={borrador.home_texto_es || ""} onChange={(e) => patch({ home_texto_es: e.target.value, home_texto_en: "" })} placeholder="Si lo dejas vacío se usa el primer párrafo del paisaje." />
      </label>
    </>}
    <p className="text-xs text-muted-foreground">{activo ? "El carrusel admite hasta 7 paisajes, ordenados por su posición." : "Sin marcar, el paisaje aparece en la página de Paisajes, pero no en el carrusel del inicio."}</p>
  </div>;
}

/** Cómo queda la portada, que es también la diapositiva del inicio. */
function PortadaPrevia({ borrador, idioma }: { borrador: BorradorLocal; idioma: "es" | "en" }) {
  const titulo = (idioma === "es" ? borrador.titulo_es : borrador.titulo_en) || "Título";
  const enHome = borrador.mostrar_home === true;
  const texto = enHome && ((idioma === "es" ? borrador.home_texto_es : borrador.home_texto_en) || borrador.home_texto_es);
  const subtitulo = enHome && ((idioma === "es" ? borrador.home_subtitulo_es : borrador.home_subtitulo_en) || borrador.home_subtitulo_es);
  return <div>
    <div className="relative isolate flex aspect-video flex-col justify-center overflow-hidden rounded-xl bg-brand-deep p-5 text-white">
      <FondoPortada src={borrador.portada?.archivo} />
      <h2 className="font-display text-2xl leading-tight text-white sm:text-3xl">{titulo}</h2>
      {texto && <p className="mt-2 line-clamp-3 max-w-[75%] text-xs leading-relaxed text-white/85">{texto}</p>}
      <LineaPaisaje nombre={borrador.titulo_es} linea={borrador.linea_grafica} color={borrador.color} sobreFoto className="mt-4 h-6 w-28" />
      {subtitulo && <p className="mt-1.5 text-xs text-white/80">{subtitulo}</p>}
    </div>
    <p className="mt-2 text-xs text-muted-foreground">{enHome ? "Portada del paisaje y diapositiva del Home." : "Portada del paisaje. No se muestra en el Home."}</p>
  </div>;
}

function VistaPrevia({ borrador, idioma }: { borrador: BorradorLocal; idioma: "es" | "en" }) {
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
    if (b.tipo === "resultados") return <Resultados key={b.localId} titulo={pie || b.pie_es || "Resultados"} items={leerResultados(texto || b.texto_es)} />;
    if (b.tipo === "logos") return <VistaPreviaLogos key={b.localId} imagenes={b.imagenes} />;
    if (b.tipo === "pdf") return <VistaPreviaPdf key={b.localId} pdf={b.pdf} />;
    return <EnlaceIncrustado key={b.localId} url={b.url} />;
  };
  return (
    <div className="space-y-5 break-words">
      <PortadaPrevia borrador={borrador} idioma={idioma} />
      {segmentar(borrador.bloques, (x) => x.tipo === "cifra", (x) => (x.tipo === "enlace" || x.tipo === "video") ? x.url : null).map((seg) => <div key={idsSegmento(seg)} data-previa={idsSegmento(seg)} className="rounded-lg outline-2 outline-offset-8 outline-transparent transition-[outline-color] data-[activa]:outline-primary/30">{pintar(seg)}</div>)}
    </div>
  );
}

export default function PaisajesAdmin() {
  const [items, setItems] = useState<PaisajeResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [borrador, setBorrador] = useState<BorradorLocal | null>(null);
  const [idioma, setIdioma] = useState<"es" | "en">("es");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fotoError, setFotoError] = useState("");
  const progreso = useProgreso<BorradorLocal>("paisajes", borrador);
  const { formulario, vista } = useVistaSincronizada(borrador !== null);
  const editando = useRef(false);
  editando.current = borrador !== null;

  async function cargar() {
    setLoading(true);
    try { setItems(await conCopia("paisajes", listarPaisajes)); setError(""); }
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
  // Los paisajes ya no llevan línea de tiempo: las antiguas se quitan al volver a guardar.
  const conIds = (b: BorradorLocal): BorradorLocal => ({ ...b, bloques: b.bloques.filter((x) => x.tipo !== "linea_tiempo").map((x) => ({ ...x, localId: idLocal() })) });
  async function continuar(clave: string) {
    setBusy(true); setError(""); setSuccess("");
    try {
      const guardado = await progreso.continuar(clave, conIds);
      if (guardado) { setBorrador(guardado); setIdioma("es"); }
    } catch (e) { setError(errorTexto(e)); }
    finally { setBusy(false); }
  }
  async function editar(id: string) {
    setError(""); setSuccess("");
    const local = await obtenerRegistro(`paisajes:${id}`).catch(() => undefined);
    if (local) {
      const seguir = await confirmar({ tono: "aviso", titulo: "Tienes cambios sin subir", detalle: local.titulo || "Sin título", texto: "Este contenido tiene cambios guardados en este equipo. Puedes continuar con ellos o abrir la versión del servidor; si modificas esa versión, reemplazará a los cambios guardados.", aceptar: "Continuar con mis cambios", cancelar: "Abrir la del servidor" });
      if (seguir === null) return;
      if (seguir) return continuar(local.clave);
    }
    setBusy(true);
    try {
      const data = await obtenerPaisaje(id);
      const abierto = conIds({ ...data, bloques: data.bloques.map((b) => ({ ...b, localId: "" })) });
      progreso.iniciar(abierto, id, items.find((item) => item.id_paisaje === id)?.updated_at ?? "");
      setBorrador(abierto);
      setIdioma("es");
    } catch (e) { setError(esErrorRed(e) ? "Sin conexión no se puede abrir este contenido. Los que ya empezaste a editar aparecen en «Guardado en este equipo»." : errorTexto(e)); }
    finally { setBusy(false); }
  }
  async function cerrar() {
    await progreso.cerrar();
    setBorrador(null); setError("");
  }
  function nuevo() {
    const inicial: BorradorLocal = vacio();
    progreso.iniciar(inicial, "", "");
    setBorrador(inicial); setIdioma("es"); setError(""); setSuccess("");
  }
  function irAError(destino: string) {
    window.requestAnimationFrame(() => {
      const elemento = document.querySelector<HTMLElement>(`[data-field-id="${destino}"]`);
      elemento?.scrollIntoView({ behavior: "smooth", block: "center" });
      elemento?.focus({ preventScroll: true });
    });
  }
  function validar(b: BorradorLocal): ErrorCampo | null {
    if (!b.titulo_es.trim()) return { mensaje: "Debes completar el título en español.", destino: "titulo-es" };
    if (b.mostrar_home && !LINEAS_GRAFICAS.some((l) => l.id === b.linea_grafica)) return { mensaje: "Elige la línea gráfica para mostrar el paisaje en el Home.", destino: "linea-grafica" };
    if (b.mostrar_home && !b.portada?.archivo && !b.portada?.id_imagen) return { mensaje: "Sube la foto de portada para mostrar el paisaje en el Home.", destino: "portada" };
    if (b.mostrar_home && !b.orden_home) return { mensaje: "Escribe la posición del paisaje en el Home.", destino: "posicion-home" };
    for (const bloque of b.bloques) {
      if (bloque.tipo === "resultados" && !leerResultados(bloque.texto_es).length)
        return { mensaje: "Escribe al menos un resultado.", destino: `bloque-${bloque.localId}` };
      if (["parrafo", "subtitulo", "cifra"].includes(bloque.tipo) && !plain(bloque.texto_es || ""))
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
      const traducido = { ...await traducirCamposPendientes(borrador), ...await traducirHome(borrador) };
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
      setSuccess("Sin conexión: el paisaje quedó en este equipo y se subirá automáticamente cuando vuelva el internet.");
    };
    try {
      if (!navigator.onLine) return await pendiente();
      await guardarPaisaje(borrador, progreso.envio());
      const esEdicion = Boolean(borrador.id_paisaje);
      await progreso.terminar();
      setBorrador(null);
      await cargar();
      setSuccess(esEdicion ? "" : "Paisaje creado correctamente en PostgreSQL.");
    } catch (e) {
      if (esErrorRed(e)) return await pendiente();
      if (e instanceof ErrorBloque) { setIdioma("en"); irAError(e.destino); }
      setError(errorTexto(e));
    }
    finally { setBusy(false); }
  }
  async function borrar(item: PaisajeResumen) {
    if (!await confirmar({ tono: "peligro", titulo: "¿Eliminar este paisaje?", detalle: item.titulo_es, texto: "Esta acción no se puede deshacer.", aceptar: "Eliminar" })) return;
    setBusy(true); setError(""); setSuccess("");
    try { await eliminarPaisaje(item.id_paisaje); await cargar(); setSuccess("Paisaje eliminado correctamente."); }
    catch (e) { setError(errorTexto(e)); }
    finally { setBusy(false); }
  }

  const filtrados = items.filter((item) => `${item.titulo_es} ${item.titulo_en}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <AdminHeading title="Paisajes" description="Gestiona los paisajes y su contenido editorial en PostgreSQL." count={items.length} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4">
        <h2 className="font-display text-xl text-brand-deep">Todos los paisajes</h2>
        {!borrador && <button type="button" className={primary} onClick={nuevo} disabled={busy}><Plus className="size-5" />Añadir paisaje</button>}
      </div>
      <Notice error={error} success={success} />
      {!borrador && <PanelPendientes modulo="paisajes" ocupado={busy} onContinuar={(clave) => { void continuar(clave); }} onSubido={() => { if (!editando.current) { setSuccess("Se subió el contenido que estaba pendiente."); void cargar(); } }} />}
      {borrador ? (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <form ref={formulario} className={`${panel} min-w-0 space-y-5`} onSubmit={guardar}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-brand-deep">{borrador.id_paisaje ? "Editar paisaje" : "Nuevo paisaje"}</h2>
              <button type="button" className={secondary} onClick={() => { void cerrar(); }} disabled={busy}><X className="size-4" />Cerrar</button>
            </div>
            <fieldset disabled={busy} className="space-y-5">
              <div className="grid gap-3">
                <label className="text-sm font-semibold">Título
                  <input required data-field-id="titulo-es" className={field} value={borrador.titulo_es} onChange={(e) => patch({ titulo_es: e.target.value, titulo_en: "" })} />
                </label>
              </div>
              <SelectorColor value={borrador.color} onChange={(color) => patch({ color })} />
              <div data-field-id="portada" tabIndex={-1} className="space-y-2 rounded-xl focus-visible:outline-none">
                <p className="text-sm font-semibold">Foto de portada {borrador.mostrar_home ? "(obligatoria para el Home)" : "(opcional)"}</p>
                <ImagenEditor idioma="es" imagen={borrador.portada ?? undefined} onChange={(portada) => patch({ portada })} onRemove={() => patch({ portada: null })}
                  ayuda="Se usa en la página del paisaje y en su diapositiva del inicio. Recomendado: 1920 × 1080 px, horizontal, con lo importante a la derecha porque el título va a la izquierda. Es obligatoria para mostrar el paisaje en el Home; si no, puede quedar vacía y se muestra la imagen por defecto con el logo." />
              </div>
              <HomeEditor borrador={borrador} patch={patch} enHome={items.filter((i) => i.mostrar_home)} />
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
              <AvisoProgreso estado={progreso.estado} />
              <button type="submit" className={`${primary} w-full`} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}{busy ? "Guardando…" : "Guardar paisaje"}</button>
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
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3"><Search className="size-4 text-muted-foreground" />
          <input className="w-full bg-transparent py-3 text-sm outline-none" aria-label="Buscar paisajes" placeholder="Buscar por título…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <span className="text-xs text-muted-foreground">{filtrados.length}</span>
        </div>
        {loading ? <p className="text-sm text-muted-foreground">Cargando paisajes…</p> : filtrados.length === 0 ? <Empty text="No hay paisajes para mostrar." /> :
          <div className="grid gap-4 lg:grid-cols-2">{filtrados.map((item) => <article key={item.id_paisaje} className="rounded-2xl border border-border bg-background p-5 shadow-sm">
            <div className="flex items-start gap-3"><span className="mt-1 size-4 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
              <div><h3 className="font-display text-xl text-brand-deep">{item.titulo_es}</h3><p className="text-sm text-muted-foreground">{item.titulo_en}</p><p className="mt-2 text-xs text-muted-foreground">{item.cantidad_bloques} bloques · {item.fecha_publicacion.replace("T", " ")}</p>{item.mostrar_home && <p className="mt-2 w-fit rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">En el Home · posición {item.orden_home}</p>}</div>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-3">
              <button type="button" className={secondary} disabled={busy} onClick={() => { void editar(item.id_paisaje); }}><Pencil className="size-4" />Editar</button>
              <button type="button" className={`${secondary} text-red-700`} disabled={busy} onClick={() => { void borrar(item); }}><Trash2 className="size-4" />Eliminar</button>
            </div>
          </article>)}</div>}
      </>}
    </div>
  );
}
