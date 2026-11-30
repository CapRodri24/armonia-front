import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CloudOff, CloudUpload, HardDrive, Loader2, Pencil, Trash2, TriangleAlert } from "lucide-react";
import { descartar, sincronizar, usePendientes, useSincronizacion, type EstadoGuardado, type ResumenRegistro } from "./offline";
import { confirmar } from "./Dialogo";
import type { Modulo } from "./guardado";
import { secondary } from "./ui";

const hora = (t: number) => new Date(t).toLocaleString("es-BO", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** Aviso en la cabecera del panel: conexión y contenidos por subir. */
export function EstadoConexion() {
  useSincronizacion();
  const { registros, subiendo, enLinea } = usePendientes();
  const pendientes = registros.filter((r) => r.estado !== "borrador").length;
  if (enLinea && !pendientes && !subiendo) return null;
  const texto = subiendo && pendientes ? "Subiendo…" : `${enLinea ? "" : "Sin conexión"}${!enLinea && pendientes ? " · " : ""}${pendientes ? `${pendientes} por subir` : ""}`;
  if (!texto) return null;
  return <span role="status" className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${enLinea ? "bg-[#eaf4fc] text-[#1c6aa3]" : "bg-amber-100 text-amber-900"}`}>
    {!enLinea ? <CloudOff className="size-4" /> : subiendo ? <Loader2 className="size-4 animate-spin" /> : <CloudUpload className="size-4" />}{texto}
  </span>;
}

/** Línea bajo el formulario: confirma que el progreso está a salvo en este equipo. */
export function AvisoProgreso({ estado }: { estado: EstadoGuardado }) {
  const { enLinea } = usePendientes();
  if (estado.tipo === "error") return <p role="alert" className="flex items-center gap-2 text-xs text-red-700"><TriangleAlert className="size-4 shrink-0" />No se pudo guardar el progreso en este equipo (puede faltar espacio). Guarda la publicación antes de cerrar.</p>;
  return <p className="flex items-center gap-2 text-xs text-muted-foreground">
    {enLinea ? <HardDrive className="size-4 shrink-0" /> : <CloudOff className="size-4 shrink-0 text-amber-700" />}
    <span>{estado.tipo ? `Progreso guardado en este equipo (${hora(estado.hora)}). ` : "Tu progreso se guarda solo en este equipo mientras escribes. "}{!enLinea && "Sin conexión: al pulsar Guardar quedará pendiente y se subirá cuando vuelva el internet."}</span>
  </p>;
}

const etiqueta = (r: ResumenRegistro, enLinea: boolean) =>
  r.estado === "borrador" ? { texto: "Borrador sin terminar", clase: "bg-slate-100 text-slate-700" }
    : r.estado === "revisar" ? { texto: "Necesita revisión", clase: "bg-red-100 text-red-800" }
      : { texto: enLinea ? "Por subir" : "Esperando conexión", clase: "bg-amber-100 text-amber-900" };

/** Contenidos guardados en este equipo que todavía no están en el servidor. */
export function PanelPendientes({ modulo, ocupado, onContinuar, onSubido }: {
  modulo: Modulo;
  ocupado: boolean;
  onContinuar: (clave: string) => void;
  onSubido: () => void;
}) {
  const { registros, subiendo, enLinea, subidos } = usePendientes();
  const previos = useRef(subidos);
  useEffect(() => {
    if (previos.current === subidos) return;
    previos.current = subidos;
    onSubido();
  });
  const propios = registros.filter((r) => r.modulo === modulo);
  if (!propios.length) return null;
  return <section aria-label="Guardado en este equipo" className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
    <div className="flex items-center gap-2"><HardDrive className="size-5 text-amber-800" /><h3 className="font-semibold text-brand-deep">Guardado en este equipo</h3></div>
    <ul className="space-y-2">
      {propios.map((r) => {
        const e = etiqueta(r, enLinea);
        return <li key={r.clave} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-3">
          <div className="min-w-0 flex-1 basis-60">
            <p className="break-words text-sm font-semibold text-brand-deep">{r.titulo || "Sin título"}</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className={`rounded-full px-2 py-0.5 font-semibold ${e.clase}`}>{e.texto}</span>{r.idRemoto ? "Edición" : "Nuevo"} · {hora(r.fecha)}</p>
            {r.error && <p className="mt-1 text-xs text-red-700">{r.error} {/iniciar sesión/.test(r.error) && <Link to="/login" className="font-semibold underline">Iniciar sesión</Link>}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {r.estado !== "borrador" && <button type="button" className={secondary} disabled={ocupado || subiendo || !enLinea} onClick={async () => {
              if (r.estado === "revisar" && !await confirmar({ tono: "aviso", titulo: "¿Subirlo de todas formas?", detalle: r.titulo || "Sin título", texto: r.error, aceptar: "Subir ahora" })) return;
              void sincronizar(r.estado === "revisar" ? r.clave : undefined);
            }}>{subiendo ? <Loader2 className="size-4 animate-spin" /> : <CloudUpload className="size-4" />}Subir ahora</button>}
            <button type="button" className={secondary} disabled={ocupado || subiendo} onClick={() => onContinuar(r.clave)}><Pencil className="size-4" />Continuar</button>
            <button type="button" className={`${secondary} text-red-700`} disabled={ocupado || subiendo} onClick={async () => {
              if (await confirmar({ tono: "peligro", titulo: "¿Descartar lo guardado?", detalle: r.titulo || "Sin título", texto: "Se borrará lo que está guardado en este equipo y no se podrá recuperar. Lo que ya está publicado no cambia.", aceptar: "Descartar" })) void descartar(r.clave);
            }}><Trash2 className="size-4" />Descartar</button>
          </div>
        </li>;
      })}
    </ul>
  </section>;
}
