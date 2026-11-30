// Guía de campo Aves de Bolivia: contenido oficial de armoniabolivia.org
// (/comprar-aves-de-bolivia-guia-de-campo/ y /birds-of-bolivia-field-guide-2/).
import type { Bi } from "./reservasVisita";

export const GUIA_TEXTO: Bi[] = [
  {
    es: "En Armonía, nos enorgullece presentar la primera y más completa Guía de Aves de Bolivia, disponible en español e inglés. Este proyecto meticuloso tomó más de 10 años en completarse, siendo liderado por Sebastian Konrad Herzog junto a científicos de diversas partes del mundo y colaboradores bolivianos destacados como Oswaldo Maillard y Víctor García. La guía detalla más de 1.400 especies de aves que habitan en nuestro país, destacando su diversidad única y sus hábitats variados, desde los valles secos interandinos hasta las majestuosas cumbres de los Andes y la biodiversidad rica del Amazonas.",
    en: "At Armonía, we are proud to present the first and most comprehensive Bird Guide to Bolivia, available in both Spanish and English. This meticulous project took more than 10 years to complete and was led by Sebastian Konrad Herzog, together with scientists from around the world and distinguished Bolivian collaborators such as Oswaldo Maillard and Víctor García. The guide documents more than 1,400 bird species found in Bolivia, highlighting the country’s unique diversity and varied habitats, from the inter-Andean dry valleys to the majestic peaks of the Andes and the rich biodiversity of the Amazon.",
  },
  {
    es: "Cada especie está meticulosamente descrita con información detallada sobre su hábitat, comportamiento, distribución geográfica y estado de conservación, proporcionando una comprensión profunda de la avifauna boliviana. Además de ser una fuente de conocimiento invaluable, la Guía de Aves de Bolivia fomenta el turismo de observación de aves en todo el país. Desde su publicación, ha contribuido significativamente al aumento del número de avituristas que visitan Bolivia cada año, beneficiando económicamente a las comunidades locales que protegen estos hábitats críticos.",
    en: "Each species is carefully described, with detailed information on its habitat, behavior, geographic distribution, and conservation status, providing an in-depth understanding of Bolivia’s avifauna. Beyond being an invaluable source of knowledge, the Bird Guide to Bolivia promotes birdwatching tourism throughout the country. Since its publication, it has contributed significantly to the growing number of birdwatchers visiting Bolivia each year, generating economic benefits for local communities that help protect these critical habitats.",
  },
  {
    es: "El potencial turístico de Bolivia como destino de aviturismo es vasto y diverso. Con una biodiversidad que supera las 1.400 especies de aves, el país ofrece una experiencia única para observadores de aves de todo el mundo. Desde los humedales del Lago Titicaca hasta las profundidades de la Amazonía, cada región de Bolivia alberga una variedad impresionante de aves que atraen a entusiastas y científicos por igual.",
    en: "Bolivia’s potential as a birdwatching destination is vast and diverse. With more than 1,400 bird species, the country offers a unique experience for birdwatchers from around the world. From the wetlands of Lake Titicaca to the depths of the Amazon, each region of Bolivia is home to an impressive variety of birds that attract enthusiasts and scientists alike.",
  },
  {
    es: "Como parte de nuestra estrategia de aviturismo, Armonía está comprometida a promover prácticas sostenibles que benefician tanto a la naturaleza como a las comunidades locales. Además de la Guía de Aves de Bolivia, hemos desarrollado guías locales específicas que proporcionan información detallada sobre las aves y los hábitats locales, facilitando el desarrollo de infraestructura y servicios que apoyan el turismo de observación de aves en áreas como el Lago Titicaca, el Parque Nacional Toro Toro, los Valles Secos Interandinos y el Tunari, entre otros.",
    en: "As part of our birdwatching tourism strategy, Armonía is committed to promoting sustainable practices that benefit both nature and local communities. In addition to the Bird Guide to Bolivia, we have developed specific local guides that provide detailed information on birds and local habitats, supporting the development of infrastructure and services for birdwatching tourism in areas such as Lake Titicaca, Toro Toro National Park, the Inter-Andean Dry Valleys, and Tunari, among others.",
  },
  {
    es: "A través de iniciativas como birdsofbolivia.org y nuestra colaboración con Birds of the World, garantizamos que el conocimiento ornitológico sea accesible para todos, fortaleciendo la educación, la conservación y el desarrollo económico basado en la naturaleza. Te invitamos a explorar estos recursos y a ser parte del esfuerzo por proteger y celebrar la rica avifauna de Bolivia.",
    en: "Through initiatives such as birdsofbolivia.org and our collaboration with Birds of the World, we help make ornithological knowledge accessible to everyone, strengthening education, conservation, and nature-based economic development. We invite you to explore these resources and join the effort to protect and celebrate Bolivia’s rich birdlife.",
  },
];

export const PRECIOS_GUIA: { nombre: Bi; precio: string }[] = [
  { nombre: { es: "Precio normal", en: "Regular price" }, precio: "Bs 350" },
  { nombre: { es: "Estudiantes", en: "Students" }, precio: "Bs 210" },
  { nombre: { es: "Guardaparques", en: "Park rangers" }, precio: "Bs 150" },
];

export type PuntoVenta = {
  nombre: Bi; direccion: Bi; horario?: Bi; nota?: Bi;
  telefonos: { texto: string; tel: string }[];
  web?: string; mapa?: string;
};
const cel = (n: string) => ({ texto: `+591 ${n}`, tel: `+591${n.replace(/\s/g, "")}` });

export const CIUDADES: { ciudad: string; puntos: PuntoVenta[] }[] = [
  { ciudad: "Cochabamba", puntos: [
    { nombre: { es: "Asociación Armonía", en: "Asociación Armonía" }, direccion: { es: "Zona Capacachi, calle Fausto Reinaga, paralela a la avenida Dorbigni, casi esquina avenida Pantaleón Dalence.", en: "Capacachi area, Fausto Reinaga Street, parallel to Dorbigni Avenue, near the corner of Pantaleón Dalence Avenue." }, horario: { es: "9:00 a 17:00", en: "9:00 a.m. to 5:00 p.m." }, nota: { es: "Por favor contáctanos antes de tu visita.", en: "Please contact us before your visit." }, telefonos: [cel("72130361")], web: "https://www.facebook.com/armoniabolivia" },
    { nombre: { es: "Ruth Marquez", en: "Ruth Marquez" }, direccion: { es: "Calle Colombia casi esq. Pasteur #1009", en: "Colombia Street, near the corner of Pasteur Street #1009" }, telefonos: [cel("72745224")], mapa: "https://maps.google.com/?q=-17.389086,-66.148979" },
  ] },
  { ciudad: "La Paz", puntos: [
    { nombre: { es: "Museo Nacional de Historia Natural", en: "National Museum of Natural History" }, direccion: { es: "Cota Cota, calle 26 s/n", en: "Cota Cota, 26th Street, s/n" }, telefonos: [cel("72516513"), cel("2 2795364")], web: "https://www.facebook.com/MNHNbol/", mapa: "https://bit.ly/3QEA2j8" },
    { nombre: { es: "Librería La Viñeteca", en: "La Viñeteca Bookstore" }, direccion: { es: "Av. 6 de Agosto 2006, edificio V Centenario, local 5", en: "Av. 6 de Agosto 2006, V Centenario Building, Local 5" }, telefonos: [cel("76217671")], web: "https://www.facebook.com/lavineteca" },
    { nombre: { es: "Jucumari Lodge", en: "Jucumari Lodge" }, direccion: { es: "Municipio de Yanacachi, km 5,3 carretera Sud Yungas, entrada Valle de Acero Marka", en: "Municipality of Yanacachi, km 5.3 along the South Yungas Road, Valle de Acero Marka entrance" }, telefonos: [cel("76710669")], web: "https://www.facebook.com/profile.php?id=61556321010318" },
    { nombre: { es: "La Audacia Libros", en: "La Audacia Libros" }, direccion: { es: "Av. Ormachea N.º 5604, entre calles 10 y 11 de Obrajes", en: "Av. Ormachea No. 5604, between 10th and 11th Streets, Obrajes" }, horario: { es: "Lunes a sábado, 14:00 a 19:00", en: "Monday to Saturday, 2:00 p.m. to 7:00 p.m." }, nota: { es: "Contacto: Wara Godoy Ruiz", en: "Contact: Wara Godoy Ruiz" }, telefonos: [cel("71270501")], web: "https://www.facebook.com/la.audacia.libros" },
  ] },
  { ciudad: "Santa Cruz", puntos: [
    { nombre: { es: "Asociación Armonía", en: "Asociación Armonía" }, direccion: { es: "Av. Lomas de Arena Nro. 400, zona Palmasola", en: "Av. Lomas de Arena No. 400, Palmasola area" }, horario: { es: "9:00 a 17:00", en: "9:00 a.m. to 5:00 p.m." }, telefonos: [cel("72149863"), cel("3 3568808")], web: "https://www.facebook.com/armoniabolivia" },
    { nombre: { es: "Café Paraba", en: "Café Paraba" }, direccion: { es: "Av. 24 de septiembre, zona Porongo Central", en: "Av. 24 de Septiembre, Porongo Central area" }, horario: { es: "Miércoles a viernes, 14:00 a 21:30; sábados y domingos, 11:00 a 22:00", en: "Wednesday to Friday, 2:00 p.m. to 9:30 p.m.; Saturday and Sunday, 11:00 a.m. to 10:00 p.m." }, telefonos: [cel("73356475"), cel("77112021")], web: "https://www.facebook.com/cafeparaba" },
  ] },
  { ciudad: "Sucre", puntos: [
    { nombre: { es: "Café Florín", en: "Florín Café" }, direccion: { es: "Calle Bolívar No. 567", en: "Bolívar Street No. 567" }, telefonos: [cel("77110017"), cel("4 6451313")], web: "https://www.facebook.com/Caf%C3%A9-Florin-199706066741084" },
    { nombre: { es: "Restaurante Cosmo Café", en: "Cosmo Café Restaurant" }, direccion: { es: "Plaza 25 de Mayo #58", en: "Plaza 25 de Mayo #58" }, telefonos: [cel("71174632"), cel("4 6451735")], web: "https://www.facebook.com/share/1HA9GmpHbt/", mapa: "https://share.google/ys53r81ZUdz00NpzQ" },
  ] },
  { ciudad: "Tarija", puntos: [
    { nombre: { es: "Fundación Fautapo", en: "Fundación Fautapo" }, direccion: { es: "Calle Campero No. 275", en: "Campero Street No. 275" }, telefonos: [cel("72262097")], web: "https://www.fundacionautapo.org" },
  ] },
];
