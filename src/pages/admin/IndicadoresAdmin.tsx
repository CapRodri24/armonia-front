// Indicadores del inicio: cuatro cifras acumuladas con corte a diciembre de cada gestión.
// La web muestra la gestión más reciente; un campo vacío se ve como «Próximamente».
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Pencil, Save, Trash2 } from "lucide-react";
import { eliminarIndicadores, guardarIndicadores, listarIndicadores, type IndicadoresEntrada, type IndicadoresGestion } from "@/api/indicadoresApi";
import { AdminHeading, Confirm, Empty, Field, Notice, field, panel, primary, secondary } from "./ui";

const CAMPOS = [
  { key: "especies_aves", label: "Especies de aves protegidas", ayuda: "Número de especies." },
  { key: "plantines", label: "Plantines plantados en todos los paisajes", ayuda: "Total acumulado." },
  { key: "hectareas", label: "Hectáreas protegidas", ayuda: "En hectáreas; se admiten decimales." },
  { key: "comunidades", label: "Comunidades involucradas", ayuda: "Número de comunidades." },
] as const;

const vacio = (gestion: number): IndicadoresEntrada => ({ gestion, especies_aves: "", plantines: "", hectareas: "", comunidades: "" });
const mensaje = (e: unknown) => (e instanceof Error ? e.message : "Ocurrió un error inesperado.");
const numero = new Intl.NumberFormat("es-BO", { maximumFractionDigits: 2 });

export default function IndicadoresAdmin() {
  const [filas, setFilas] = useState<IndicadoresGestion[]>([]);
  const [form, setForm] = useState<IndicadoresEntrada>(vacio(new Date().getFullYear()));
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [borrar, setBorrar] = useState<number | null>(null);

  async function cargar() {
    setCargando(true);
    try { setFilas(await listarIndicadores()); setError(""); }
    catch (e) { setError(mensaje(e)); }
    finally { setCargando(false); }
  }
  useEffect(() => { void cargar(); }, []);

  function editar(f: IndicadoresGestion) {
    setForm({ gestion: f.gestion, especies_aves: f.especies_aves ?? "", plantines: f.plantines ?? "", hectareas: f.hectareas ?? "", comunidades: f.comunidades ?? "" });
    setOk(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setGuardando(true); setError(""); setOk("");
    try {
      await guardarIndicadores(form);
      setOk(`Indicadores de la gestión ${form.gestion} guardados.`);
      await cargar();
    } catch (err) { setError(mensaje(err)); }
    finally { setGuardando(false); }
  }

  async function confirmarBorrado() {
    if (borrar === null) return;
    const g = borrar; setBorrar(null);
    try { await eliminarIndicadores(g); setOk(`Gestión ${g} eliminada.`); await cargar(); }
    catch (e) { setError(mensaje(e)); }
  }

  return (
    <div className="space-y-6">
      <AdminHeading title="Indicadores" description="Cifras acumuladas que se muestran en el inicio, con corte a diciembre de cada gestión. La web usa la gestión más reciente; deja un campo vacío para mostrar «Próximamente»." count={filas.length} />
      <form onSubmit={enviar} className={`${panel} space-y-5`}>
        <h2 className="font-display text-2xl text-brand-deep">Cargar o actualizar una gestión</h2>
        <div className="max-w-[200px]">
          <Field label="Gestión (año)">
            <input className={field} type="number" min={1996} max={2100} required value={form.gestion}
              onChange={(e) => setForm({ ...form, gestion: Number(e.target.value) })} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {CAMPOS.map((c) => (
            <Field key={c.key} label={c.label}>
              <input className={field} inputMode="decimal" placeholder="Vacío = «Próximamente»" value={form[c.key]}
                onChange={(e) => setForm({ ...form, [c.key]: e.target.value })} />
              <span className="block text-xs text-muted-foreground">{c.ayuda}</span>
            </Field>
          ))}
        </div>
        <Notice error={error} success={ok} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={primary} disabled={guardando}>{guardando ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Guardar gestión</button>
          <button type="button" className={secondary} onClick={() => setForm(vacio(new Date().getFullYear()))}>Limpiar</button>
        </div>
      </form>
      <section className={panel}>
        <h2 className="mb-4 font-display text-2xl text-brand-deep">Gestiones cargadas</h2>
        {cargando ? <p className="text-sm text-muted-foreground">Cargando…</p> : !filas.length ? <Empty text="Todavía no hay indicadores. Mientras tanto, el inicio muestra «Próximamente»." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-3">Gestión</th>{CAMPOS.map((c) => <th key={c.key} className="py-2 pr-3">{c.label}</th>)}<th className="py-2" />
              </tr></thead>
              <tbody>
                {filas.map((f, i) => (
                  <tr key={f.gestion} className="border-b border-border last:border-0">
                    <td className="py-2.5 pr-3 font-semibold">{f.gestion}{i === 0 && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">En la web</span>}</td>
                    {CAMPOS.map((c) => <td key={c.key} className="py-2.5 pr-3 tabular-nums">{f[c.key] != null ? numero.format(Number(f[c.key])) : <span className="text-muted-foreground">Próximamente</span>}</td>)}
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button type="button" className={secondary} onClick={() => editar(f)} aria-label={`Editar ${f.gestion}`}><Pencil className="size-4" /></button>{" "}
                      <button type="button" className={`${secondary} text-red-700`} onClick={() => setBorrar(f.gestion)} aria-label={`Eliminar ${f.gestion}`}><Trash2 className="size-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {borrar !== null && <Confirm danger text={`¿Eliminar los indicadores de la gestión ${borrar}?`} onClose={() => setBorrar(null)} onConfirm={() => void confirmarBorrado()} />}
    </div>
  );
}
