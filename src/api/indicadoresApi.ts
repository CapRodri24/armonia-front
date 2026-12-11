// Indicadores acumulados por gestión (corte a diciembre): lectura pública y administración.
const API_URL = String(import.meta.env["VITE_API_URL"] || "http://localhost:5000/api").replace(/\/+$/, "");

/** Los valores llegan como texto (BIGINT/NUMERIC); null = todavía sin dato («Próximamente»). */
export type IndicadoresGestion = {
  gestion: number;
  especies_aves: string | null;
  plantines: string | null;
  hectareas: string | null;
  comunidades: string | null;
  updated_at?: string;
};

export type IndicadoresEntrada = {
  gestion: number;
  especies_aves: string;
  plantines: string;
  hectareas: string;
  comunidades: string;
};

type Respuesta<T> = { success: boolean; message?: string; data?: T };

async function solicitud<T>(ruta: string, opciones: { metodo?: string; body?: unknown; admin?: boolean; signal?: AbortSignal } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opciones.admin) {
    const token = localStorage.getItem("auth_token");
    if (!token) throw new Error("No existe una sesión activa. Inicia sesión nuevamente.");
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (opciones.body !== undefined) headers["Content-Type"] = "application/json";
  let response: Response;
  try {
    response = await fetch(`${API_URL}${ruta}`, {
      method: opciones.metodo || "GET",
      headers,
      ...(opciones.body !== undefined ? { body: JSON.stringify(opciones.body) } : {}),
      ...(opciones.signal ? { signal: opciones.signal } : {}),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new Error("No se pudo conectar con el servidor.");
  }
  const json = (await response.json().catch(() => ({}))) as Respuesta<T>;
  if (!response.ok || !json.success) throw new Error(json.message || "Ocurrió un error en el servidor.");
  return json.data as T;
}

export const obtenerIndicadores = (signal?: AbortSignal) =>
  solicitud<IndicadoresGestion | null>("/indicadores", signal ? { signal } : {});

export const listarIndicadores = () => solicitud<IndicadoresGestion[]>("/admin/indicadores", { admin: true });
export const guardarIndicadores = (datos: IndicadoresEntrada) =>
  solicitud<{ gestion: number }>("/admin/indicadores", { admin: true, metodo: "PUT", body: datos });
export const eliminarIndicadores = (gestion: number) =>
  solicitud<void>(`/admin/indicadores/${gestion}`, { admin: true, metodo: "DELETE" });
