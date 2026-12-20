// La vista previa acompaña al formulario: el bloque que se edita queda a la misma altura en ambos lados.
import { useEffect, useRef } from "react";
import type { Segmento } from "@/components/contenido/BloquesNarrativos";
import type { BloqueLocal } from "./guardado";

const BLOQUE = '[data-field-id^="bloque-"]';

/** Bloques que dibuja un segmento de la vista previa (las cifras y los videos seguidos van juntos). */
export const idsSegmento = (s: Segmento<BloqueLocal>) => (s.tipo === "uno" ? [s.item] : s.items).map((b) => b.localId).join(" ");

/**
 * `formulario`: contiene los bloques, marcados con data-field-id="bloque-<id>".
 * `vista`: zona con desplazamiento propio, con data-previa="<id>" en cada segmento.
 */
export function useVistaSincronizada(activo: boolean) {
  const formulario = useRef<HTMLFormElement>(null);
  const vista = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = formulario.current, v = vista.current;
    if (!activo || !f || !v) return;
    let cuadro = 0;
    let recien: HTMLElement | null = null; // bloque recién añadido
    const bloques = () => [...f.querySelectorAll<HTMLElement>(BLOQUE)];
    const enFoco = () => document.activeElement?.closest<HTMLElement>(BLOQUE) ?? null;
    let total = bloques().length;
    const seVe = (e: HTMLElement) => { const r = e.getBoundingClientRect(); return r.bottom > 90 && r.top < window.innerHeight - 40; };

    function alinear() {
      cuadro = 0;
      if (!v || v.scrollHeight <= v.clientHeight) return;
      const lista = bloques(), guia = window.innerHeight * 0.35, foco = enFoco();
      if (recien && (!recien.isConnected || !seVe(recien))) recien = null;
      const distancia = (e: HTMLElement) => { const r = e.getBoundingClientRect(); return r.top > guia ? r.top - guia : r.bottom < guia ? guia - r.bottom : 0; };
      const cercano = lista.reduce<HTMLElement | null>((m, e) => !m || distancia(e) < distancia(m) ? e : m, null);
      const elegido = recien ?? (foco && lista.includes(foco) && seVe(foco) ? foco : null);
      const bloque = elegido ?? cercano;
      v.querySelectorAll("[data-activa]").forEach((e) => e.removeAttribute("data-activa"));
      const destino = bloque && v.querySelector<HTMLElement>(`[data-previa~="${bloque.dataset["fieldId"]!.slice(7)}"]`);
      // Todavía en los datos generales, antes del primer bloque: la vista previa empieza arriba.
      if (!bloque || !destino || (!elegido && bloque === lista[0] && bloque.getBoundingClientRect().top > window.innerHeight * 0.6)) { v.scrollTop = 0; return; }
      destino.setAttribute("data-activa", "");
      const b = bloque.getBoundingClientRect(), d = destino.getBoundingClientRect(), caja = v.getBoundingClientRect();
      // Los dos empiezan a la misma altura. Si el bloque ya sale por arriba, se sigue el mismo punto de lectura.
      const borde = caja.top + 12;
      const parte = b.top < borde && b.height ? Math.min(1, (borde - b.top) / b.height) : 0;
      v.scrollTop += d.top + parte * d.height - Math.max(b.top, borde);
    }
    const pedir = () => { cuadro ||= requestAnimationFrame(alinear); };
    const alEnfocar = () => { if (enFoco() !== recien) recien = null; pedir(); };
    const alCambiar = () => {
      const lista = bloques();
      if (lista.length > total) recien = lista[lista.length - 1] ?? null;
      total = lista.length;
      pedir();
    };
    // Cambios de tamaño (texto nuevo, fotos que terminan de cargar) y bloques añadidos, movidos o quitados.
    const tamano = new ResizeObserver(pedir);
    tamano.observe(f);
    if (v.firstElementChild) tamano.observe(v.firstElementChild);
    const cambios = new MutationObserver(alCambiar);
    cambios.observe(f, { childList: true, subtree: true });
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    f.addEventListener("focusin", alEnfocar);
    f.addEventListener("input", pedir);
    pedir();
    return () => {
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      cambios.disconnect();
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      f.removeEventListener("focusin", alEnfocar);
      f.removeEventListener("input", pedir);
    };
  }, [activo]);
  return { formulario, vista };
}
