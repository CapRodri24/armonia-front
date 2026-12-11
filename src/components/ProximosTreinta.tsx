// «Los próximos 30 años comienzan hoy» (Informe de 30 años, pág. 33). `corta` = versión para el inicio.
import { Link } from "react-router-dom";
import { Bird, Trees, Users } from "lucide-react";

// En el mismo orden que las columnas del banner.
const FRANJAS = [
  { id: 2, es: "Pastizales del Beni", en: "Beni Grasslands" },
  { id: 3, es: "Yungas", en: "Yungas" },
  { id: 4, es: "Andes Altos", en: "High Andes" },
  { id: 5, es: "Bosques Secos Interandinos", en: "Inter-Andean Dry Forests" },
  { id: 6, es: "Amazonía", en: "Amazonía" },
];

export function ProximosTreinta({ es, corta = false }: { es: boolean; corta?: boolean }) {
  const lineas = [
    { icon: Bird, color: "#1f6fbf", t: es ? "Especies" : "Species", s: es ? "Evitar extinciones" : "Prevent extinctions" },
    { icon: Trees, color: "#2c7a3c", t: es ? "Espacios" : "Spaces", s: es ? "Proteger paisajes vivos" : "Protect living landscapes" },
    { icon: Users, color: "#e0701e", t: es ? "Sociedad" : "Society", s: es ? "Multiplicar el impacto" : "Multiply the impact" },
  ];
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="container-site">
        <h2 className="font-display text-3xl leading-tight text-brand-deep sm:text-4xl">{es ? "Los próximos 30 años comienzan hoy" : "The next 30 years start today"}</h2>
        <div className="mt-4 max-w-4xl space-y-3 font-semibold leading-relaxed text-brand-deep">
          <p>{es ? "Treinta años de conservación nos han demostrado que proteger las aves de Bolivia requiere conservar los paisajes que las albergan y trabajar junto a las personas que los habitan." : "Thirty years of conservation have shown us that protecting Bolivia's birds means conserving the landscapes that shelter them and working alongside the people who live there."}</p>
          {!corta && <p>{es ? "El futuro de Armonía está en ampliar el alcance de las soluciones que hemos construido, fortalecer las alianzas que las hacen posibles y garantizar que sus resultados perduren en el tiempo." : "Armonía's future lies in scaling up the solutions we have built, strengthening the partnerships that make them possible and ensuring their results last over time."}</p>}
        </div>
        {/* Banner «5 paisajes, 1 línea compartida»; cada columna enlaza a su paisaje. */}
        <div className="relative mt-8 overflow-hidden rounded-xl">
          <img
            src={`/images/informe-30/cinco-paisajes-${es ? "es" : "en"}.webp`}
            alt={es ? "5 paisajes, 1 línea compartida: Pastizales del Beni, Yungas, Andes Altos, Bosques Secos Interandinos y Amazonía." : "5 landscapes, 1 shared vision: Beni Grasslands, Yungas, High Andes, Inter-Andean Dry Forests and Amazonía."}
            width={2000}
            height={740}
            loading="lazy"
            className="block h-auto w-full"
          />
          <ul className="absolute inset-x-0 bottom-0 grid h-[55%] grid-cols-5">
            {FRANJAS.map((f) => (
              <li key={f.id}>
                <Link to={`/paisajes?paisaje=${f.id}`} aria-label={es ? f.es : f.en} title={es ? f.es : f.en} className="block h-full w-full transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white" />
              </li>
            ))}
          </ul>
        </div>
        {!corta && (
          <ol className="mt-6 grid grid-cols-3 border-t-4 border-primary pt-3 text-center text-sm text-brand-deep">
            <li><b className="block font-display text-lg">1996</b>{es ? "Nuestro origen" : "Our origin"}</li>
            <li><b className="block font-display text-lg">2026</b>{es ? "Nuestro legado" : "Our legacy"}</li>
            <li><b className="block font-display text-lg">{es ? "Futuro" : "Future"}</b>{es ? "Nuestro compromiso" : "Our commitment"}</li>
          </ol>
        )}
        {/* En el inicio las líneas estratégicas ya están en «Nuestras líneas de acción». */}
        {!corta && <>
        <p className="mt-8 font-display text-xl text-primary">{es ? "Nuestra mirada al futuro se sostiene en tres líneas estratégicas." : "Our vision for the future rests on three strategic lines."}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {lineas.map(({ icon: Icon, color, t, s }) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: color }}><Icon className="size-6" aria-hidden="true" /></span>
              <span><b className="block uppercase" style={{ color }}>{t}</b><span className="text-sm text-brand-deep">{s}</span></span>
            </div>
          ))}
        </div>
        </>}
        <p className="mt-10 text-center font-display text-2xl font-bold text-primary sm:text-3xl">{es ? "Construyamos juntos los próximos 30 años de conservación." : "Let's build the next 30 years of conservation together."}</p>
      </div>
    </section>
  );
}
