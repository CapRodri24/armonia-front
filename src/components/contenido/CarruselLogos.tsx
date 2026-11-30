import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export type Logo = { src: string; alt?: string };

/** Carrusel pequeño de logotipos: varios a la vez (según el ancho), completos, con flechas y avance automático. */
export function CarruselLogos({ logos }: { logos: Logo[] }) {
  const { lang } = useI18n();
  const es = lang === "es";
  const pista = useRef<HTMLUListElement>(null);
  const [desborda, setDesborda] = useState(false);
  const [pausa, setPausa] = useState(false);
  const visibles = logos.filter((l) => l.src);

  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    const medir = () => setDesborda(el.scrollWidth > el.clientWidth + 4);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [visibles.length]);

  function mover(paso: 1 | -1) {
    const el = pista.current;
    const primero = el?.firstElementChild;
    if (!el || !(primero instanceof HTMLElement)) return;
    const max = el.scrollWidth - el.clientWidth;
    const ancho = primero.offsetWidth;
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Al llegar a un extremo continúa por el otro.
    const destino = paso > 0 ? (el.scrollLeft >= max - 4 ? 0 : el.scrollLeft + ancho) : (el.scrollLeft <= 4 ? max : el.scrollLeft - ancho);
    el.scrollTo({ left: destino, behavior: suave ? "smooth" : "instant" });
  }

  useEffect(() => {
    if (!desborda || pausa || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => { if (!document.hidden) mover(1); }, 4000);
    return () => window.clearInterval(id);
  }, [desborda, pausa]);

  if (!visibles.length) return null;
  const flecha = "grid size-9 shrink-0 place-items-center rounded-[999px] bg-slate-200 text-slate-600 transition-colors hover:bg-slate-300 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <div
    role="region" aria-roledescription={es ? "carrusel" : "carousel"} aria-label="Logos"
    className="@container flex min-w-0 items-center gap-2"
    onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)}
    onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}
    onTouchStart={() => setPausa(true)} onTouchEnd={() => setPausa(false)} onTouchCancel={() => setPausa(false)}
  >
    {desborda && <button type="button" aria-label={es ? "Logos anteriores" : "Previous logos"} onClick={() => mover(-1)} className={flecha}><ChevronLeft className="size-5" /></button>}
    <ul ref={pista} className="flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [justify-content:safe_center] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {visibles.map((logo, i) => <li key={i} className="grid h-28 shrink-0 basis-1/2 snap-start place-items-center px-3 @md:h-36 @md:basis-1/3 @2xl:basis-1/4">
        <img src={logo.src} alt={logo.alt || ""} loading="lazy" draggable={false} className="max-h-24 max-w-full rounded-none object-contain @md:max-h-32" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
      </li>)}
    </ul>
    {desborda && <button type="button" aria-label={es ? "Logos siguientes" : "Next logos"} onClick={() => mover(1)} className={flecha}><ChevronRight className="size-5" /></button>}
  </div>;
}
