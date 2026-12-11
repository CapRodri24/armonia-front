import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { sanitize } from "@/pages/admin/datos";
import { estilosTextoEnriquecido } from "@/lib/textoEnriquecido";
import { EnlaceIncrustado, GrillaVideos, VisorPdf } from "@/components/contenido/EnlaceIncrustado";
import { GrupoCifras, LineaTiempo, leerHitos, segmentar } from "@/components/contenido/BloquesNarrativos";
import { CarruselLogos } from "@/components/contenido/CarruselLogos";
import { SinFoto, proximamente } from "@/components/contenido/SinFoto";
import { LineaPaisaje, varsPaisaje } from "@/components/contenido/LineaPaisaje";
import { agruparPorCategoria, esMapaGeneral } from "@/config/categoriasPrograma";
import {
  imagenPaisajeUrl, listarPaisajesPublicos, obtenerPaisajePublico, pdfContenidoUrl,
  type FotoPublica, type PaisajePublicoResumen, type PaisajePublicoDetalle,
  type BloquePublico, type ProgramaAsociado,
} from "@/api/paisajesPublicosApi";

function Mensaje({ mensaje, onRetry }: { mensaje: string; onRetry?: (() => void) | undefined }) {
  const { lang } = useI18n();
  return <div role="status" className="mx-auto max-w-xl rounded-3xl border border-border bg-muted/40 p-8 text-center">
    <p className="leading-relaxed text-muted-foreground">{mensaje}</p>
    {onRetry && <button type="button" onClick={onRetry} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="size-4" />{lang === "es" ? "Volver a intentar" : "Try again"}</button>}
  </div>;
}

function Imagen({ id, alt, className }: { id: string | null | undefined; alt: string; className: string }) {
  const [fallo, setFallo] = useState(false);
  const url = imagenPaisajeUrl(id);
  useEffect(() => { setFallo(false); }, [url]);
  if (!url || fallo) return <SinFoto alt={alt} className={className} />;
  return <img src={url} alt={alt} loading="lazy" decoding="async" className={className} onError={() => setFallo(true)} />;
}

function Galeria({ fotos, pie }: { fotos: FotoPublica[]; pie: string }) {
  const { lang } = useI18n();
  const [indice, setIndice] = useState(0);
  useEffect(() => { setIndice(0); }, [fotos]);
  if (fotos.length === 0) return null;
  const actual = fotos[indice % fotos.length];
  if (!actual) return null;
  const credit = actual.credito || "";
  const descripcion = (lang === "es" ? actual.pie_es : actual.pie_en) || "";
  const alt = descripcion || pie;
  return <figure className="space-y-3">
    <div className="relative overflow-hidden rounded-2xl">
      <Imagen id={actual.id_imagen} alt={alt} className="aspect-[4/3] w-full object-contain bg-muted sm:aspect-video" />
      {fotos.length > 1 && <>
        <button type="button" onClick={() => setIndice(v => (v + fotos.length - 1) % fotos.length)} aria-label={lang === "es" ? "Imagen anterior" : "Previous image"} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white"><ChevronLeft className="size-5" /></button>
        <button type="button" onClick={() => setIndice(v => (v + 1) % fotos.length)} aria-label={lang === "es" ? "Imagen siguiente" : "Next image"} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white"><ChevronRight className="size-5" /></button>
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{indice + 1} / {fotos.length}</span>
      </>}
    </div>
    {(descripcion || credit || pie) && <figcaption className="text-center text-sm text-muted-foreground">{descripcion || pie}{descripcion || pie ? credit ? " · " : "" : ""}{credit}</figcaption>}
  </figure>;
}

function RenderBloque({ bloque }: { bloque: BloquePublico }) {
  const { lang } = useI18n();
  const text = (lang === "es" ? bloque.texto_es : bloque.texto_en) || "";
  const pie = (lang === "es" ? bloque.pie_es : bloque.pie_en) || "";
  if (bloque.tipo === "parrafo") return <div className={`whitespace-pre-wrap break-words text-base leading-[1.8] text-black sm:text-lg ${estilosTextoEnriquecido}`} dangerouslySetInnerHTML={{ __html: sanitize(text) }} />;
  if (bloque.tipo === "subtitulo") return <h2 className="pt-3 font-display text-2xl font-semibold leading-tight text-brand-deep sm:text-3xl">{text.replace(/<[^>]*>/g, "")}</h2>;
  if (bloque.tipo === "imagen") {
    const credito = bloque.imagen?.credito || "";
    return <figure><Imagen id={bloque.id_imagen} alt={pie} className="max-h-[650px] w-full rounded-2xl bg-muted object-contain" />{(pie || credito) && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{pie}{pie && credito ? " · " : ""}{credito}</figcaption>}</figure>;
  }
  if (bloque.tipo === "carrusel") return <Galeria fotos={bloque.imagenes || []} pie={pie} />;
  if (bloque.tipo === "linea_tiempo") return <LineaTiempo hitos={leerHitos(text)} />;
  if (bloque.tipo === "cifra") return <GrupoCifras cifras={[{ valor: text.replace(/<[^>]*>/g, ""), texto: pie }]} />;
  if (bloque.tipo === "logos") return <CarruselLogos logos={(bloque.imagenes || []).map((f) => ({ src: imagenPaisajeUrl(f.id_imagen) || "" }))} />;
  // YouTube, SoundCloud, Genially, PDF o página web: se reconoce por el enlace.
  if (bloque.tipo === "video" || bloque.tipo === "enlace") return <EnlaceIncrustado url={bloque.url} />;
  if (bloque.tipo === "pdf") return bloque.id_archivo_pdf ? <VisorPdf vista={pdfContenidoUrl(bloque.id_archivo_pdf) || ""} descarga={pdfContenidoUrl(bloque.id_archivo_pdf, true) || ""} nombre={bloque.pdf_nombre || "documento.pdf"} tamano={bloque.pdf_tamano} /> : null;
  return null;
}

// Los filtros y las tarjetas se generan únicamente desde PostgreSQL.
function textoPlano(valor: string | null | undefined): string {
  if (!valor) return "";
  return new DOMParser().parseFromString(valor, "text/html").body.textContent?.trim() || "";
}


// Puntos del mapa (en % de la imagen) para cada paisaje; se reconocen por el nombre que tiene en la base.
const PUNTOS_MAPA: { clave: RegExp; x: number; y: number }[] = [
  { clave: /amazon/i, x: 28, y: 15 },
  { clave: /beni|pastizal/i, x: 40, y: 33 },
  { clave: /yunga/i, x: 19, y: 45 },
  { clave: /seco|interandino|valles/i, x: 38, y: 63 },
  { clave: /andes/i, x: 17, y: 74 },
];

/** Vista general de Paisajes: el mapa es el elemento central y los accesos a cada paisaje van debajo. */
export function ListadoPaisajesPublicos() {
  const { lang } = useI18n();
  const es = lang === "es";
  const [items, setItems] = useState<PaisajePublicoResumen[]>([]);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setEstado("cargando");
    listarPaisajesPublicos(controller.signal).then(data => {
      if (!controller.signal.aborted) { setItems(data.filter(p => !esMapaGeneral(p.titulo_es))); setEstado("listo"); }
    }).catch(() => { if (!controller.signal.aborted) setEstado("error"); });
    return () => controller.abort();
  }, [intento]);
  const nombre = (p: PaisajePublicoResumen) => es ? p.titulo_es : p.titulo_en;
  const enlace = (p: PaisajePublicoResumen) => `/paisajes?paisaje=${encodeURIComponent(p.id_paisaje)}`;
  const conPunto = items.map(p => ({ p, punto: PUNTOS_MAPA.find(m => m.clave.test(p.titulo_es)) })).filter((x): x is { p: PaisajePublicoResumen; punto: { clave: RegExp; x: number; y: number } } => !!x.punto);
  return <section className="section scroll-mt-24 overflow-hidden bg-muted/40" id="paisajes"><div className="container-site">
    <h2 className="sr-only">{es ? "Mapa de paisajes" : "Landscape map"}</h2>
    {estado === "error" && <Mensaje mensaje={es ? "No pudimos cargar los paisajes. Comprueba tu conexión e inténtalo nuevamente." : "We couldn't load the landscapes. Check your connection and try again."} onRetry={() => setIntento(x => x + 1)} />}
    <div className="relative mx-auto w-full max-w-[620px]">
      <img src="/images/informe-30/mapa-paisajes.webp" alt={es ? "Mapa de Bolivia con los paisajes de trabajo de Armonía" : "Map of Bolivia showing Armonía's landscapes"} width={703} height={812} className="h-auto w-full drop-shadow-xl" />
      {conPunto.map(({ p, punto }) => (
        <Link key={p.id_paisaje} to={enlace(p)} style={{ left: `${punto.x}%`, top: `${punto.y}%`, ...varsPaisaje(p.color) }}
          className="group absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border-2 border-[var(--paisaje)] bg-white/95 px-2 py-1 text-xs font-bold text-brand-deep shadow-lg transition-transform hover:z-10 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:py-1.5 sm:text-sm">
          <LineaPaisaje nombre={p.titulo_es} color={p.color} className="h-3 w-6 shrink-0 sm:h-4 sm:w-8" />
          <span className="max-w-[14rem] truncate max-sm:sr-only">{nombre(p)}</span>
        </Link>
      ))}
    </div>
    {estado === "cargando" && <p role="status" className="mt-6 text-center text-muted-foreground">{es ? "Cargando paisajes…" : "Loading landscapes…"}</p>}
    {estado === "listo" && items.length > 0 && <nav aria-label={es ? "Accesos a los paisajes" : "Landscape shortcuts"} className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map(p => (
        <Link key={p.id_paisaje} to={enlace(p)} style={varsPaisaje(p.color)}
          className="group flex min-h-16 items-center gap-3 rounded-2xl border border-border border-l-4 border-l-[var(--paisaje)] bg-background px-4 py-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <LineaPaisaje nombre={p.titulo_es} color={p.color} className="h-5 w-10 shrink-0" />
          <span className="min-w-0 flex-1 font-display text-base font-bold leading-tight text-[var(--paisaje-texto)]">{nombre(p)}</span>
          <ArrowRight className="size-4 shrink-0 text-[var(--paisaje-texto)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ))}
    </nav>}
  </div></section>;
}

/** Programas, Proyectos e Iniciativas anteriores del paisaje, cada grupo con su propio bloque. */
function ProgramasAsociados({ programas }: { programas: ProgramaAsociado[] }) {
  const { lang } = useI18n();
  const es = lang === "es";
  const grupos = agruparPorCategoria(programas);
  if (!grupos.length) return null;
  return <div id="programas" className="mt-12 scroll-mt-24 space-y-8 sm:mt-16">
    {grupos.length > 1 && <nav aria-label={es ? "Contenido del paisaje" : "Landscape content"} className="flex flex-wrap gap-2">
      {grupos.map(g => <a key={g.id} href={`#grupo-${g.id}`} className="rounded-full border border-[var(--paisaje)] px-4 py-1.5 text-sm font-semibold text-[var(--paisaje-texto)] hover:bg-[var(--paisaje-suave)]">{es ? g.es : g.en} <span className="opacity-70">({g.items.length})</span></a>)}
    </nav>}
    {grupos.map(g => <GrupoProgramas key={g.id} id={g.id} titulo={es ? g.es : g.en} programas={g.items} />)}
  </div>;
}

function GrupoProgramas({ id, titulo, programas }: { id: string; titulo: string; programas: ProgramaAsociado[] }) {
  const { lang } = useI18n();
  const es = lang === "es";
  return <section id={`grupo-${id}`} className="scroll-mt-24 rounded-3xl bg-[var(--paisaje-suave)] p-5 sm:p-8">
    <h2 className="border-l-4 border-[var(--paisaje)] pl-3 font-display text-2xl leading-tight text-brand-deep sm:text-3xl">{titulo}</h2>
    <div aria-label={es ? "Programas relacionados" : "Related programs"} className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-5 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible">
      {programas.map(programa => {
        const nombre = es ? programa.titulo_es : programa.titulo_en;
        const descripcion = textoPlano(es ? programa.descripcion_es : programa.descripcion_en);
        return <article key={programa.id_programa} className="group relative w-[86%] cursor-pointer max-w-[360px] shrink-0 snap-center overflow-hidden rounded-2xl border border-t-4 border-border border-t-[var(--paisaje)] bg-background transition-all duration-300 hover:border-primary/50 hover:shadow-card sm:w-auto sm:max-w-none">
          <div className="relative aspect-video overflow-hidden">
            <Imagen id={programa.id_imagen_portada} alt={nombre} className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
            {descripcion && <div className="absolute inset-0 hidden bg-black/65 opacity-0 transition-opacity group-hover:opacity-100 lg:flex lg:items-end"><p className="line-clamp-4 p-4 text-sm leading-relaxed text-white">{descripcion}</p></div>}
          </div>
          <div className="p-5">
            <h3 className="font-display text-xl font-semibold leading-snug text-brand-deep">{nombre}</h3>
            {descripcion ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground lg:sr-only">{descripcion}</p> : <p className="mt-2 text-sm italic text-muted-foreground">{proximamente(es)}</p>}
            {/* El enlace cubre toda la tarjeta (::after), así un clic en cualquier parte abre el programa. */}
            <Link to={`/programas?programa=${encodeURIComponent(programa.id_programa)}`} className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--paisaje-texto)] after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary group-hover:underline">{es ? "Conocer más" : "Learn more"}<ArrowRight className="size-4" /></Link>
          </div>
        </article>;
      })}
    </div>
    {programas.length > 1 && <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground sm:hidden">{es ? "Desliza para ver más" : "Swipe to see more"}<ArrowRight className="size-4" /></p>}
  </section>;
}

export function DetallePaisajePublico({ id }: { id: string }) {
  const { lang } = useI18n();
  const es = lang === "es";
  const [data, setData] = useState<PaisajePublicoDetalle | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error" | "no-encontrado">("cargando");
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setData(null); setEstado("cargando");
    obtenerPaisajePublico(id, controller.signal).then(paisaje => { if (!controller.signal.aborted) { setData(paisaje); setEstado("listo"); } }).catch(error => { if (!controller.signal.aborted) setEstado(error instanceof Error && error.message === "NOT_FOUND" ? "no-encontrado" : "error"); });
    return () => controller.abort();
  }, [id, intento]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [id]);
  useEffect(() => {
    if (estado !== "listo" || window.location.hash !== "#programas") return;
    const frame = window.requestAnimationFrame(() => document.getElementById("programas")?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [estado, id]);
  return <article className="min-h-[65vh] bg-background" style={varsPaisaje(data?.color)}><div className="container-site py-8 sm:py-16"><div className="mx-auto max-w-4xl">
    <Link to="/paisajes" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--paisaje-texto)] hover:underline"><ArrowLeft className="size-4" />{es ? "Volver a paisajes" : "Back to landscapes"}</Link>
    {estado === "cargando" && <p role="status" className="text-muted-foreground">{es ? "Cargando paisaje…" : "Loading landscape…"}</p>}
    {estado === "error" && <Mensaje mensaje={es ? "No fue posible mostrar este paisaje. Comprueba tu conexión." : "We couldn't load this landscape. Check your connection."} onRetry={() => setIntento(x => x + 1)} />}
    {estado === "no-encontrado" && <Mensaje mensaje={es ? "Este paisaje no está disponible." : "This landscape is unavailable."} />}
    {estado === "listo" && data && <>
      <header className="mb-8 rounded-3xl border-l-[6px] border-[var(--paisaje)] bg-[var(--paisaje-suave)] px-5 py-6 sm:px-8 sm:py-8">
        <span className="text-xs font-bold uppercase tracking-[.18em] text-[var(--paisaje-texto)]">{es ? "Paisaje" : "Landscape"}</span>
        <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-5xl">{es ? data.titulo_es : data.titulo_en}</h1>
        <LineaPaisaje nombre={data.titulo_es} color={data.color} className="mt-4 h-8 w-36 sm:h-10 sm:w-44" />
      </header>
      {data.bloques.length ? <div className="space-y-7 sm:space-y-9 [&>h2]:border-l-4 [&>h2]:border-[var(--paisaje)] [&>h2]:pl-3">{segmentar(data.bloques, (b) => b.tipo === "cifra", (b) => (b.tipo === "enlace" || b.tipo === "video") ? b.url : null).map((seg) => seg.tipo === "cifras" ? <GrupoCifras key={seg.items[0]?.id_bloque} cifras={seg.items.map((c) => ({ valor: ((es ? c.texto_es : c.texto_en) || "").replace(/<[^>]*>/g, ""), texto: (es ? c.pie_es : c.pie_en) || "" }))} /> : seg.tipo === "videos" ? <GrillaVideos key={seg.items[0]?.id_bloque} ids={seg.ids} /> : <RenderBloque key={seg.item.id_bloque} bloque={seg.item} />)}</div> : <Mensaje mensaje={es ? "Próximamente compartiremos más información sobre este paisaje." : "More information about this landscape will be available soon."} />}
      <ProgramasAsociados programas={Array.isArray(data.programas) ? data.programas : []} />
    </>}
  </div></div></article>;
}
