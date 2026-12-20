// Piezas compartidas por los editores de noticias, programas y paisajes:
// el bloque PDF (subir archivo) y la ayuda del bloque Enlace.
import { useEffect, useState, type ChangeEvent } from "react";
import { ChevronLeft, ChevronRight, FileText, FileUp, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { CarruselLogos } from "@/components/contenido/CarruselLogos";
import type { ImagenPaisaje, PdfBloque } from "@/api/paisajesApi";
import { pdfContenidoUrl } from "@/api/paisajesPublicosApi";
import { VisorPdf } from "@/components/contenido/EnlaceIncrustado";
import { filasResultados, unirResultados, type Resultado } from "@/components/contenido/BloquesNarrativos";
import { detectarEnlace, listaYoutube, NOMBRE_TIPO_ENLACE, tamanoLegible } from "@/lib/enlaces";
import { field, secondary } from "./ui";

export const MAX_PDF_BLOQUE = 10 * 1024 * 1024;

/** Indica, mientras se escribe, cómo se va a mostrar el enlace en la página. */
export function AyudaEnlace({ url }: { url: string }) {
  if (!url.trim()) {
    return <span className="mt-1 block text-xs font-normal text-muted-foreground">
      Pega el enlace y la página reconoce qué es: los videos y listas de reproducción de YouTube, audios de SoundCloud, presentaciones de Genially, grabaciones de Macaulay Library y PDF (también de Google Drive) se ven dentro de la página. Los enlaces de eBird y de cualquier otra página aparecen como referencia.
    </span>;
  }
  const enlace = detectarEnlace(url);
  if (!enlace) return <span className="mt-1 block text-xs font-normal text-red-700">Enlace no válido: debe empezar con https:// o http://.</span>;
  const lista = enlace.tipo === "youtube" ? listaYoutube(new URL(enlace.url)) : null;
  return <span className="mt-1 block text-xs font-normal text-muted-foreground">
    Se mostrará como: <strong className="font-semibold text-primary">{NOMBRE_TIPO_ENLACE[enlace.tipo].es}</strong>
    {lista && <span className="mt-1 block">Este video está en una lista. Para mostrar la lista completa, pega este enlace: <strong className="break-all font-semibold text-primary">https://www.youtube.com/playlist?list={lista}</strong></span>}
  </span>;
}

/** Bloque «Resultados»: un título y una tarjeta por logro, con su dato destacado opcional. */
export function ResultadosEditor({ titulo, valor, onTitulo, onValor }: { titulo: string; valor: string; onTitulo: (v: string) => void; onValor: (v: string) => void }) {
  const filas = filasResultados(valor);
  const cambiar = (i: number, parte: Partial<Resultado>) => onValor(unirResultados(filas.map((f, j) => j === i ? { ...f, ...parte } : f)));
  return <div className="space-y-3">
    <label className="block text-sm font-medium">Título del bloque
      <input className={field} maxLength={120} value={titulo} onChange={(e) => onTitulo(e.target.value)} placeholder="Resultados" />
    </label>
    {filas.map((f, i) => <div key={i} className="grid gap-3 rounded-xl border border-border bg-background p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
      <label className="block text-sm font-medium">Dato destacado
        <input className={field} maxLength={40} value={f.dato} onChange={(e) => cambiar(i, { dato: e.target.value })} placeholder="125" />
      </label>
      <label className="block text-sm font-medium">Resultado
        <textarea rows={3} className={field} maxLength={400} value={f.texto} onChange={(e) => cambiar(i, { texto: e.target.value })} placeholder="bomberos comunitarios capacitados hasta marzo de 2026" />
      </label>
      <button type="button" className={`${secondary} self-start text-red-700 sm:mt-6`} disabled={filas.length === 1} aria-label={`Quitar resultado ${i + 1}`} onClick={() => onValor(unirResultados(filas.filter((_, j) => j !== i)))}><Trash2 className="size-4" /></button>
    </div>)}
    <button type="button" className={secondary} disabled={filas.length >= 9} onClick={() => onValor(unirResultados([...filas, { dato: "", texto: "" }]))}><Plus className="size-4" />Añadir resultado</button>
    <p className="text-xs text-muted-foreground">Cada resultado es una tarjeta. El dato destacado (una cifra corta) es opcional y se muestra en grande.</p>
  </div>;
}

export function leerPdf(file: File): Promise<PdfBloque> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return Promise.reject(new Error("El archivo debe ser un PDF."));
  if (file.size > MAX_PDF_BLOQUE) return Promise.reject(new Error("El PDF debe pesar como máximo 10 MB."));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el PDF."));
    reader.onload = () => {
      if (typeof reader.result !== "string") return reject(new Error("No se pudo leer el PDF."));
      // Algunos sistemas no informan el tipo del archivo: se normaliza a application/pdf.
      const archivo = reader.result.replace(/^data:[^;]*;base64,/, "data:application/pdf;base64,");
      resolve({ archivo, nombre_archivo: file.name, tamano_bytes: file.size });
    };
    reader.readAsDataURL(file);
  });
}

export function PdfEditor({ pdf, onChange }: { pdf: PdfBloque | undefined; onChange: (pdf: PdfBloque) => void }) {
  const [error, setError] = useState("");
  const tiene = Boolean(pdf?.archivo || pdf?.id_archivo_pdf);
  async function cargar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try { onChange(await leerPdf(file)); } catch (err) { setError(err instanceof Error ? err.message : "No se pudo leer el PDF."); }
  }
  return <div className="space-y-2">
    {tiene && <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
      <FileText className="size-6 shrink-0 text-red-700" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold" title={pdf?.nombre_archivo}>{pdf?.nombre_archivo || "documento.pdf"}</p>
        <p className="text-xs text-muted-foreground">PDF{pdf?.tamano_bytes ? ` · ${tamanoLegible(pdf.tamano_bytes)}` : ""}</p>
      </div>
    </div>}
    <label className={`${secondary} cursor-pointer`}>
      <FileUp className="size-4" />{tiene ? "Reemplazar PDF" : "Subir PDF"}
      <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={cargar} />
    </label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <p className="text-xs text-muted-foreground">Máximo 10 MB. En la página se podrá ver y descargar. Si el PDF ya está publicado en internet o en Google Drive, también puedes usar un bloque Enlace.</p>
  </div>;
}

export const MAX_LOGOS = 30;

function leerLogo(file: File): Promise<ImagenPaisaje> {
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) return Promise.reject(new Error("Utiliza JPG, PNG, WEBP o GIF."));
  if (file.size > 5 * 1024 * 1024) return Promise.reject(new Error("Cada logo debe pesar como máximo 5 MB."));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el logo."));
    reader.onload = () => typeof reader.result === "string"
      ? resolve({ archivo: reader.result, nombre_archivo: file.name, credito: "" })
      : reject(new Error("No se pudo leer el logo."));
    reader.readAsDataURL(file);
  });
}

/** Bloque «Logos»: miniaturas que se pueden añadir de a varias, reordenar y quitar. */
export function LogosEditor({ imagenes, onChange }: { imagenes: ImagenPaisaje[]; onChange: (cambiar: (logos: ImagenPaisaje[]) => ImagenPaisaje[]) => void }) {
  const [error, setError] = useState("");
  async function agregar(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setError("");
    if (imagenes.length + files.length > MAX_LOGOS) { setError(`El carrusel admite un máximo de ${MAX_LOGOS} logos.`); return; }
    try {
      const nuevos = await Promise.all(files.map(leerLogo));
      onChange((logos) => [...logos, ...nuevos].slice(0, MAX_LOGOS));
    } catch (err) { setError(err instanceof Error ? err.message : "No se pudo leer el logo."); }
  }
  const mover = (i: number, paso: 1 | -1) => onChange((logos) => {
    const copia = [...logos], a = copia[i], b = copia[i + paso];
    if (!a || !b) return logos;
    copia[i] = b; copia[i + paso] = a;
    return copia;
  });
  const boton = "grid size-8 place-items-center rounded-lg text-slate-600 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30";
  return <div className="space-y-3">
    {imagenes.length > 0 && <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {imagenes.map((img, i) => <li key={i} className="rounded-xl border border-border bg-background p-2">
        <img src={img.archivo || ""} alt={img.nombre_archivo || `Logo ${i + 1}`} title={img.nombre_archivo} className="h-20 w-full rounded-none object-contain" />
        <div className="mt-1 flex justify-center gap-0.5">
          <button type="button" className={boton} disabled={i === 0} aria-label={`Mover logo ${i + 1} a la izquierda`} onClick={() => mover(i, -1)}><ChevronLeft className="size-4" /></button>
          <button type="button" className={`${boton} !text-red-700`} aria-label={`Quitar logo ${i + 1}`} onClick={() => onChange((logos) => logos.filter((_, j) => j !== i))}><X className="size-4" /></button>
          <button type="button" className={boton} disabled={i === imagenes.length - 1} aria-label={`Mover logo ${i + 1} a la derecha`} onClick={() => mover(i, 1)}><ChevronRight className="size-4" /></button>
        </div>
      </li>)}
    </ul>}
    <label className={`${secondary} cursor-pointer`}>
      <ImagePlus className="size-4" />Añadir logos
      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={agregar} />
    </label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <p className="text-xs text-muted-foreground">Puedes elegir varios a la vez (máximo {MAX_LOGOS}). Se muestran pequeños, uno al lado del otro y sin recortes. Recomendado: PNG con fondo transparente, de unos 400 × 300 px.</p>
  </div>;
}

export function VistaPreviaLogos({ imagenes }: { imagenes: ImagenPaisaje[] | undefined }) {
  const logos = (imagenes || []).filter((i) => i.archivo).map((i) => ({ src: i.archivo || "" }));
  return logos.length ? <CarruselLogos logos={logos} /> : <p className="text-sm text-muted-foreground">Sin logos.</p>;
}

/** Vista previa del bloque PDF: el guardado se sirve desde la API; el nuevo, desde el archivo elegido. */
export function VistaPreviaPdf({ pdf }: { pdf: PdfBloque | undefined }) {
  const [local, setLocal] = useState("");
  useEffect(() => {
    if (!pdf?.archivo) { setLocal(""); return; }
    const binario = atob(pdf.archivo.split(",")[1] || "");
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    setLocal(url);
    return () => URL.revokeObjectURL(url);
  }, [pdf?.archivo]);
  const nombre = pdf?.nombre_archivo || "documento.pdf";
  if (local) return <VisorPdf vista={local} descarga={local} nombre={nombre} tamano={pdf?.tamano_bytes} />;
  const guardado = pdfContenidoUrl(pdf?.id_archivo_pdf);
  if (guardado) return <VisorPdf vista={guardado} descarga={pdfContenidoUrl(pdf?.id_archivo_pdf, true) || guardado} nombre={nombre} tamano={pdf?.tamano_bytes} />;
  return <p className="text-sm text-muted-foreground">Sin PDF.</p>;
}
