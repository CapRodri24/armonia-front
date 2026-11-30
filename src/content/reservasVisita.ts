// Información para visitar las reservas, tomada de armoniabolivia.org (página de reservas, página
// de cada reserva y preguntas frecuentes de turismo). Los datos prácticos están resumidos.
export type Bi = { es: string; en: string };

export const CONTACTO_TURISMO = {
  whatsapp: "59171391856",
  whatsappTexto: "+591 71391856",
  correos: ["turismo@armonia-bo.org", "reservations@armonia-bo.org"],
};

export const INTRO_RESERVAS: Bi[] = [
  {
    es: "Unas vacaciones con observación de la vida silvestre en Bolivia te sumergen en un país de extraordinaria diversidad: desde sus picos andinos cubiertos de nieve y el altiplano lleno de flamencos, pasando por sus húmedos bosques lluviosos y sabanas inundadas, hasta la tierra de los jaguares y las parabas.",
    en: "A wildlife watching holiday in Bolivia immerses you in a country of extraordinary diversity; from its spiraling snow-capped mountains and flamingo-filled altiplano, down into its steaming rainforests and flooded savannas to the land of jaguars and macaws.",
  },
  {
    es: "Nuestras dos reservas naturales, en el norte y sur de Bolivia, son un paraíso para los amantes de la vida silvestre y los observadores de aves. Te garantizan una rara oportunidad de pasar tiempo en la naturaleza con especies en peligro de extinción que no se encuentran en ninguna otra parte de la Tierra.",
    en: "Our two nature reserves, in north and south of Bolivia, are havens for wildlife lovers and bird watchers. They guarantee you a rare opportunity to spend time in the wild with endangered species that are found nowhere else on Earth.",
  },
  {
    es: "Al visitar nuestras reservas, no solo experimentarás la belleza de Bolivia, sino que apoyarás directamente la conservación de su patrimonio natural y el empoderamiento de su pueblo.",
    en: "By visiting our reserves you will not only experience the beauty of Bolivia, but will directly support the conservation of its natural heritage and the empowerment of its people.",
  },
];

export type Reserva = {
  id: string; nombre: Bi; lugar: Bi; imagen: string; alt: Bi; texto: Bi;
  cifras: { valor: string; texto: Bi }[];
  datos: { titulo: Bi; texto: Bi }[];
  ebird: string;
  fotoDetalle: { src: string; alt: Bi };
  /** Hoja informativa para ecoturistas (PDF en español). */
  ficha: string;
};

export const RESERVAS: Reserva[] = [
  {
    id: "barba-azul",
    nombre: { es: "Reserva Natural Barba Azul", en: "Barba Azul Nature Reserve" },
    lugar: { es: "Beni, norte de Bolivia", en: "Beni, northern Bolivia" },
    imagen: "/images/reservas/garza-y-caiman.jpg",
    alt: { es: "Garza y caimán en la Reserva Barba Azul (foto: Bennett Hennessey)", en: "Heron and caiman at the Barba Azul Reserve (photo: Bennett Hennessey)" },
    texto: {
      es: "En la reserva se pueden ver grupos de carismáticas Parabas Barba Azul, una especie en peligro crítico que no se encuentra en ningún otro lugar de la Tierra. La reserva es también refugio de muchas otras aves amenazadas y cada vez atrae más avistamientos de mamíferos, como el Ciervo de las Pampas, el Oso Hormiguero Gigante y el Borochi.",
      en: "The palm islands of the reserve are in northern Bolivia, where the Beni savanna meets the foot of the Amazon basin. Charismatic Blue-throated Macaws can be seen here; a Critically Endangered species that is found nowhere else on Earth. The reserve is a safe haven for many other threatened birds and is attracting more regular sightings of mammals, such as Pampas Deer, Giant Anteater and Maned Wolf.",
    },
    cifras: [
      { valor: "354", texto: { es: "especies de aves", en: "bird species" } },
      { valor: "11.000 ha", texto: { es: "de hábitats variados", en: "of varied habitats" } },
      { valor: "USD 200", texto: { es: "por persona y noche", en: "per person per night" } },
    ],
    datos: [
      { titulo: { es: "Costo y qué incluye", en: "Cost and what it includes" }, texto: { es: "USD 200 por persona por noche, con un mínimo de 3 noches. Incluye alojamiento, comidas, paseos en barco y a caballo (según disponibilidad) y acceso completo a la reserva. El transporte y los guías que hablan inglés se contratan por separado.", en: "USD 200 per person per night, with a 3-night minimum. Includes lodging, meals, boat and horseback rides (subject to availability) and full access to the reserve. Transport and English-speaking guides must be hired independently." } },
      { titulo: { es: "Alojamiento", en: "Lodging" }, texto: { es: "Cuatro cabañas rústicas con vista al río Omi, cada una con dos camas sencillas y baño privado. Para grupos más grandes, la Estación Biológica recibe hasta 8 huéspedes adicionales, con cuartos semiprivados y dos baños compartidos, cuando no hay investigadores presentes.", en: "Four rustic cabins overlooking the Omi River, each with two single beds and a private bathroom. For larger groups, the Biological Station can host up to 8 more guests, with semi-private rooms and two shared bathrooms, when no researchers are present." } },
      { titulo: { es: "Aves y mejor época", en: "Birds and best season" }, texto: { es: "Se han registrado 354 especies, con un récord de 179 en un solo día. Las Parabas Barba Azul son más abundantes de marzo a octubre, época que coincide con menos inundaciones.", en: "354 species have been recorded, with a record of 179 in a single day. Blue-throated Macaws are most abundant from March to October, when there is also less flooding." } },
      { titulo: { es: "Cómo llegar", en: "Getting there" }, texto: { es: "Recomendamos un vuelo chárter desde Trinidad, directo o con escala en Santa Ana de Yacuma. Por tierra es bastante difícil y solo es posible en época seca; las lluvias inesperadas pueden volver intransitable el camino.", en: "We recommend a charter flight from Trinidad, direct or via Santa Ana de Yacuma. Travelling overland is quite difficult and only possible in the dry season; unexpected rain can make the road impassable." } },
      { titulo: { es: "Reservas y cancelaciones", en: "Bookings and cancellations" }, texto: { es: "Reserva con al menos 15 días de anticipación. Puedes cancelar hasta dos semanas antes, con reembolso del 80% del total.", en: "Book at least 15 days in advance. You may cancel up to two weeks before, with an 80% refund of the total." } },
      { titulo: { es: "A qué contribuye tu visita", en: "What your visit supports" }, texto: { es: "Todos los ingresos del turismo apoyan la conservación de la Paraba Barba Azul y de las especies que dependen de las sabanas benianas: líneas cortafuegos, senderos, restauración de hábitat y el trabajo de los guardaparques.", en: "All tourism income supports the conservation of the Blue-throated Macaw and the species that depend on the Beni savannas: firebreaks, trails, habitat restoration and the work of the park rangers." } },
    ],
    ebird: "https://ebird.org/barchart?r=L1133586&yr=all&m=",
    fotoDetalle: { src: "/images/reservas/vista-aerea.jpg", alt: { es: "Vista aérea de las cabañas, el bosque y la sabana (foto: Márton Hardy, Asociación Armonía)", en: "Aerial view of the cabins, forest and savanna (photo: Márton Hardy, Asociación Armonía)" } },
    ficha: "/documentos/reservas/barba-azul-ecoturistas.pdf",
  },
  {
    id: "frente-roja",
    nombre: { es: "Reserva Natural Frente Roja", en: "Red-fronted Macaw Nature Reserve" },
    lugar: { es: "Valles andinos, centro-sur de Bolivia", en: "Andean valleys, south-central Bolivia" },
    imagen: "/images/cronica-30/2023-Nov21-Red-fronted-Macaw14.webp",
    alt: { es: "Dos Parabas Frente Roja sobre una rama", en: "Two Red-fronted Macaws on a branch" },
    texto: {
      es: "Ubicada en los valles andinos del centro-sur de Bolivia, los espectaculares acantilados de la reserva son el telón de fondo de una gran experiencia de observación de vida silvestre. Las bandadas de Paraba Frente Roja anidan en los acantilados, dándote la rara oportunidad de un encuentro cercano con una especie que no se encuentra en ninguna otra parte de la Tierra. La reserva es refugio de 232 especies de aves.",
      en: "Nestled in the Andean valleys of south-central Bolivia, the reserve’s spectacular sheer cliffs provide a backdrop to a dramatic wildlife watching experience. Charismatic Red-fronted Macaws nest in the cliffs, giving you the rare opportunity for a close encounter with a species that can be found nowhere else on Earth. The reserve provides a safe haven for 232 bird species.",
    },
    cifras: [
      { valor: "232", texto: { es: "especies de aves", en: "bird species" } },
      { valor: "3", texto: { es: "senderos", en: "trails" } },
      { valor: "USD 200", texto: { es: "por persona y noche", en: "per person per night" } },
    ],
    datos: [
      { titulo: { es: "Costo y qué incluye", en: "Cost and what it includes" }, texto: { es: "USD 200 por persona por noche. Incluye desayuno, almuerzo, cena y un guía local. Hay paquetes con descuento para grupos de nacionales y extranjeros con residencia boliviana: consúltanos. El transporte y los guías que hablan inglés se contratan por separado.", en: "USD 200 per person per night. Includes breakfast, lunch, dinner and a local guide. Discounted packages are available for groups of Bolivian nationals and residents: please ask us. Transport and English-speaking guides must be hired independently." } },
      { titulo: { es: "Alojamiento", en: "Lodging" }, texto: { es: "El albergue está junto a uno de los acantilados más importantes para la reproducción de la Paraba Frente Roja. Recibe hasta 14 huéspedes en siete habitaciones y cuatro baños con agua caliente. Lo administran las comunidades de San Carlos, Perereta y Amaya.", en: "The lodge is next to one of the most important breeding cliffs for the Red-fronted Macaw. It hosts up to 14 guests in seven rooms with four hot-water bathrooms, and is managed by the communities of San Carlos, Perereta and Amaya." } },
      { titulo: { es: "Aves y mejor época", en: "Birds and best season" }, texto: { es: "La mejor época es la temporada de cría de las parabas, de noviembre a principios de mayo. Se pueden ver once especies de loros y aves que solo existen en Bolivia, como la Paraba Frente Roja, la Cotorra de los Acantilados y el Tordo Boliviano.", en: "The best time is the macaw breeding season, from November to early May. Eleven parrot species can be seen, as well as birds found only in Bolivia, such as the Red-fronted Macaw, the Cliff Parakeet and the Bolivian Blackbird." } },
      { titulo: { es: "Cómo llegar", en: "Getting there" }, texto: { es: "En vehículo son unas 8 horas desde Santa Cruz, 5 desde Cochabamba y 4 desde Sucre. Los últimos 2 km cruzan un río pedregoso y caminos de tierra; en época de lluvia se deja el vehículo frente al río y se entra por el puente peatonal. En autobús es posible, pero no es fácil: consúltanos las indicaciones.", en: "By car it is about 8 hours from Santa Cruz, 5 from Cochabamba and 4 from Sucre. The last 2 km cross a rocky river and dirt roads; in the rainy season you park by the river and walk in over the footbridge. Travelling by bus is possible but not easy: ask us for directions." } },
      { titulo: { es: "Reservas y cancelaciones", en: "Bookings and cancellations" }, texto: { es: "Reserva con al menos 14 días de anticipación. Puedes cancelar hasta dos semanas antes, con reembolso del 80% del total.", en: "Book at least 14 days in advance. You may cancel up to two weeks before, with an 80% refund of the total." } },
      { titulo: { es: "A qué contribuye tu visita", en: "What your visit supports" }, texto: { es: "Los ingresos se dividen en cuatro partes iguales: una apoya la conservación de la Paraba Frente Roja y la sostenibilidad de la reserva, y las otras tres se invierten en educación y bienestar de las comunidades de San Carlos, Perereta y Amaya.", en: "Income is divided into four equal parts: one supports Red-fronted Macaw conservation and the sustainability of the reserve, and the other three are invested in education and well-being in the communities of San Carlos, Perereta and Amaya." } },
    ],
    ebird: "https://ebird.org/barchart?r=L1106731&yr=all&m=",
    fotoDetalle: { src: "/images/reservas/paraba-frente-roja.jpg", alt: { es: "Dos Parabas Frente Roja en vuelo", en: "Two Red-fronted Macaws in flight" } },
    ficha: "/documentos/reservas/frente-roja-ecoturistas.pdf",
  },
];

/** Documentos de voluntariado e investigación en Barba Azul (solo en inglés, como en el sitio original). */
export const DOCUMENTOS: { nombre: Bi; archivo: string; detalle: string }[] = [
  { nombre: { es: "Programa de voluntariado", en: "Volunteer Program" }, archivo: "barba-azul-volunteer-program.pdf", detalle: "PDF · 2,1 MB" },
  { nombre: { es: "Cuestionario de voluntariado", en: "Volunteer Questionnaire" }, archivo: "armonia-volunteer-questionnaire.docx", detalle: "Word · 258 KB" },
  { nombre: { es: "Información para investigadores", en: "Infosheet for Researchers" }, archivo: "barba-azul-research-information.pdf", detalle: "PDF · 633 KB" },
];

export const PREGUNTAS: { grupo: Bi; items: { p: Bi; r: Bi }[] }[] = [
  {
    grupo: { es: "Reserva Barba Azul", en: "Barba Azul Reserve" },
    items: [
      { p: { es: "¿Puedo visitarla por 2 noches?", en: "Can I visit for 2 nights?" }, r: { es: "La visita mínima es de 3 noches y 4 días. Por la ubicación remota no podemos atender visitas más cortas.", en: "The minimum visit is 3 nights and 4 days. Because of the remote location we cannot host shorter visits." } },
      { p: { es: "¿Hay descuento para turistas nacionales?", en: "Is there a discount for Bolivian tourists?" }, r: { es: "No. En Barba Azul el precio es fijo para todos los visitantes. Sí hay descuentos para grupos nacionales en la Reserva Frente Roja.", en: "No. At Barba Azul the price is the same for all visitors. Discounts for national groups are available at the Red-fronted Macaw Reserve." } },
      { p: { es: "¿Devuelven el dinero si llueve o no veo la Paraba Barba Azul?", en: "Do I get a refund if it rains or I don’t see the macaw?" }, r: { es: "No podemos controlar el clima ni garantizar los avistamientos, así que no es posible. Recomendamos visitar en época seca y venir preparado para cualquier clima; las botas de goma son esenciales todo el año.", en: "We cannot control the weather or guarantee sightings, so refunds are not possible. We recommend visiting in the dry season and coming prepared for any weather; rubber boots are essential all year round." } },
    ],
  },
  {
    grupo: { es: "Reserva Frente Roja", en: "Red-fronted Macaw Reserve" },
    items: [
      { p: { es: "¿Cuánto tiempo se recomienda quedarse?", en: "How long should I stay?" }, r: { es: "2 noches y 3 días. Cada uno de los tres senderos ofrece aves y paisajes distintos y toma medio día.", en: "2 nights and 3 days. Each of the three trails offers different birds and landscapes and takes half a day." } },
      { p: { es: "¿Puedo visitarla sin alojarme?", en: "Can I visit without staying overnight?" }, r: { es: "Sí, las visitas de medio día se coordinan directamente con las comunidades que administran la reserva, al 67621347.", en: "Yes, half-day visits are arranged directly with the communities that manage the reserve, on +591 67621347." } },
      { p: { es: "¿Puedo acampar?", en: "Can I camp?" }, r: { es: "No se permite acampar dentro de la reserva. El alojamiento es en el albergue comunitario.", en: "Camping is not allowed inside the reserve. Accommodation is at the community lodge." } },
    ],
  },
  {
    grupo: { es: "Otras consultas", en: "Other questions" },
    items: [
      { p: { es: "¿Puedo visitar la Reserva Laney Rickman?", en: "Can I visit the Laney Rickman Reserve?" }, r: { es: "No, ya no está abierta al turismo. Es un área muy sensible para la reproducción de la Paraba Barba Azul y se administra estrictamente para la conservación. Para ver la especie, visita la Reserva Barba Azul.", en: "No, it is no longer open to tourism. It is a very sensitive breeding area for the Blue-throated Macaw and is managed strictly for conservation. To see the species, visit the Barba Azul Reserve." } },
      { p: { es: "¿Pueden organizar un itinerario con otros destinos?", en: "Can you arrange an itinerary with other destinations?" }, r: { es: "No somos una agencia de tours: solo podemos gestionar las reservas en Barba Azul y Frente Roja. Para itinerarios, transporte u otros servicios, contacta a Bird Bolivia u otra agencia nacional.", en: "We are not a tour agency: we can only arrange bookings at Barba Azul and the Red-fronted Macaw Reserve. For itineraries, transport or other services, please contact Bird Bolivia or another national agency." } },
    ],
  },
];
