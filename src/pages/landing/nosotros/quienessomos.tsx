// «Acerca de nosotros»: identidad, visión, misión, líneas estratégicas e historia.
// Textos tomados del Informe de 30 años (1996–2026). Fotos en public/images/informe-30.
import { ArrowRight, ArrowUpRight, Bird, Compass, Eye, Handshake, Trees, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { LineaTiempo } from "@/components/contenido/BloquesNarrativos";

const FOTOS = {
  portada: "/images/informe-30/ninas-plantines.webp",
  historia: "/images/informe-30/historia-equipo.webp",
};

const partners = [
  { name: "American Bird Conservancy", url: "https://abcbirds.org/", logo: "https://armoniabolivia.org/wp-content/uploads/2015/05/ABC_logo_jpeg_large_color.jpg" },
  { name: "BirdLife International", url: "https://www.birdlife.org/", logo: "https://armoniabolivia.org/wp-content/uploads/2015/02/LOGO-BirdLife-colour-transparent-background-2000px-e1439475461401.png" },
  { name: "Fundación Loro Parque", url: "https://www.loroparque-fundacion.org/", logo: "" },
  { name: "Rainforest Trust", url: "https://www.rainforesttrust.org/", logo: "https://armoniabolivia.org/wp-content/uploads/2015/05/rt-logo_0.jpg" },
  { name: "World Land Trust", url: "https://www.worldlandtrust.org/", logo: "https://armoniabolivia.org/wp-content/uploads/2015/02/WLT_Green-logo-1024x507-1.jpg" },
];

const historia = {
  es: [
    "La noche del 10 de agosto de 1992, en una pista de aterrizaje sobre la meseta de Caparuch —hoy en el corazón del Parque Nacional Noel Kempff Mercado—, el piloto Louis Jammes y el ornitólogo Ted Parker compartieron una preocupación que marcaría el rumbo de la conservación de aves en Bolivia. Un año después, aquella inquietud dio origen a Armonía, que tomó forma con la participación de un pequeño grupo de estudiantes de biología en Santa Cruz de la Sierra.",
    "Los primeros años se sostuvieron en la pura vocación: voluntarios sin oficina ni salarios, y un logotipo en blanco y negro. Aun así, aquel equipo reunió la primera base de datos de registros de aves de Bolivia, elaboró la primera lista de aves del país, formó el primer grupo nacional de observación de aves y obtuvo los primeros fondos de investigación para estudiar a la Paraba Barba Azul, una especie que entonces se creía casi extinta. El 17 de agosto de 1996, Armonía obtuvo su personería jurídica, la fecha que reconoce desde entonces como su fundación oficial.",
    "En 2002, Bennett Hennessey y Sebastián K. Herzog comenzaron a dar cuerpo a la organización: pusieron en pie una unidad de contabilidad y administración y echaron a andar los primeros proyectos y programas de Armonía. En esos años se consolidó el programa de la Paraba Barba Azul y nacieron varias otras iniciativas —en torno a la Paraba Frente Roja, la Pava Copete de Piedra y los bosques de Polylepis—, mientras la presencia de la organización se expandía a varios departamentos del país. Este impulso fue posible gracias a la incorporación de un número significativo de jóvenes que compartían una pasión por proteger la biodiversidad de Bolivia y, en especial, sus aves.",
    "En agosto de 2016, Rodrigo Soria asumió el liderazgo de Armonía en un momento en que resultaba evidente que la organización debía evolucionar y renovar el enfoque de sus programas. Ese mismo año Armonía formuló su primera estrategia a diez años, articulada en seis pilares: protección de especies, gestión de sitios clave, fortalecimiento comunitario, sensibilización pública, ciencia para la conservación y sostenibilidad institucional. Esa hoja de ruta guió el trabajo de la organización durante los últimos diez años; hoy, Armonía vuelve a ese mismo ejercicio para reenfocar la estrategia que la guiará a lo largo de la década siguiente.",
    "El nombre no es casual. Armonía describe la relación que las personas pueden construir con el mundo natural: sostener y mejorar sus vidas en equilibrio con los ecosistemas que las hacen posibles. Treinta años después de su fundación oficial, Armonía trabaja a escala de paisajes completos, junto a quienes comparten su territorio con especies amenazadas y sobre una base científica rigurosa, fiel al equilibrio que le dio su nombre.",
  ],
  en: [
    "On the night of 10 August 1992, on an airstrip atop the Caparuch plateau —today at the heart of Noel Kempff Mercado National Park— pilot Louis Jammes and ornithologist Ted Parker shared a concern that would set the course of bird conservation in Bolivia. A year later, that concern gave rise to Armonía, which took shape with a small group of biology students in Santa Cruz de la Sierra.",
    "The early years ran on pure vocation: volunteers with no office or salaries, and a black-and-white logo. Even so, that team compiled Bolivia's first database of bird records, produced the country's first bird list, formed the first national birdwatching group and secured the first research funds to study the Blue-throated Macaw, a species then believed to be almost extinct. On 17 August 1996 Armonía obtained its legal status, the date it has recognised ever since as its official founding.",
    "In 2002, Bennett Hennessey and Sebastian K. Herzog began to give the organization its shape: they set up an accounting and administration unit and launched Armonía's first projects and programs. During those years the Blue-throated Macaw program was consolidated and several other initiatives were born —around the Red-fronted Macaw, the Horned Curassow and the Polylepis forests— while the organization expanded into several departments of the country. This momentum was possible thanks to a significant number of young people who shared a passion for protecting Bolivia's biodiversity and, above all, its birds.",
    "In August 2016, Rodrigo Soria took over the leadership of Armonía at a time when it was clear that the organization needed to evolve and renew the focus of its programs. That same year Armonía drew up its first ten-year strategy, built on six pillars: species protection, management of key sites, community strengthening, public awareness, science for conservation and institutional sustainability. That roadmap guided the organization's work over the last ten years; today Armonía is returning to the same exercise to refocus the strategy that will guide it through the next decade.",
    "The name is no accident. Armonía describes the relationship people can build with the natural world: sustaining and improving their lives in balance with the ecosystems that make them possible. Thirty years after its official founding, Armonía works at the scale of whole landscapes, alongside those who share their land with threatened species and on a rigorous scientific basis, true to the balance that gave it its name.",
  ],
};

const hitos = {
  es: [
    { anio: "1992", texto: "La inquietud inicial." },
    { anio: "1993", texto: "Primera lista de aves de Bolivia e inicio de expediciones e investigaciones sobre la Paraba Barba Azul." },
    { anio: "1996", texto: "Personería jurídica: el nacimiento oficial." },
    { anio: "2002", texto: "Nuevo liderazgo, nuevos objetivos." },
    { anio: "2026", texto: "Cinco paisajes y treinta años de logros en conservación." },
  ],
  en: [
    { anio: "1992", texto: "The first concern." },
    { anio: "1993", texto: "First list of the birds of Bolivia and the start of expeditions and research on the Blue-throated Macaw." },
    { anio: "1996", texto: "Legal status: the official birth." },
    { anio: "2002", texto: "New leadership, new goals." },
    { anio: "2026", texto: "Five landscapes and thirty years of conservation achievements." },
  ],
};

export default function QuienesSomos() {
  const { lang } = useI18n();
  const es = lang === "es";

  const lineas = [
    {
      letra: "A", icon: Bird, color: "#2381C4",
      titulo: es ? "Especies" : "Species",
      lema: es ? "Priorizamos la conservación de las aves amenazadas y endémicas de Bolivia para evitar su extinción." : "We prioritise the conservation of Bolivia's threatened and endemic birds to prevent their extinction.",
      texto: es ? "Generamos conocimiento, monitoreamos poblaciones y reducimos amenazas mediante acciones de conservación guiadas por las Áreas Clave para la Biodiversidad (KBA), para asegurar el futuro de las especies." : "We generate knowledge, monitor populations and reduce threats through conservation actions guided by Key Biodiversity Areas (KBAs), to secure the future of each species.",
    },
    {
      letra: "B", icon: Trees, color: "#34734e",
      titulo: es ? "Espacios" : "Spaces",
      lema: es ? "Protegemos los espacios clave para la biodiversidad." : "We protect the key places for biodiversity.",
      texto: es ? "Creamos reservas y apoyamos áreas protegidas existentes donde restauramos ecosistemas y reducimos amenazas para conservar biodiversidad clave." : "We create reserves and support existing protected areas, where we restore ecosystems and reduce threats to conserve key biodiversity.",
    },
    {
      letra: "C", icon: Users, color: "#c2701e",
      titulo: es ? "Sociedad" : "Society",
      lema: es ? "Trabajamos junto a las comunidades que conviven con las especies amenazadas." : "We work alongside the communities that live with threatened species.",
      texto: es ? "Impulsamos educación, desarrollo sostenible, gobernanza y mecanismos financieros para que las personas sean protagonistas de una conservación duradera." : "We promote education, sustainable development, governance and financial mechanisms so that people lead a lasting conservation effort.",
    },
  ];

  const cifras = [
    { numero: "1996", texto: es ? "Fundación oficial" : "Official founding" },
    { numero: "5", texto: es ? "Paisajes de trabajo" : "Working landscapes" },
    { numero: "66", texto: es ? "Personas en el equipo (2026)" : "People on the team (2026)" },
    { numero: "~15,000 ha", texto: es ? "Protegidas en reservas propias" : "Protected in our own reserves" },
  ];

  const parrafo = "text-[16px] leading-[1.75] text-muted-foreground lg:text-[17px]";
  const carrusel = "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-5 sm:grid sm:overflow-visible";
  const carruselStyle = { scrollbarWidth: "none" as const, WebkitOverflowScrolling: "touch" as const };

  return (
    <section id="quienes-somos" className="section scroll-mt-24 overflow-hidden">
      <div className="container-site space-y-9 sm:space-y-12">
        <div className="grid items-center gap-7 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
          <div className="space-y-4">
            <span className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.17em] text-primary sm:text-sm">
              <span className="h-0.5 w-8 shrink-0 bg-primary" />
              {es ? "Identidad institucional" : "Institutional identity"}
            </span>
            <h2 className="font-display text-3xl font-black leading-tight text-brand-deep sm:text-4xl">{es ? "Acerca de nosotros" : "About us"}</h2>
            <p className="text-[17px] font-semibold leading-relaxed text-brand-deep lg:text-[19px]">
              {es
                ? "Armonía nació de la inquietud de un pequeño grupo de voluntarios y, treinta años después, trabaja en cinco paisajes de Bolivia junto a las comunidades que comparten su territorio con las aves más amenazadas del país."
                : "Armonía grew out of the concern of a small group of volunteers and, thirty years later, works across five Bolivian landscapes alongside the communities that share their land with the country's most threatened birds."}
            </p>
            <p className={parrafo}>
              {es
                ? "Somos una asociación civil boliviana sin fines de lucro. Nuestro nombre describe la relación que las personas pueden construir con el mundo natural: sostener y mejorar sus vidas en equilibrio con los ecosistemas que las hacen posibles."
                : "We are a Bolivian nonprofit civil association. Our name describes the relationship people can build with the natural world: sustaining and improving their lives in balance with the ecosystems that make them possible."}
            </p>
          </div>
          <figure className="mx-auto w-full max-w-[460px] overflow-hidden rounded-3xl border border-border bg-card shadow-card">
            <img src={FOTOS.portada} alt={es ? "Niñas con plantines nativos en los Andes" : "Girls holding native seedlings in the Andes"}
              width={1400} height={817} className="aspect-[12/7] w-full object-cover" />
            <figcaption className="px-5 py-3 text-sm text-muted-foreground">{es ? "Restauración de bosques nativos en los Andes altos" : "Native forest restoration in the high Andes"}</figcaption>
          </figure>
        </div>

        <div className="grid grid-cols-2 overflow-hidden rounded-3xl bg-brand-deep text-white lg:grid-cols-4">
          {cifras.map((c, i) => (
            <div key={c.numero} className={`p-4 text-center sm:p-6 ${i % 2 === 1 ? "border-l border-white/25" : ""} ${i >= 2 ? "border-t border-white/25 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
              <span className="block font-display text-3xl font-black sm:text-4xl">{c.numero}</span>
              <span className="mt-1 block text-xs font-medium leading-snug sm:text-base">{c.texto}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl border border-primary/15 bg-primary/5 p-6 sm:p-8">
            <Eye className="size-9 text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-display text-2xl font-bold text-brand-deep sm:text-3xl">{es ? "Visión" : "Vision"}</h3>
            <p className="mt-3 text-lg leading-relaxed text-brand-deep">
              {es
                ? "Una Bolivia donde las aves emblemáticas inspiran la conservación de paisajes vivos y biodiversos, y donde las personas, orgullosas de su patrimonio natural, son protagonistas de su protección."
                : "A Bolivia where flagship birds inspire the conservation of living, biodiverse landscapes, and where people, proud of their natural heritage, lead its protection."}
            </p>
          </article>
          <article className="rounded-3xl border border-primary/15 bg-primary/5 p-6 sm:p-8">
            <Compass className="size-9 text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-display text-2xl font-bold text-brand-deep sm:text-3xl">{es ? "Misión" : "Mission"}</h3>
            <p className="mt-3 text-lg leading-relaxed text-brand-deep">
              {es
                ? "Evitar la extinción de las aves más amenazadas y endémicas de Bolivia, conservando sus hábitats, impulsando el desarrollo sostenible de los actores locales clave y movilizando a la sociedad boliviana."
                : "To prevent the extinction of Bolivia's most threatened and endemic birds by conserving their habitats, fostering the sustainable development of key local stakeholders and mobilising Bolivian society."}
            </p>
          </article>
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-[0.17em] text-primary sm:text-sm">{es ? "Cómo trabajamos" : "How we work"}</span>
          <h3 className="mt-1 font-display text-2xl font-bold text-brand-deep sm:text-3xl">{es ? "Tres líneas estratégicas" : "Three strategic lines"}</h3>
          <div aria-label={es ? "Líneas estratégicas" : "Strategic lines"} className={`mt-6 ${carrusel} sm:grid-cols-3`} style={carruselStyle}>
            {lineas.map(({ letra, icon: Icon, color, titulo, lema, texto }) => (
              <article key={letra} className="relative w-[82%] max-w-[340px] shrink-0 snap-center overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-card sm:w-auto sm:max-w-none">
                <span aria-hidden="true" className="absolute -right-2 -top-6 font-display text-[110px] font-black leading-none opacity-10" style={{ color }}>{letra}</span>
                <span className="grid size-12 place-items-center rounded-2xl" style={{ color, backgroundColor: `${color}18` }}><Icon className="size-7" aria-hidden="true" /></span>
                <h4 className="mt-4 font-display text-xl font-bold" style={{ color }}>{titulo}</h4>
                <p className="mt-2 font-semibold leading-snug text-brand-deep">{lema}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{texto}</p>
              </article>
            ))}
          </div>
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground sm:hidden">{es ? "Desliza para explorar" : "Swipe to explore"}<ArrowRight className="size-4" /></p>
        </div>

        <div className="space-y-5">
          <h3 className="font-display text-2xl font-bold text-brand-deep sm:text-3xl">{es ? "Nuestra historia" : "Our history"}</h3>
          <figure className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
            <img src={FOTOS.historia} alt={es ? "Primeras expediciones de observación de aves" : "Early birdwatching expeditions"} loading="lazy" width={1200} height={370} className="w-full object-cover" />
          </figure>
          <div className="gap-8 space-y-4 lg:columns-2 [&>p]:break-inside-avoid">
            {(es ? historia.es : historia.en).map((p) => <p key={p} className={parrafo}>{p}</p>)}
          </div>
          <h4 className="pt-2 font-display text-xl font-bold text-brand-deep sm:text-2xl">{es ? "Hitos históricos" : "Milestones"}</h4>
          <LineaTiempo hitos={es ? hitos.es : hitos.en} />
          <Link to="/30-aniversario-de-armonia" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
            {es ? "Lee la carta de nuestro director por los 30 años" : "Read our director's 30th-anniversary letter"}<ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="space-y-5">
          <h3 className="font-display text-2xl font-bold text-brand-deep sm:text-3xl">{es ? "Alianzas estratégicas" : "Strategic partnerships"}</h3>
          <p className={parrafo}>
            {es
              ? "Nuestro trabajo nos ha permitido establecer alianzas estratégicas con organizaciones internacionales de gran prestigio, como:"
              : "Our work has enabled us to establish strategic partnerships with highly respected international organizations, such as:"}
          </p>
          <div aria-label={es ? "Organizaciones aliadas" : "Partner organizations"} className={`${carrusel} sm:grid-cols-2 lg:grid-cols-5`} style={carruselStyle}>
            {partners.map((partner) => (
              <a key={partner.name} href={partner.url} target="_blank" rel="noopener noreferrer"
                className="group relative flex w-[72%] max-w-[270px] shrink-0 snap-center flex-col items-center justify-between gap-3 rounded-3xl border border-border bg-white p-4 text-center shadow-card transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-auto sm:max-w-none">
                <span className="absolute right-3 top-3 text-primary"><ArrowUpRight className="size-4" aria-hidden="true" /></span>
                <div className="flex h-20 w-full items-center justify-center">
                  {partner.logo
                    ? <img src={partner.logo} alt={partner.name} loading="lazy" className="max-h-full max-w-full object-contain transition-transform duration-300 motion-safe:group-hover:scale-105" onError={(e) => { e.currentTarget.hidden = true; }} />
                    : <Handshake className="size-12 text-primary" aria-hidden="true" />}
                </div>
                <span className="text-sm font-semibold leading-snug text-brand-deep">{partner.name}</span>
              </a>
            ))}
          </div>
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground sm:hidden">{es ? "Desliza para ver las organizaciones" : "Swipe to see organizations"}<ArrowRight className="size-4" /></p>
        </div>

        <article className="rounded-3xl bg-brand-deep p-6 text-white sm:p-8">
          <h3 className="font-display text-2xl font-bold sm:text-3xl">{es ? "Gracias por su apoyo" : "Thank you for your support"}</h3>
          <p className="mt-3 max-w-4xl text-base leading-relaxed text-white/90 sm:text-[17px]">
            {es
              ? "Nada de esto lo logramos solos. Agradecemos a las comunidades, guardaparques, investigadores, socios internacionales y donantes individuales que hicieron posibles estos treinta años de conservación en Bolivia."
              : "We did none of this alone. We thank the communities, park rangers, researchers, international partners and individual donors who made these thirty years of conservation in Bolivia possible."}
          </p>
          <Link to="/nosotros#socios" className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-brand-deep transition-colors hover:bg-brand-light sm:text-base">
            <span>{es ? "Conoce nuestros socios y aliados" : "Meet our partners and allies"}</span>
            <ArrowRight className="size-5 shrink-0" />
          </Link>
        </article>
      </div>
    </section>
  );
}
