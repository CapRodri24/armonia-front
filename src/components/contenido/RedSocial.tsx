import { ExternalLink } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { enlaceDeRed, esRedNoticia, REDES_NOTICIAS, type RedNoticia } from "@/config/redesNoticias";
import { urlLimpia } from "@/lib/enlaces";

const trazos: Record<RedNoticia, string> = {
  facebook: "M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.94 8.44-9.94z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z",
  tiktok: "M16.6 2h-3.4v13.6a2.8 2.8 0 1 1-2-2.7V9.4a6.3 6.3 0 1 0 5.4 6.2V8.7a7.7 7.7 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.7z",
  youtube: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.5 15.6V8.4l6.3 3.6-6.3 3.6z",
  x: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z",
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.8h4V21H3V9.8zm6.5 0h3.8v1.5h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.5 4.7 5.8V21h-4v-5.1c0-1.2 0-2.8-1.8-2.8s-2.1 1.3-2.1 2.7V21h-4.4V9.8z",
  whatsapp: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.4-.2-2.6.7.7-2.5-.2-.4A8 8 0 0 1 12 4zM8.7 7.5c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.3 2.4 1 2.9.8 3.5.7.5 0 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3l-.5-.3-1.8-.9c-.3-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1a6.600 6.600 0 0 1-3.300-2.900c-.2-.4.2-.4.600-1.200.1-.2 0-.3 0-.5l-.800-1.900c-.2-.5-.4-.5-.6-.5h-.600z",
  flickr: "M6.500 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm11 0a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
};

export function IconoRed({ red, className = "" }: { red: RedNoticia; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path d={trazos[red]} /></svg>;
}

/** Tarjeta de una red social: ícono, nombre y enlace que se abre en otra pestaña. */
export function TarjetaRed({ red, url }: { red: string | null | undefined; url: string | null | undefined }) {
  const { lang } = useI18n();
  if (!esRedNoticia(red) || !url || !enlaceDeRed(red, url)) return null;
  const { nombre, color } = REDES_NOTICIAS[red];
  return <a href={url} target="_blank" rel="noopener noreferrer" className="group flex h-full min-w-0 items-center gap-4 rounded-2xl border border-border bg-background p-5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-white" style={{ backgroundColor: color }}><IconoRed red={red} className="size-7" /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-display text-xl font-bold leading-tight text-brand-deep">{nombre}</span>
      <span className="block truncate text-sm text-muted-foreground">{urlLimpia(url)}</span>
      <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline">{lang === "es" ? "Visitar" : "Visit"}<ExternalLink className="size-4" aria-hidden="true" /></span>
    </span>
  </a>;
}
