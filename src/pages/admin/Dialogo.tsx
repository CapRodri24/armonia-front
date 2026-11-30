import { useEffect, useId, useRef, useState } from "react";
import { CircleHelp, Trash2, TriangleAlert, X } from "lucide-react";

export type OpcionesDialogo = {
  titulo: string;
  texto: string;
  /** Nombre del contenido afectado, destacado en un recuadro. */
  detalle?: string;
  aceptar: string;
  cancelar?: string;
  tono?: "peligro" | "aviso" | "normal";
};

const tonos = {
  peligro: { Icono: Trash2, icono: "bg-red-50 text-red-700 ring-red-100", boton: "bg-red-700 hover:bg-red-800" },
  aviso: { Icono: TriangleAlert, icono: "bg-amber-50 text-amber-700 ring-amber-100", boton: "bg-[#2381C4] hover:bg-[#1c6aa3]" },
  normal: { Icono: CircleHelp, icono: "bg-[#eaf4fc] text-[#2381C4] ring-[#dcecf8]", boton: "bg-[#2381C4] hover:bg-[#1c6aa3]" },
};

/** Ventana de confirmación del panel. `onCerrar` recibe true (aceptar), false (cancelar) o null (Esc, X o clic fuera). */
export function Dialogo({ titulo, texto, detalle, aceptar, cancelar = "Cancelar", tono = "normal", onCerrar }: OpcionesDialogo & { onCerrar: (valor: boolean | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { Icono, icono, boton } = tonos[tono];
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  const base = "inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2381C4]/25 motion-reduce:transition-none sm:flex-none";
  return <dialog
    ref={ref}
    aria-labelledby={`${id}-t`}
    aria-describedby={`${id}-d`}
    onCancel={(e) => { e.preventDefault(); onCerrar(null); }}
    onPointerDown={(e) => { if (e.target === e.currentTarget) onCerrar(null); }}
    className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-[#dce7ef] bg-white p-0 text-black shadow-[0_30px_80px_-20px_rgba(18,60,96,0.45)] backdrop:bg-[#0d2c47]/55 backdrop:backdrop-blur-[2px] animate-in fade-in-0 zoom-in-95 duration-150 motion-reduce:animate-none"
  >
    <div className="relative p-6 sm:p-7">
      <button type="button" aria-label="Cerrar" onClick={() => onCerrar(null)} className="absolute right-4 top-4 grid size-9 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2381C4]"><X className="size-5" /></button>
      <span aria-hidden="true" className={`grid size-14 place-items-center rounded-2xl ring-4 ${icono}`}><Icono className="size-7" /></span>
      <h2 id={`${id}-t`} className="mt-5 pr-4 font-display text-2xl font-bold leading-tight text-brand-deep">{titulo}</h2>
      <div id={`${id}-d`}>
        {detalle && <p className="mt-3 line-clamp-3 break-words rounded-xl border border-[#dce7ef] bg-[#f5faff] px-4 py-3 text-sm font-semibold text-black">{detalle}</p>}
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">{texto}</p>
      </div>
    </div>
    <div className="flex flex-col-reverse gap-2 border-t border-[#e6eef4] bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end sm:px-7">
      <button type="button" autoFocus className={`${base} border border-[#d5e2ec] bg-white text-black hover:bg-slate-100`} onClick={() => onCerrar(false)}>{cancelar}</button>
      <button type="button" className={`${base} text-white shadow-sm ${boton}`} onClick={() => onCerrar(true)}>{aceptar}</button>
    </div>
  </dialog>;
}

type Pedido = OpcionesDialogo & { resolver: (valor: boolean | null) => void; n: number };
let mostrar: ((p: Pedido) => void) | null = null;
let numero = 0;

/** Reemplaza a window.confirm: `if (await confirmar({...}))`. */
export function confirmar(opciones: OpcionesDialogo): Promise<boolean | null> {
  return new Promise((resolver) => {
    if (mostrar) mostrar({ ...opciones, resolver, n: ++numero });
    else resolver(null);
  });
}

/** Se monta una vez en el panel para que confirmar() funcione en todas sus secciones. */
export function AnfitrionDialogos() {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const actual = useRef<Pedido | null>(null);
  useEffect(() => {
    mostrar = (p) => { actual.current?.resolver(null); actual.current = p; setPedido(p); };
    return () => { mostrar = null; actual.current?.resolver(null); actual.current = null; };
  }, []);
  if (!pedido) return null;
  return <Dialogo key={pedido.n} {...pedido} onCerrar={(valor) => { actual.current = null; setPedido(null); pedido.resolver(valor); }} />;
}
