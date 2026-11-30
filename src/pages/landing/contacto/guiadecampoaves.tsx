import { useEffect, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Bird, Clock, ExternalLink, Globe2, GraduationCap, Info, Languages, Mail, Map as Mapa, MapPin, Phone, ShieldCheck, Sprout, Store, Telescope } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { Bi } from "@/content/reservasVisita";
import { CarruselMovil } from "@/components/CarruselMovil";
import { CIUDADES, GUIA_TEXTO, PRECIOS_GUIA, type PuntoVenta } from "@/content/guiaAves";

const CORREO = "armonia@armonia-bo.org";
const enlace = "font-semibold text-primary hover:underline";
const boton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

// Paleta tomada de las aves de la portada: azul, amarillo, rojo y verde de las parabas.
const PRECIO_ESTILO = ["bg-[#f5b335] text-[#3d2600]", "bg-[#247a47] text-white", "bg-[#b5322a] text-white"];
const TARJETAS = [
  { icono: Bird, titulo: { es: "Más que una guía", en: "More than a guide" }, fondo: "bg-[#12659f]" },
  { icono: Telescope, titulo: { es: "Destino de aviturismo", en: "A birdwatching destination" }, fondo: "bg-[#b5322a]" },
  { icono: Mapa, titulo: { es: "Guías locales", en: "Local guides" }, fondo: "bg-[#247a47]" },
  { icono: Globe2, titulo: { es: "Conocimiento para todos", en: "Knowledge for everyone" }, fondo: "bg-[#8a5a00]" },
];
const COLOR_CIUDAD = ["#12659f", "#b5322a", "#247a47", "#8a5a00", "#6a3d9a"];
const totalPuntos = CIUDADES.reduce((n, c) => n + c.puntos.length, 0);

/** En celular muestra las primeras líneas con «Leer más»; desde sm se ve completo. */
function TextoCorto({ texto, es, className, claro = false }: { texto: string; es: boolean; className: string; claro?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  return <div>
    <p className={`${className} ${abierto ? "" : "max-sm:line-clamp-6"}`}>{texto}</p>
    <button type="button" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)} className={`mt-2 min-h-11 text-sm font-bold underline sm:hidden ${claro ? "text-white" : "text-primary"}`}>{abierto ? (es ? "Ver menos" : "Show less") : (es ? "Leer más" : "Read more")}</button>
  </div>;
}

export default function GuiaDeCampoAves() {
  const { lang } = useI18n();
  const es = lang === "es";
  const t = (x: Bi) => (es ? x.es : x.en);
  const [ciudad, setCiudad] = useState(0);
  const actual = CIUDADES[ciudad];
  const color = COLOR_CIUDAD[ciudad] ?? "#12659f";
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);

  const irACompra = () => document.getElementById("donde-comprar")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  function teclaPestana(e: KeyboardEvent<HTMLButtonElement>) {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const n = (ciudad + paso + CIUDADES.length) % CIUDADES.length;
    setCiudad(n);
    document.getElementById(`tab-ciudad-${n}`)?.focus();
  }

  const punto = (p: PuntoVenta) => <article key={p.nombre.es} className="flex h-full flex-col gap-2 rounded-2xl border border-border border-t-4 bg-background p-5 text-sm leading-relaxed text-muted-foreground shadow-card" style={{ borderTopColor: color }}>
    <h3 className="text-base font-bold text-brand-deep">{t(p.nombre)}</h3>
    <p className="flex items-start gap-2"><MapPin className="mt-1 size-4 shrink-0" style={{ color }} aria-hidden="true" /><span>{t(p.direccion)}</span></p>
    {p.horario && <p className="flex items-start gap-2"><Clock className="mt-1 size-4 shrink-0" style={{ color }} aria-hidden="true" /><span>{t(p.horario)}</span></p>}
    <p className="flex items-start gap-2"><Phone className="mt-1 size-4 shrink-0" style={{ color }} aria-hidden="true" /><span className="flex flex-wrap gap-x-3">{p.telefonos.map((n) => <a key={n.tel} href={`tel:${n.tel}`} className={enlace}>{n.texto}</a>)}</span></p>
    {p.nota && <p className="flex items-start gap-2"><Info className="mt-1 size-4 shrink-0" style={{ color }} aria-hidden="true" /><span>{t(p.nota)}</span></p>}
    {(p.web || p.mapa) && <p className="mt-auto flex flex-wrap gap-x-4 pt-1">
      {p.web && <a href={p.web} target="_blank" rel="noopener noreferrer" className={`${enlace} inline-flex min-h-9 items-center gap-1`}>{p.web.includes("facebook") ? "Facebook" : (es ? "Sitio web" : "Website")}<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
      {p.mapa && <a href={p.mapa} target="_blank" rel="noopener noreferrer" className={`${enlace} inline-flex min-h-9 items-center gap-1`}>{es ? "Ver mapa" : "View map"}<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
    </p>}
  </article>;

  const cifras = [
    { icono: Bird, valor: es ? "+1.400" : "1,400+", texto: es ? "especies de aves" : "bird species" },
    { icono: Sprout, valor: es ? "+10" : "10+", texto: es ? "años de trabajo" : "years of work" },
    { icono: Languages, valor: "2", texto: es ? "idiomas: español e inglés" : "languages: Spanish and English" },
    { icono: Store, valor: String(totalPuntos), texto: es ? "puntos de venta en Bolivia" : "points of sale in Bolivia" },
  ];
  const contactos = [
    { href: "tel:+59172149863", texto: "+591 72149863", icono: Phone },
    { href: "tel:+59133568808", texto: "+591 3 3568808", icono: Phone },
    { href: `mailto:${CORREO}`, texto: CORREO, icono: Mail },
  ];

  return <main className="min-h-[70vh] overflow-x-clip bg-background">
    {/* Portada: el libro es el protagonista */}
    <header className="relative isolate overflow-hidden bg-[#0b3553] text-white">
      <img src="/images/cronica-30/Barba-azul-4.webp" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#072a44] via-[#0b4a74]/90 to-[#12659f]/55" />
      <div className="container-site py-8 sm:py-12">
        <Link to="/contacto" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/90 hover:text-white"><ArrowLeft className="size-4" aria-hidden="true" />{es ? "Volver a contacto" : "Back to contact"}</Link>
        <div className="mt-4 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#f5b335] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#3d2600]"><Bird className="size-4 shrink-0" aria-hidden="true" />{es ? "Un tesoro natural a tu alcance" : "A natural treasure at your fingertips"}</p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-white sm:text-6xl">{es ? "Guía de campo Aves de Bolivia" : "Birds of Bolivia field guide"}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 sm:text-xl">{es ? "La primera y más completa guía de aves del país, disponible en español e inglés." : "The first and most comprehensive bird guide to the country, available in Spanish and English."}</p>
            <dl className="mt-7 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
              {PRECIOS_GUIA.map((p, i) => <div key={p.precio} className={`rounded-2xl px-2.5 py-3 shadow-lg max-sm:text-center sm:px-5 sm:py-4 ${PRECIO_ESTILO[i] ?? ""}`}>
                <dt className="font-semibold max-sm:text-[11px] sm:text-sm">{t(p.nombre)}</dt>
                <dd className="whitespace-nowrap font-display font-bold max-sm:text-lg sm:text-3xl">{p.precio}</dd>
              </div>)}
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={irACompra} className={`${boton} bg-white text-[#0b4a74] hover:bg-[#f5b335] hover:text-[#3d2600] focus-visible:ring-white`}><MapPin className="size-4" aria-hidden="true" />{es ? "Dónde comprar" : "Where to buy"}</button>
              <a href={es ? "https://birdsofbolivia.org/acerca-del-libro/" : "https://birdsofbolivia.org/"} target="_blank" rel="noopener noreferrer" className={`${boton} border border-white/50 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white`}>{es ? "Saber más sobre la guía" : "Learn more about the guide"}<ArrowUpRight className="size-4" aria-hidden="true" /></a>
            </div>
          </div>
          <div className="relative mx-auto w-44 max-lg:order-first max-lg:mt-4 sm:w-64 lg:w-80">
            <div className="absolute -inset-6 rounded-full bg-[#f5b335]/60 blur-3xl" aria-hidden="true" />
            <img src="/images/guia-aves/aves-de-bolivia.png" alt={es ? "Portada de Aves de Bolivia, Guía de Campo" : "Cover of Aves de Bolivia, the Birds of Bolivia field guide"} className="relative aspect-[520/768] w-full rotate-3 rounded-lg object-cover shadow-2xl transition-transform duration-500 hover:rotate-0 hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none" />
          </div>
        </div>
      </div>
    </header>

    {/* Cifras */}
    <section aria-label={es ? "La guía en cifras" : "The guide in numbers"} className="bg-[#f5b335] text-[#3d2600]">
      <dl className="container-site grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4">
        {cifras.map((c) => <div key={c.texto} className="flex items-center gap-3">
          <c.icono className="size-8 shrink-0 sm:size-10" aria-hidden="true" />
          <div className="flex min-w-0 flex-col"><dt className="order-2 text-sm leading-snug">{c.texto}</dt><dd className="font-display text-2xl font-bold sm:text-3xl">{c.valor}</dd></div>
        </div>)}
      </dl>
    </section>

    {/* Presentación */}
    <section className="container-site py-12 sm:py-16">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="font-display text-3xl leading-tight text-brand-deep sm:text-4xl">{es ? "Descubre la Guía de Aves de Bolivia" : "Discover the Bolivia Bird Guide"}</h2>
        {GUIA_TEXTO[0] && <TextoCorto texto={t(GUIA_TEXTO[0])} es={es} className="mt-5 leading-relaxed text-muted-foreground sm:text-lg" />}
      </div>
      <div className="mt-9"><CarruselMovil nombre={es ? "Sobre la guía" : "About the guide"} gridEscritorio="items-start sm:grid-cols-2 sm:items-stretch sm:gap-5">
        {GUIA_TEXTO.slice(1).map((p, i) => {
          const c = TARJETAS[i];
          if (!c) return null;
          return <article key={p.es} className={`h-full rounded-3xl p-6 text-white shadow-card sm:p-8 ${c.fondo}`}>
            <span className="grid size-12 place-items-center rounded-2xl bg-white/20"><c.icono className="size-6" aria-hidden="true" /></span>
            <h3 className="mt-4 font-display text-2xl text-white">{t(c.titulo)}</h3>
            <TextoCorto claro texto={t(p)} es={es} className="mt-3 leading-relaxed text-white" />
          </article>;
        })}
      </CarruselMovil></div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-3xl border border-border bg-white px-6 py-4">
        <a href={es ? "https://birdsofbolivia.org/es/" : "https://birdsofbolivia.org/"} target="_blank" rel="noopener noreferrer" className="inline-flex flex-wrap items-center justify-center gap-3 font-semibold text-primary hover:underline"><img src="/images/guia-aves/birds-of-bolivia-logo.png" alt="" loading="lazy" className="h-20 w-auto" />birdsofbolivia.org<ArrowUpRight className="size-4" aria-hidden="true" /></a>
        <a href="https://birdsoftheworld.org/bow/home" target="_blank" rel="noopener noreferrer" className={`${enlace} inline-flex min-h-11 items-center gap-1`}>Birds of the World<ArrowUpRight className="size-4" aria-hidden="true" /></a>
      </div>
    </section>

    {/* Dónde comprar, por ciudad */}
    <section id="donde-comprar" className="scroll-mt-20 bg-secondary py-12 sm:py-16">
      <div className="container-site">
        <h2 className="text-center font-display text-3xl text-brand-deep sm:text-4xl">{es ? "Dónde comprar" : "Where to buy"}</h2>
        <p className="mt-3 text-center text-muted-foreground">{es ? "Elige tu ciudad" : "Choose your city"}</p>
        <div role="tablist" aria-label={es ? "Ciudades" : "Cities"} className="mt-6 flex flex-wrap justify-center gap-2.5">
          {CIUDADES.map((c, i) => <button key={c.ciudad} id={`tab-ciudad-${i}`} type="button" role="tab" aria-selected={ciudad === i} aria-controls="panel-ciudad" tabIndex={ciudad === i ? 0 : -1} onClick={() => setCiudad(i)} onKeyDown={teclaPestana}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-5 py-2 font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={ciudad === i ? { background: COLOR_CIUDAD[i], borderColor: COLOR_CIUDAD[i], color: "#fff" } : { background: "#fff", borderColor: COLOR_CIUDAD[i], color: COLOR_CIUDAD[i] }}>
            {c.ciudad}<span className="rounded-full px-2 text-xs" style={{ background: ciudad === i ? "rgba(255,255,255,.25)" : `${COLOR_CIUDAD[i]}1f` }}>{c.puntos.length}</span>
          </button>)}
        </div>
        {actual && <div id="panel-ciudad" role="tabpanel" aria-labelledby={`tab-ciudad-${ciudad}`} className={`mx-auto mt-7 ${actual.puntos.length === 1 ? "max-w-md" : actual.puntos.length === 2 ? "max-w-3xl" : ""}`}><CarruselMovil key={actual.ciudad} nombre={actual.ciudad} gridEscritorio={actual.puntos.length === 1 ? "grid-cols-1" : actual.puntos.length === 2 ? "sm:grid-cols-2 sm:gap-5" : "sm:grid-cols-2 sm:gap-5 xl:grid-cols-4"}>{actual.puntos.map(punto)}</CarruselMovil></div>}
        <div className="mx-auto mt-8 flex max-w-3xl items-start gap-4 rounded-3xl bg-[#247a47] p-6 text-white">
          <GraduationCap className="size-9 shrink-0" aria-hidden="true" />
          <p className="min-w-0 break-words leading-relaxed text-white">{es ? <><strong>¿Eres estudiante?</strong> Envía un correo a <a className="font-bold underline" href={`mailto:${CORREO}`}>{CORREO}</a> adjuntando fotos del carnet de identidad y del carnet de estudiante. Una vez tengas la autorización podrás realizar la compra a Bs 210.</> : <><strong>Are you a student?</strong> Email <a className="font-bold underline" href={`mailto:${CORREO}`}>{CORREO}</a> with photos of your national ID and student ID. Once approved, you may purchase the guide for Bs 210.</>}</p>
        </div>
      </div>
    </section>

    <section className="container-site py-12 sm:py-16">
      <CarruselMovil quiebre="lg" lleno nombre={es ? "Pedidos" : "Orders"} gridEscritorio="items-start lg:grid-cols-2 lg:items-stretch lg:gap-5">
        <article className="h-full rounded-3xl bg-[#12659f] p-6 text-white sm:p-8">
          <h2 className="font-display text-2xl text-white sm:text-3xl">{es ? "Pedidos desde otros departamentos" : "Orders from other departments"}</h2>
          <p className="mt-3 leading-relaxed text-white">{es ? "Para pedir Aves de Bolivia desde otros departamentos puedes contactarte directamente con la Asociación Armonía." : "To order Birds of Bolivia from other departments, please contact Asociación Armonía directly."}</p>
          <p className="mt-4 flex flex-wrap gap-2.5">
            {contactos.map((c) => <a key={c.href} href={c.href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0b4a74] hover:bg-[#f5b335] hover:text-[#3d2600]"><c.icono className="size-4" aria-hidden="true" />{c.texto}</a>)}
          </p>
          <p className="mt-5 flex items-start gap-3 rounded-2xl bg-white/15 p-4 text-sm leading-relaxed text-white"><ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" /><span>{es ? "En caso de preferir un depósito a cuenta de banco, solo se facilitará un número de cuenta a nombre de Asociación Civil Armonía. Ten cuidado de contactar únicamente a los puntos de distribución autorizados que presentamos en esta página oficial." : "If you prefer to make a bank transfer, only a bank account registered under the name Asociación Civil Armonía will be provided. Please make sure to contact only the authorized distribution points listed on this official page."}</span></p>
        </article>
        <article className="flex h-full flex-col rounded-3xl bg-[#b5322a] p-6 text-white sm:p-8">
          <h2 className="font-display text-2xl text-white sm:text-3xl">{es ? "Edición en inglés" : "English edition"}</h2>
          <TextoCorto claro es={es} className="mt-3 leading-relaxed text-white" texto={es ? "La versión en inglés está a la venta desde los Estados Unidos. Asociación Armonía se ha asociado con Future Generations University Press de Franklin, West Virginia, para producir una Primera Versión Revisada. Impresa en los Estados Unidos, Future Generations University la distribuye directamente a través de su sitio web." : "The English edition is available for purchase in the United States. Asociación Armonía has partnered with Future Generations University Press in Franklin, West Virginia, to produce a First Revised Edition. Printed in the United States, it is distributed directly by Future Generations University through its website."} />
          <a href="https://www.future.edu/birds-of-bolivia/" target="_blank" rel="noopener noreferrer" className={`${boton} mt-5 self-start bg-white text-[#8a1f18] hover:bg-[#f5b335] hover:text-[#3d2600] focus-visible:ring-white`}>{es ? "Pedir la edición en inglés" : "Order the English edition"}<ArrowUpRight className="size-4" aria-hidden="true" /></a>
        </article>
      </CarruselMovil>
      <div className="mt-5 flex items-start gap-4 rounded-3xl bg-[#f5b335] p-6 text-[#3d2600] sm:p-8">
        <Sprout className="size-9 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed text-[#3d2600]">{es ? "Armonía tiene años de experiencia en enlazar programas de conservación con proyectos de desarrollo social. Siguiendo nuestra visión, los beneficios de la venta de este libro serán reinvertidos en el desarrollo sostenible de Bolivia, la formación de guías de aves locales y el fomento del ecoturismo comunitario." : "Armonía has years of experience linking conservation programs with social development projects. In line with our vision, proceeds from the sale of this book will be reinvested in sustainable development in Bolivia, the training of local bird guides, and the promotion of community-based ecotourism."}</p>
      </div>
    </section>
  </main>;
}
