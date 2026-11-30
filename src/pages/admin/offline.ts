// Trabajo sin conexión del panel: los borradores se guardan en IndexedDB (admite fotos y PDF)
// y los que quedaron pendientes se suben al recuperar la conexión.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { esErrorRed, esErrorSesion, guardarBorrador, versionServidor, type BorradorBase, type BorradorNoticia, type Modulo } from "./guardado";
import { CATEGORIA_REDES, esRedNoticia, REDES_NOTICIAS } from "@/config/redesNoticias";

export type Registro = {
  /** «modulo:id» al editar, «modulo:nuevo:uuid» al crear. */
  clave: string;
  /** Identificador de envío para que el servidor no duplique los registros nuevos. */
  envio: string;
  usuario: string;
  modulo: Modulo;
  idRemoto: string;
  titulo: string;
  borrador: BorradorBase;
  /** borrador: en edición. pendiente: se subirá solo. revisar: no se pudo subir y necesita una decisión. */
  estado: "borrador" | "pendiente" | "revisar";
  fecha: number;
  /** updated_at del servidor cuando se empezó a editar. */
  base: string;
  error: string;
};
export type ResumenRegistro = Omit<Registro, "borrador">;

/** Identifica al usuario de la sesión para no mezclar borradores en equipos compartidos. */
function usuarioActual(): string {
  try {
    const parte = (localStorage.getItem("auth_token") || "").split(".")[1] || "";
    const datos = JSON.parse(atob(parte.replace(/-/g, "+").replace(/_/g, "/"))) as { sub?: unknown };
    return String(datos.sub ?? "");
  } catch { return ""; }
}

// ---------- IndexedDB ----------
let conexion: Promise<IDBDatabase> | null = null;
function abrirBase(): Promise<IDBDatabase> {
  conexion ??= new Promise<IDBDatabase>((resolve, reject) => {
    const pedido = indexedDB.open("armonia-panel", 1);
    pedido.onupgradeneeded = () => {
      pedido.result.createObjectStore("registros", { keyPath: "clave" });
      pedido.result.createObjectStore("listas");
    };
    pedido.onsuccess = () => {
      pedido.result.onversionchange = () => { pedido.result.close(); conexion = null; };
      resolve(pedido.result);
    };
    pedido.onerror = () => { conexion = null; reject(pedido.error); };
  });
  return conexion;
}
async function tx<T>(almacen: "registros" | "listas", modo: IDBTransactionMode, trabajo: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrirBase();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(almacen, modo);
    const pedido = trabajo(t.objectStore(almacen));
    t.oncomplete = () => resolve(pedido.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

// ---------- Estado compartido ----------
const canal = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("armonia-panel");
let resumen: ResumenRegistro[] = [];
let subiendo = false;
let subidos = 0;
type Foto = { registros: ResumenRegistro[]; subiendo: boolean; subidos: number; enLinea: boolean };
const enLineaAhora = () => typeof navigator === "undefined" || navigator.onLine;
let foto: Foto = { registros: resumen, subiendo, subidos, enLinea: enLineaAhora() };
const oyentes = new Set<() => void>();
function emitir() {
  foto = { registros: resumen, subiendo, subidos, enLinea: enLineaAhora() };
  oyentes.forEach((f) => f());
}
async function recargar() {
  try {
    const usuario = usuarioActual();
    const todos = await tx<Registro[]>("registros", "readonly", (s) => s.getAll() as IDBRequest<Registro[]>);
    resumen = todos.filter((r) => r.usuario === usuario).map(({ borrador, ...r }) => r).sort((a, b) => b.fecha - a.fecha);
  } catch { resumen = []; }
  emitir();
}
async function cambio() { await recargar(); canal?.postMessage("cambio"); }

const leer = (clave: string) => tx<Registro | undefined>("registros", "readonly", (s) => s.get(clave) as IDBRequest<Registro | undefined>);
async function escribir(r: Registro) { await tx("registros", "readwrite", (s) => s.put(r)); await cambio(); }
export async function descartar(clave: string) { await tx("registros", "readwrite", (s) => s.delete(clave)); await cambio(); }
export const obtenerRegistro = leer;

export function usePendientes(): Foto {
  return useSyncExternalStore((f) => { oyentes.add(f); return () => { oyentes.delete(f); }; }, () => foto);
}

// ---------- Subida de pendientes ----------
async function subirUno(clave: string, forzar: boolean): Promise<"seguir" | "parar"> {
  const r = await leer(clave);
  if (!r || (r.estado !== "pendiente" && !forzar)) return "seguir";
  const marcar = async (estado: Registro["estado"], error: string) => {
    const actual = await leer(clave);
    if (actual && actual.fecha === r.fecha) await escribir({ ...actual, estado, error });
  };
  try {
    if (r.idRemoto && !forzar) {
      const version = await versionServidor(r.modulo, r.idRemoto);
      if (version === null) { await marcar("revisar", "Este contenido ya no existe en el servidor."); return "seguir"; }
      if (r.base && version !== r.base) { await marcar("revisar", "El contenido cambió en el servidor después de que empezaste a editarlo. Si lo subes, reemplazará esos cambios."); return "seguir"; }
    }
    await guardarBorrador(r.modulo, r.borrador, r.envio);
    const actual = await leer(clave);
    if (actual && actual.fecha === r.fecha) await descartar(clave);
    subidos++;
    emitir();
    return "seguir";
  } catch (e) {
    const mensaje = e instanceof Error ? e.message : "No se pudo subir.";
    if (esErrorRed(e)) { await marcar("pendiente", ""); return "parar"; }
    if (esErrorSesion(e)) { await marcar("pendiente", "Vuelve a iniciar sesión para subirlo."); return "parar"; }
    await marcar("revisar", mensaje);
    return "seguir";
  }
}

/** Sube lo pendiente. Con `clave`, solo ese registro y aunque necesite revisión (decisión explícita). */
export async function sincronizar(clave?: string): Promise<void> {
  if (subiendo || !enLineaAhora()) return;
  subiendo = true; emitir();
  const trabajo = async () => {
    await recargar();
    const claves = clave ? [clave] : resumen.filter((r) => r.estado === "pendiente").map((r) => r.clave).reverse();
    for (const c of claves) if (await subirUno(c, Boolean(clave)) === "parar") break;
  };
  try {
    // Con varias pestañas abiertas, solo una sube a la vez.
    if (navigator.locks) await navigator.locks.request("armonia-subida", trabajo);
    else await trabajo();
  } catch { /* Se reintenta en el siguiente ciclo. */ }
  finally { subiendo = false; await recargar(); }
}

/** Se monta una vez en el panel: escucha la conexión y sube lo pendiente. */
export function useSincronizacion() {
  useEffect(() => {
    const alConectar = () => { emitir(); void sincronizar(); };
    const alCambiar = () => { void recargar(); };
    window.addEventListener("online", alConectar);
    window.addEventListener("offline", emitir);
    canal?.addEventListener("message", alCambiar);
    // «online» no avisa cuando vuelve el servidor: se reintenta cada 30 segundos si hay algo pendiente.
    const id = window.setInterval(() => { if (resumen.some((r) => r.estado === "pendiente")) void sincronizar(); }, 30000);
    void recargar().then(() => sincronizar());
    void navigator.storage?.persist?.().catch(() => false);
    if (import.meta.env.PROD && "serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    return () => {
      window.removeEventListener("online", alConectar);
      window.removeEventListener("offline", emitir);
      canal?.removeEventListener("message", alCambiar);
      window.clearInterval(id);
    };
  }, []);
}

/** Carga una lista del servidor y guarda copia; sin conexión devuelve la última copia. */
export async function conCopia<T>(nombre: string, pedir: () => Promise<T>): Promise<T> {
  const clave = `${usuarioActual()}:${nombre}`;
  try {
    const datos = await pedir();
    await tx("listas", "readwrite", (s) => s.put(datos, clave)).catch(() => undefined);
    return datos;
  } catch (e) {
    if (!esErrorRed(e)) throw e;
    const copia = await tx<unknown>("listas", "readonly", (s) => s.get(clave)).catch(() => undefined);
    if (copia === undefined) throw e;
    return copia as T;
  }
}

// ---------- Uso en los editores ----------
type Sesion = { clave: string; envio: string; idRemoto: string; base: string; inicial: unknown };
export type EstadoGuardado = { tipo: "" | "guardado" | "error"; hora: number };
const uuid = () => crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0]! & (15 >> (Number(c) / 4)))).toString(16));

export function useProgreso<T extends BorradorBase>(modulo: Modulo, borrador: T | null) {
  const sesion = useRef<Sesion | null>(null);
  const ultimo = useRef<T | null>(borrador);
  const guardado = useRef<unknown>(null);
  const cola = useRef<Promise<unknown>>(Promise.resolve());
  const [estado, setEstado] = useState<EstadoGuardado>({ tipo: "", hora: 0 });
  ultimo.current = borrador;

  /** Encola la escritura para que nunca termine una versión vieja encima de una nueva. */
  const escribirAhora = useCallback((marcar: Registro["estado"] = "borrador"): Promise<boolean> => {
    const s = sesion.current, b = ultimo.current;
    if (!s || !b) return Promise.resolve(false);
    if (marcar === "borrador" && (b === s.inicial || b === guardado.current)) return Promise.resolve(true);
    guardado.current = b;
    const registro: Registro = { clave: s.clave, envio: s.envio, usuario: usuarioActual(), modulo, idRemoto: s.idRemoto,
      titulo: tituloDe(b), borrador: b, estado: marcar, fecha: Date.now(), base: s.base, error: "" };
    const tarea = cola.current.then(() => escribir(registro)).then(() => {
      setEstado({ tipo: "guardado", hora: registro.fecha });
      return true;
    }, () => {
      if (guardado.current === b) guardado.current = null;
      setEstado({ tipo: "error", hora: Date.now() });
      return false;
    });
    cola.current = tarea;
    return tarea;
  }, [modulo]);

  useEffect(() => {
    if (!borrador) return;
    const id = window.setTimeout(() => { void escribirAhora(); }, 700);
    return () => window.clearTimeout(id);
  }, [borrador, escribirAhora]);

  useEffect(() => {
    const salir = () => { void escribirAhora(); };
    const ocultar = () => { if (document.hidden) salir(); };
    window.addEventListener("pagehide", salir);
    document.addEventListener("visibilitychange", ocultar);
    return () => {
      salir(); // Cambiar de sección del panel tampoco pierde lo escrito.
      window.removeEventListener("pagehide", salir);
      document.removeEventListener("visibilitychange", ocultar);
    };
  }, [escribirAhora]);

  return {
    estado,
    /** Empieza a seguir un borrador recién abierto. */
    iniciar(inicial: T, idRemoto: string, base: string) {
      const envio = uuid();
      sesion.current = { clave: idRemoto ? `${modulo}:${idRemoto}` : `${modulo}:nuevo:${envio}`, envio, idRemoto, base, inicial };
      guardado.current = null;
      setEstado({ tipo: "", hora: 0 });
    },
    /** Continúa un registro guardado en este equipo; mientras se edita deja de estar en la cola de subida. */
    async continuar(clave: string, adaptar: (b: T) => T): Promise<T | null> {
      const r = await leer(clave);
      if (!r) return null;
      const b = adaptar(r.borrador as T);
      sesion.current = { clave, envio: r.envio, idRemoto: r.idRemoto, base: r.base, inicial: b };
      guardado.current = null;
      await escribir({ ...r, estado: "borrador", error: "" });
      setEstado({ tipo: "guardado", hora: r.fecha });
      return b;
    },
    /** Deja el borrador en la cola para subirlo cuando haya conexión. */
    async encolar(): Promise<boolean> {
      const ok = await escribirAhora("pendiente");
      if (ok) sesion.current = null;
      return ok;
    },
    /** Se guardó en el servidor: la copia de este equipo ya no hace falta. */
    async terminar() {
      const s = sesion.current;
      sesion.current = null;
      await cola.current;
      if (s) await descartar(s.clave).catch(() => undefined);
    },
    /** Cierra el editor conservando lo escrito como borrador. */
    async cerrar() {
      await escribirAhora();
      sesion.current = null;
    },
    envio: () => sesion.current?.envio ?? uuid(),
  };
}

/** Título para reconocer el registro; en «Redes sociales» es la red elegida. */
function tituloDe(b: BorradorBase): string {
  const { id_categoria_noticia, red_social } = b as Partial<BorradorNoticia>;
  if (id_categoria_noticia === CATEGORIA_REDES) return esRedNoticia(red_social) ? REDES_NOTICIAS[red_social].nombre : "Red social";
  return b.titulo_es.trim();
}
