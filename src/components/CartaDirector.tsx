// Carta del director ejecutivo (Informe de 30 años, pág. 3).
import { Quote } from "lucide-react";

const carta = {
  es: [
    "Cuando Armonía se fundó en 1996, eran muy pocas las personas que trabajaban en la conservación de aves en Bolivia. Éramos un grupo de voluntarios —estudiantes de biología, sin oficina ni salarios— convencidos de que alguien tenía que comenzar. Treinta años después, escribo esta carta desde una organización que trabaja en cinco paisajes, con equipos de campo permanentes, un equipo de 66 colaboradores, reservas naturales propias (aproximadamente 15,000 hectáreas protegidas) y comunidades aliadas que hoy defienden a las mismas especies que antes eran consideradas una amenaza para sus cultivos.",
    "Lo que más ha cambiado en estas tres décadas no son solo las cifras, aunque las cifras importan, sino nuestra manera de entender el trabajo. Aprendimos que ninguna especie se salva por sí sola y que ninguna reserva se sostiene de espaldas a quienes viven a su alrededor. Por eso dejamos de pensar en sitios aislados y comenzamos a trabajar a escala de paisajes, donde la conservación debe convivir con la ganadería, la agricultura, el agua y las decisiones de cada municipio.",
    "Ese cambio se refleja en los resultados de este informe. La población de la Paraba Barba Azul (Ara glaucogularis) pasó de unos 250 individuos a inicios de siglo a 312–455 individuos en el primer censo global de 2015 y a 623–785 individuos en el segundo censo global de 2025. Desde 2005, 184 pichones han alcanzado el vuelo en nuestras cajas nido, 20 de ellos en la última temporada reproductiva récord. La Paraba Frente Roja (Ara rubrogenys) mostró, por primera vez en nuestro censo de 2021, una tendencia poblacional ascendente a 1,200 aves en vida silvestre.",
    "En los Andes altos hemos plantado un número acumulado de 1,252,000 plantines nativos (con una tasa de supervivencia superior al 65 %), con brigadas contra incendios formadas en las propias comunidades (125 integrantes: 33 mujeres y 92 hombres). A través de Conserva Aves, apoyamos la creación de áreas protegidas subnacionales, con una superficie total proyectada de más de un millón de hectáreas hacia finales de 2026. Nada de esto fue logrado por Armonía en solitario. Fue posible gracias a los comunarios que aceptaron proteger un nido en sus propias tierras, a los guardaparques y trabajadores ganaderos que mantienen las reservas en funcionamiento cada día, y a los investigadores que recorrieron humedales altoandinos a 4,500 metros de altura. También fue posible gracias a los aliados que confiaron en una organización boliviana pequeña y perseverante. A todos ellos les debemos estos treinta años.",
    "Miramos hacia adelante con una idea sencilla: toda estrategia que funciona en un paisaje debería poder adaptarse a otro, y el trabajo debe perdurar más allá de los proyectos que lo financian. Esa es la armonía que da nombre a nuestra institución y el compromiso con el que iniciamos nuestra cuarta década.",
  ],
  en: [
    "When Armonía was founded in 1996, very few people were working on bird conservation in Bolivia. We were a group of volunteers —biology students with no office and no salaries— convinced that someone had to start. Thirty years later, I write this letter from an organization that works across five landscapes, with permanent field teams, a team of 66 people, its own nature reserves (about 15,000 protected hectares) and partner communities that today defend the very species once seen as a threat to their crops.",
    "What has changed most in these three decades is not only the numbers, although numbers matter, but the way we understand our work. We learned that no species is saved on its own and that no reserve can last with its back turned to the people who live around it. That is why we stopped thinking about isolated sites and began working at the landscape scale, where conservation must coexist with cattle ranching, farming, water and the decisions of each municipality.",
    "That shift is reflected in the results of this report. The Blue-throated Macaw (Ara glaucogularis) population grew from about 250 individuals at the start of the century to 312–455 in the first global census of 2015 and to 623–785 in the second global census of 2025. Since 2005, 184 chicks have fledged from our nest boxes, 20 of them in the last, record-breaking breeding season. In our 2021 census the Red-fronted Macaw (Ara rubrogenys) showed, for the first time, an upward population trend, reaching 1,200 birds in the wild.",
    "In the high Andes we have planted a cumulative 1,252,000 native seedlings (with a survival rate above 65%), supported by firefighting brigades formed within the communities themselves (125 members: 33 women and 92 men). Through Conserva Aves we support the creation of subnational protected areas, with a projected total of more than one million hectares by the end of 2026. None of this was achieved by Armonía alone. It was possible thanks to the community members who agreed to protect a nest on their own land, to the park rangers and ranch workers who keep the reserves running every day, and to the researchers who surveyed high-Andean wetlands at 4,500 metres. It was also possible thanks to the partners who trusted a small, persevering Bolivian organization. We owe these thirty years to all of them.",
    "We look ahead with a simple idea: every strategy that works in one landscape should be adaptable to another, and the work must outlast the projects that fund it. That is the harmony that gives our institution its name, and the commitment with which we begin our fourth decade.",
  ],
};

export function CartaDirector({ es }: { es: boolean }) {
  return (
    <section className="bg-[#eaf4fb] py-14 sm:py-20">
      <div className="container-site grid items-start gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <figure className="mx-auto w-full max-w-md lg:sticky lg:top-24">
          <img src="/images/informe-30/director.webp" alt="Rodrigo W. Soria-Auza" loading="lazy" width={1200} height={952} className="w-full rounded-3xl object-cover shadow-card" />
          <figcaption className="mt-4">
            <p className="font-display text-xl text-brand-deep">Rodrigo W. Soria-Auza</p>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{es ? "Director ejecutivo · Asociación Civil Armonía" : "Executive Director · Asociación Civil Armonía"}</p>
          </figcaption>
        </figure>
        <article>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">{es ? "Carta del director ejecutivo" : "Letter from the Executive Director"}</p>
          <h2 className="mt-2 font-display text-3xl leading-tight text-brand-deep sm:text-4xl">{es ? "Treinta años de conservación junto a las comunidades" : "Thirty years of conservation alongside communities"}</h2>
          <Quote className="mt-6 size-10 text-primary/40" aria-hidden="true" />
          <div className="mt-2 space-y-4 leading-[1.8] text-brand-deep/90 sm:text-lg">
            {(es ? carta.es : carta.en).map((p) => <p key={p}>{p}</p>)}
          </div>
        </article>
      </div>
    </section>
  );
}
