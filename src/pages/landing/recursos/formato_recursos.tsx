import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CalendarDays, Download, Eye, ExternalLink, Loader2, X } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { imagenRecursoUrl, descargarPdf, pdfParaVer, type PdfRecurso, type Recurso } from "@/api/recursosApi";
import { tamanoLegible } from "@/lib/enlaces";
import { fechaLarga } from "@/lib/utils";
import { SinFoto, proximamente } from "@/components/contenido/SinFoto";

/** En celulares y tabletas los navegadores no muestran PDF dentro de la página: se abre en otra pestaña. */
const pantallaAmplia = () => typeof window !== "undefined" && window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;

function VistaPrevia({ nombre, url, onCerrar }: { nombre: string; url: string; onCerrar: () => void }) {
  const { lang } = useI18n();
  const es = lang === "es";
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return <dialog ref={ref} aria-label={nombre} onCancel={(e) => { e.preventDefault(); onCerrar(); }} onPointerDown={(e) => { if (e.target === e.currentTarget) onCerrar(); }}
    className="fixed inset-0 m-auto h-[92dvh] w-[min(1100px,94vw)] max-w-none overflow-hidden rounded-2xl border-0 bg-background p-0 shadow-2xl backdrop:bg-black/70">
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-brand-deep" title={nombre}>{nombre}</p>
        <a href={url} download={nombre} className="inline-flex min-h-10 items-center gap-2 rounded-[999px] bg-primary px-4 text-sm font-semibold text-primary-foreground hover:brightness-105"><Download className="size-4" />{es ? "Descargar" : "Download"}</a>
        <button type="button" autoFocus onClick={onCerrar} aria-label={es ? "Cerrar vista previa" : "Close preview"} className="grid size-10 place-items-center rounded-[999px] text-muted-foreground hover:bg-muted hover:text-foreground"><X className="size-5" /></button>
      </div>
      <iframe src={url} title={nombre} className="min-h-0 w-full flex-1 border-0 bg-muted" />
    </div>
  </dialog>;
}

export function RecursoCard({ item }: { item: Recurso }) {
  const { lang } = useI18n();
  const es = lang === "es";
  const [failed, setFailed] = useState(false);
  const [ocupado, setOcupado] = useState("");
  const [error, setError] = useState("");
  const [vista, setVista] = useState<{ nombre: string; url: string } | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [desborda, setDesborda] = useState(false);
  const texto = useRef<HTMLParagraphElement>(null);
  useEffect(() => setFailed(false), [item.imageId]);
  const title = es ? item.title : item.titleEn || item.title;
  const programa = es ? item.programName : item.programNameEn || item.programName;
  const description = (es ? item.description : item.descriptionEn || item.description).trim();

  // «Ver más» solo aparece si la descripción no cabe en las líneas de la tarjeta.
  useLayoutEffect(() => {
    const el = texto.current;
    if (!el || abierto) return;
    const medir = () => setDesborda(el.scrollHeight > el.clientHeight + 2);
    medir();
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => o.disconnect();
  }, [description, abierto]);
  useEffect(() => () => { if (vista) URL.revokeObjectURL(vista.url); }, [vista]);

  async function descargar(f: PdfRecurso) {
    setOcupado(`d${f.id}`); setError("");
    try { await descargarPdf(f.id, f.name); }
    catch { setError(es ? "No se pudo descargar el PDF. Comprueba tu conexión y vuelve a intentarlo." : "The PDF could not be downloaded. Check your connection and try again."); }
    finally { setOcupado(""); }
  }
  async function ver(f: PdfRecurso) {
    setOcupado(`v${f.id}`); setError("");
    // La pestaña se abre antes de esperar la descarga para que el navegador no la bloquee.
    const pestana = pantallaAmplia() ? null : window.open("", "_blank");
    try {
      const url = await pdfParaVer(f.id);
      if (pestana) { pestana.location.href = url; window.setTimeout(() => URL.revokeObjectURL(url), 120000); }
      else setVista({ nombre: f.name, url });
    } catch {
      pestana?.close();
      setError(es ? "No se pudo abrir la vista previa. Comprueba tu conexión y vuelve a intentarlo." : "The preview could not be opened. Check your connection and try again.");
    } finally { setOcupado(""); }
  }

  const boton = "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[999px] px-2.5 text-[13px] sm:px-3 sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60";
  return <article className="grid grid-cols-[104px_minmax(0,1fr)] overflow-hidden md:grid-cols-[180px_minmax(0,1fr)_250px] rounded-2xl border border-border bg-background shadow-sm transition-shadow hover:shadow-md">
    <div className="bg-secondary p-2 md:p-3">
      {!failed && item.imageId
        ? <img className="aspect-[3/4] w-full rounded-lg object-cover" src={imagenRecursoUrl(item.imageId)} alt={title} loading="lazy" onError={() => setFailed(true)} />
        : <SinFoto alt={title} className="aspect-[3/4] w-full" />}
    </div>
    <div className="min-w-0 p-4 md:p-6">
      {(item.date || programa) && <div className="mb-2.5 flex flex-wrap items-center gap-2">
        {item.date && <time dateTime={item.date} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground"><CalendarDays className="size-4 shrink-0" aria-hidden="true" />{fechaLarga(item.date, es)}</time>}
        {programa && <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-brand-deep">{programa}</span>}
      </div>}
      <h3 className="line-clamp-3 font-display text-lg leading-snug text-brand-deep sm:text-xl" title={title}>{title}</h3>
      {item.author && <p className="mt-1.5 text-sm text-muted-foreground"><span className="font-semibold">{es ? "Autor:" : "Author:"}</span> {item.author}</p>}
      <p ref={texto} className={`mt-2 whitespace-pre-line break-words text-sm leading-relaxed ${description ? "text-tinta" : "italic text-muted-foreground"} ${abierto ? "" : "line-clamp-2 md:line-clamp-3"}`}>{description || proximamente(es)}</p>
      {(desborda || abierto) && <button type="button" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)} className="mt-1 w-fit text-sm font-semibold text-primary hover:underline">{abierto ? (es ? "Ver menos" : "Show less") : (es ? "Ver más" : "Show more")}</button>}
    </div>
    <div className="col-span-2 space-y-2 self-center border-t border-border p-3 md:col-span-1 md:border-t-0 md:py-5 md:pl-0 md:pr-5">
        {item.files.map((f) => <div key={f.id} className="rounded-xl border border-border p-2.5">
          {item.files.length > 1 && <p className="mb-2 truncate px-1 text-xs text-muted-foreground" title={f.name}>{f.name}</p>}
          <div className="flex gap-2 md:flex-col">
            <button type="button" disabled={!!ocupado} onClick={() => void ver(f)} className={`${boton} border border-primary/30 text-primary hover:bg-primary/5`}>
              {ocupado === `v${f.id}` ? <Loader2 className="size-4 animate-spin" /> : pantallaAmplia() ? <Eye className="size-4" /> : <ExternalLink className="size-4" />}{es ? "Vista previa" : "Preview"}
            </button>
            <button type="button" disabled={!!ocupado} onClick={() => void descargar(f)} className={`${boton} bg-primary text-primary-foreground hover:brightness-105`}>
              {ocupado === `d${f.id}` ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}{es ? "Descargar" : "Download"}
            </button>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-muted-foreground">PDF{f.size ? ` · ${tamanoLegible(f.size)}` : ""}</p>
        </div>)}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
    {vista && <VistaPrevia nombre={vista.nombre} url={vista.url} onCerrar={() => setVista(null)} />}
  </article>;
}
export default RecursoCard;
