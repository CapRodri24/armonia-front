// Carrusel de promociones en todas las pantallas: varias tarjetas a la vez, flechas y contador.
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function CarruselPromociones({ children, nombre, es }: { children: ReactNode; nombre: string; es: boolean }) {
  const items = Children.toArray(children);
  const pista = useRef<HTMLDivElement>(null);
  const [inicio, setInicio] = useState(true);
  const [fin, setFin] = useState(false);
  const [actual, setActual] = useState(1);
  const [porVista, setPorVista] = useState(1);

  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    let cuadro = 0;
    const medir = () => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => {
        const primero = el.firstElementChild as HTMLElement | null;
        const paso = primero ? primero.offsetWidth + 16 : el.clientWidth;
        setInicio(el.scrollLeft <= 4);
        setFin(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
        setActual(Math.min(items.length, Math.round(el.scrollLeft / paso) + 1));
        setPorVista(Math.max(1, Math.round(el.clientWidth / paso)));
      });
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => { el.removeEventListener("scroll", medir); o.disconnect(); cancelAnimationFrame(cuadro); };
  }, [items.length]);

  function mover(paso: 1 | -1) {
    const el = pista.current;
    const primero = el?.firstElementChild as HTMLElement | null;
    if (!el || !primero) return;
    el.scrollBy({ left: paso * (primero.offsetWidth + 16), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const flecha = "grid size-10 shrink-0 place-items-center rounded-[999px] border border-border bg-background text-brand-deep shadow-sm transition-colors hover:border-primary hover:text-primary disabled:opacity-35 disabled:hover:border-border disabled:hover:text-brand-deep";
  const hasta = Math.min(items.length, actual + porVista - 1);
  return <div role="region" aria-roledescription={es ? "carrusel" : "carousel"} aria-label={nombre}>
    <div ref={pista} className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((item, i) => <div key={i} role="group" aria-roledescription={es ? "diapositiva" : "slide"} aria-label={`${i + 1} / ${items.length}`}
        className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] xl:w-[calc((100%-2rem)/3)]">{item}</div>)}
    </div>
    {items.length > porVista && <div className="mt-3 flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground" aria-live="polite">{actual === hasta ? actual : `${actual}–${hasta}`} {es ? "de" : "of"} {items.length}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => mover(-1)} disabled={inicio} aria-label={es ? "Promociones anteriores" : "Previous offers"} className={flecha}><ChevronLeft className="size-5" /></button>
        <button type="button" onClick={() => mover(1)} disabled={fin} aria-label={es ? "Promociones siguientes" : "Next offers"} className={flecha}><ChevronRight className="size-5" /></button>
      </div>
    </div>}
  </div>;
}
