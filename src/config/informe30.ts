// Listas de nombres del Informe de 30 años (1996–2026), págs. 25 y 28–31.
// Los nombres propios no se traducen; solo los roles y títulos llevan versión en inglés.

export type Rol = { es: string; en: string };
export type PersonaRol = { nombre: string; rol?: Rol };
export type GrupoNombres = { titulo: Rol; nombres: string[]; nota?: Rol };

const r = (es: string, en: string): Rol => ({ es, en });

export const DIRECTORIO_ACTUAL: PersonaRol[] = [
  { nombre: "Nelo Valdés Tardío", rol: r("Presidente", "President") },
  { nombre: "Walther Esteban Pérez", rol: r("Vicepresidente", "Vice President") },
  { nombre: "Ivanna Delgadillo Grageda", rol: r("Secretaria de Asuntos Económicos", "Secretary for Economic Affairs") },
  { nombre: "Rubén Darío Azogue Molina", rol: r("Vocal Primero", "First Board Member") },
  { nombre: "Daniel McKinley Robison Carttar (+)", rol: r("Vocal Segundo", "Second Board Member") },
  { nombre: "José Manuel Baudoin Hormaeche", rol: r("Vocal Tercero", "Third Board Member") },
  { nombre: "Sebastian Konrad Herzog", rol: r("Vocal Segundo", "Second Board Member") },
];

export const JUNTA_FUNDADORA: PersonaRol[] = [
  "Louis Jammes", "Miguel Ángel Arribas de Paz", "Luis Julio Rea Romero", "Erika Cuéllar Soto", "Robin Foster", "Guy Coutand",
].map((nombre) => ({ nombre, rol: r("Director Fundador", "Founding Director") }));

export const JUNTA_ANTIGUA: PersonaRol[] = [
  { nombre: "Jaime Ricardo Céspedes Paz", rol: r("Ex Presidente", "Former President") },
  { nombre: "Margot Baldivieso", rol: r("Ex Directora de Junta", "Former Board Director") },
  { nombre: "Carlos Cuéllar Aguilera", rol: r("Ex Vicepresidente", "Former Vice President") },
  { nombre: "Alejandro Silvestre Rengel", rol: r("Ex Director de Junta", "Former Board Director") },
  { nombre: "Méndez Eduardo Fernando", rol: r("Director de Junta", "Board Director") },
  { nombre: "Franco Bertón", rol: r("Ex Director de Junta", "Former Board Director") },
  { nombre: "Félix Marcelo Antezana Hinojosa" },
];

export const EN_MEMORIA = {
  nombre: "Daniel M. Robison Carttar (1955–2024)",
  foto: "/images/informe-30/daniel-robison.webp",
  es: "Miembro del directorio, profesor de Future Generations University y dedicado defensor de la Amazonía boliviana, Daniel fue un amigo y mentor invaluable cuya pasión y sabiduría nos inspiraron a todos. Su amor por la naturaleza perdura en el trabajo que continúa.",
  en: "A board member, professor at Future Generations University and dedicated defender of the Bolivian Amazon, Daniel was an invaluable friend and mentor whose passion and wisdom inspired us all. His love of nature lives on in the work that continues.",
};

export const CONSULTORES: GrupoNombres = {
  titulo: r("Consultores y colaboradores", "Consultants and collaborators"),
  nombres: [
    "Alberto Martín De Oliva", "Alejandra Arteaga Bustillo", "Alex Vicente Mamani Vargas", "André Aguilera Ichazo", "Angélica Muiba Temo", "Antonio Condori",
    "Benjamín Oporto Daza", "Carlos Iban Alanoca Quispe", "Claudia Ibeth Coca Méndez", "Crisanto Gualasua Zelaya", "Daniel Alejandro Rengel Montaño",
    "Daniela Magaly Ramos Chuquimia", "Diego Armando Rodríguez Aguilera", "Dirk Dekker", "Eduardo Barea Zurita", "Erick Ronald Zeballos Rodríguez", "Erika Melgar",
    "Favio Alfonso Delgado Gonzales", "Freddy Severino Ochoa", "Gabriel Alejandro Vargas Magne", "Guillermo Vargas Menacho", "Jessica Oré", "José Daniel Corrales Leigue",
    "José Luis Calahuana Romay", "Juan Carlos Rivera García", "Karina Esther Coila Lopera", "Katherine Helen Gonzales Santivañez", "Leslie Sdenka Rioja Flores",
    "Lixy Arline Corrales Leigue", "Luis Arnaldo Heredia Cavero", "Luis Fernando Sagarnaga Pereyra", "María de los Ángeles Arauz Vaca", "Maria Fernanda García Paz",
    "Maria Jasivia Gonzales Rocabado", "Mariana Villegas", "Maribel López Saucedo", "Mauricio Grigot Ponce de León Alvarado", "Maya Cuellar",
    "Nancy del Rosario Landa de Vargas", "Neyde Nicole Cuqui Navi", "Nico Koehorst", "Noel Aníbal Ortuño Riveros", "Pablo Vargas Mendoza",
    "Paola Micaela Nogales Ascarrunz", "Renata Camila Collareta Mérida", "René Carpio Real", "Rilmer Loza Choque", "Robert Moreno Zelada", "Ruddy Rolin Zeballos",
    "Sbonimir Ruiz Brozovich", "Tarko Samuel Tovar Heid", "Valeriano Arauz Alvarado", "Verónica Cecilia Balcázar García", "Víctor Avilés Ledezma", "Víctor Hugo García",
    "Viviana Castellanos Durán", "Willams César Castellón Pérez", "Ximena Vélez Liendo", "Yazmani Albornoz Nina", "Yoko Alejandra Corzon Cortez",
  ],
};

export const EXINTEGRANTES: GrupoNombres = {
  titulo: r("Quienes fueron parte de nuestra historia", "Those who were part of our history"),
  nombres: [
    "Abraham Moisés Rojas Valverde", "Adhemar Bravo Calderón", "Adriana Ávila", "Adriana Susana Orellana de Legrand", "Agustina Julieta Monrroy Soto", "Alberto Espinoza",
    "Alex Giménez López", "Alfredo Fuentes", "Alfredo Meneces", "Ana Fabiola Baya Veliz", "Ana Karina Bello López", "Ana María Unterladstaetter", "Anahí Cosqui Paca",
    "Andrés Teiri Rodríguez Rivero", "Ángela Gisela Terán Pericón", "Antonio Peñafiel Bravo", "Ariana Terán", "Ariel Montaño Ortiz", "Arlet Escalera", "Armando Uyuquipa",
    "Aydee Herbas", "Beatriz Nieto", "Benjamín Calcina", "Benjamín Calle Cruz", "Benjamín Vargas", "Bernardo Caballero", "Boris Ponce", "Bruno Francisco Parada de Alencar",
    "Camilo Echegaray", "Carla Ninoska Flores Parrado", "Carlos Alberto Roca Atoyay", "Carlos Ergueta", "Carlos Soliz", "Carol Ballesteros Nufio", "Caroli Hamel",
    "Carolina Orosco", "César Augusto Pizarro Ríos", "Cindel Fabiana Chávez Coimbra", "Claudia Marcela Thames Arzabe", "Claudia Molina Márquez", "Claudia Sofía Miguez",
    "Claudio Vásquez", "Corina Quintana Silvestre", "Damián Adolfo Chambi Limaco", "Daniel Alarcón", "Daniel Alberto Uvaldo Rojas", "Daniela Inés Añez Campos",
    "Danny Yuvitza Avendaño Cáceres", "Deysi Oropeza", "Diana Enríquez Loayza", "Doris Fabiola Navia", "Douglas Fernando Bruckner Dorado", "Eder Mamani Chambi",
    "Edgar Crespo", "Edgar Gustavo Sánchez Ávila", "Edson Morales Manzano", "Eisela Cuéllar Suárez", "Eliamme Gutiérrez", "Eliana Lizarraga", "Elibeth Rosario Peredo Sossa",
    "Elva Isidora Siles", "Enrique Yure Domic Rivadeneira", "Ernst Udo Drawert", "Esther Mamani", "Ever Valerio Ara Gálvez", "Favio Buitrago Avilés",
    "Federico Moisés Moreno Lijerón", "Fernando Elías Azuga Suárez", "Francisco Centeno", "Franz Dávalos Chileno", "Franz Paredes", "Gabriel Archondo", "Gabriela Huayta",
    "Gabriela Olivera Hidalgo", "Gabriela Rafaela Garrido Aramayo", "Gary Cuéllar Arauz", "Gary Edson Rosales Méndez", "Geidy Romero Justiniano",
    "Geraldine Alexandra Abaroa Iriarte", "Gerardo Daniel Aguilar Hurtado", "Germán Barboza Sanguino", "Germán Jarro Tumiri", "Germán Mercado Ramírez", "Gilberto Ibáñez",
    "Gueisy Shirley Cardona Cuéllar", "Guido Ernesto Mercado Cabral", "Gustavo Rogelio Mena Ugarte", "Héctor Luis Rojas Vaca", "Heidy Daniela Guamán Cabello",
    "Herlan López Saucedo", "Hernán López Arauz", "Hernán Vargas Ayala", "Huber Villca", "Hugo Aldo Viruez Rivero", "Hugo Santa Cruz", "Igor Iturri Stroobandt",
    "Inés Geovana Carreño Rocabado", "Jaime Hamel", "Jaime Martínez", "Jazmín Quiroz", "Jesús Barba Zabala", "Jesús Chávez Barrios", "Jesús Lizandro Paredes Villegas",
    "Joel Miserendino Cuéllar", "Jorge Cerda", "Jorge Nelson Quiroga Rodríguez", "José Antonio Balderrama Torrico", "José Luis Poma", "José María Guarachi",
    "José P. Zubieta", "Juan Carlos Catari", "Juan Carlos Huaranca", "Juan Carlos Molina", "Juan Carlos Peñaranda", "Juan Carlos Siles Terceros", "Julián Quillén Vidoz",
    "Julio César Ríos", "Kantuta Palenque", "Karen Lía Córdova Stroobandt", "Karen Maite Aguilera Villarroel", "Karina Flores", "Kelly Johana Oyola Abrego",
    "Kevin Rivero Mole", "Laura Velarde Ponce de León", "Leny Chávez", "Lilian Minexa García Vásquez", "Loreto Esena Arteaga Sejas de Yabeta", "Luddy Luisa Cuéllar Guzmán",
    "Luis Cornejo", "Luis Cristian Chavarría Zenteno", "Luis Miguel Ortega Barboza", "Luisa Margarita Natalia Palacios Mejía", "Luz Natalia Mercado Callau",
    "Madeleine Tolosa", "Madeleyne Aguilar Andrade", "Maira Rojas Ferrel", "Manuel J. Justiniano", "Marcelino Flores Paco", "Marcelo Arze", "Marcia Mireya Salvatierra Gómez",
    "María Cerro Constantino", "María Rosario Cortez Marupa", "María Teresa Ardaya Cuevas", "María Teresa Melgar Rodríguez", "Mario Machaca Álvarez", "Marisol Jare Isita",
    "Marton Hardy", "Mary Carolina García Lino", "Matías Careaga", "Mauricio Adalid Herrera Hurtado", "Mauricio Andre Ribera Soto", "Mauricio Canedo Navia",
    "Mauricio Torrico Orellana", "Mavis Iriarte Carpio", "Miguel Ángel Aponte", "Miguel Ángel Aragón Burgos", "Miguel Ángel Martínez Díaz", "Miguel Montenegro",
    "Mildred Loreley Céspedes Nogales", "Mirtha Escarlen Velásquez Ramírez", "Moisés Condori Quispe", "Mónica Beatriz San Cristóbal Gonzales", "Nataly Rivero Quintana",
    "Néstor Hugo Aranibar Rojas", "Nicolás Arturo", "Nicole Ávalos", "Noemí Stadler", "Oscar Yaveta", "Oswaldo Maillard", "Oswaldo Palabral Velarde",
    "Pablo Adrián Ortuste Arancibia", "Pablo Butrón", "Patricia Mendoza", "Raúl Rojas Galvis", "Reinaldo Ivan Flores Cuellar", "René Rogelio Cartagena Ibaguari",
    "Richars Dávalos", "Rilver Juan Aguilar Condori", "Roberto Charbel", "Rocío Viraca", "Rodrigo Cortez", "Roger Soto Condori", "Roider Villarroel", "Romina Ríos",
    "Rosario García Martínez", "Rovin Atoyay Daza", "Rubén Layme", "Rubí Oliver Salazar", "Ruddy Carlos Aberari Gonzales", "Rudy Bernabé Alarcón Álvarez", "Ruth Alipaz",
    "Ruth Márquez Flores", "Sandra Heredia", "Sandro Gomezo", "Sara Morales Acosta", "Selva Montellano", "Sergio Israel Molina Jurado", "Sergio Lima",
    "Silvana Avilés Bustamante", "Silvia Llanque", "Sindy Leigue", "Stephanie Torrico Paz", "Suzanne Edwards", "Teresa Camacho", "Tito J. Aguilera",
    "Valeria Mendoza Boyán", "Valeria Rojas", "Vanesa Serrudo Gonzales", "Vincent Vos", "Vivian Ilse Prado Vela de Sotelo", "Walker Bladimir Aguilar",
    "Weimar Rodríguez", "Wendy Buhezo", "Whitney Monje Salazar", "Wilber Maygua", "Wilder Calahuma Arispe", "Wilfredo Gustavo Paredes", "William Ferrufino Cárdenas",
    "Ximena Morales Mamani", "Yanina Inés Inturias", "Yasmani Hurtado", "Yerco Pamuri", "Ylberto Ledezma Marín", "Yuri Josefina Vaca Yucra",
  ],
};

/** «Nada de esto lo hicimos solos» (págs. 30–31). */
export const AGRADECIMIENTOS: GrupoNombres[] = [
  {
    titulo: r("Fundaciones y organizaciones aliadas", "Allied foundations and organizations"),
    nombres: [
      "ABC — American Bird Conservancy", "Acción Andina · Action for Bolivia", "AECID — Agencia Española de Cooperación Internacional para el Desarrollo", "AMB Foundation",
      "Audubon", "Bezos Earth Fund", "Biome Conservation (antes International Conservation Fund of Canada)", "Bird Conservation Fund", "Bird Endowment",
      "BirdLife International", "BP Conservation Programme", "California State University", "CEPA — Conservation des Espèces et des Populations Animales",
      "CEPF — Critical Ecosystem Partnership Fund", "Chicago Zoological Society", "Club 300 Foundation for Bird Protection", "Conserva Aves", "Conservation Confluence",
      "Conservation Leadership Programme", "Cornell University", "COSUDE — Agencia Suiza para el Desarrollo y la Cooperación", "Disney Conservation Fund",
      "EAZA — Parrot Taxon Advisory Group", "ECOAN — Asociación Ecosistemas Andinos", "FAN — Fundación Amigos de la Naturaleza", "Fonds für bedrohte Papageien",
      "For Planet", "Forest Impact Accelerator", "Friends of Barba Azul", "Fundación AVINA", "Fundación Simón I. Patiño", "Future For Nature",
      "Future Generations University", "Gaia Nature Fund", "GFG — Global Forest Generation", "GIZ — Sociedad Alemana para la Cooperación Internacional",
      "Illegal Wildlife Trade Challenge Fund", "Inter-American Institute for Global Change Research", "IUCN — National Committee of the Netherlands",
      "LARSI — Latin American Reserve Stewardship Initiative", "Local South Foundation", "Loro Parque Fundación", "Manomet Conservation Sciences",
      "March Conservation Fund", "MBZ — Mohamed bin Zayed Species Conservation Fund", "Museo de Historia Natural Alcide d'Orbigny",
      "Museo Nacional de Historia Natural de Bolivia", "National Geographic Society", "Naturefund", "NatureServe", "Neotropical Bird Club",
      "Neotropical Birding and Conservation", "Nuttall Ornithological Club", "Ohio State University", "Parrot Society UK", "Pat Palmer Foundation", "Play for Nature",
      "Pontificia Universidad Católica de Chile", "Rädda Regnskogen", "Rainforest Trust", "RSPB — Royal Society for the Protection of Birds", "SCOPE", "Segre Foundation",
      "SEO/BirdLife", "Sir Peter Scott Fund for Conservation Action", "Tareen Filgas Foundation", "The Peregrine Fund", "The Rufford Foundation", "Trillion Trees",
      "USAID — United States Agency for International Development", "Van Tienhoven Foundation", "WCS — Wildlife Conservation Society", "Weeden Foundation",
      "Western Hemisphere Shorebird Reserve Network", "World Land Trust", "World Pheasant Association", "WWF — World Wide Fund for Nature",
      "ZGAP — Zoological Society for the Conservation of Species and Populations", "Zoo Animal of the Year Campaign",
    ],
  },
  {
    titulo: r("Patrocinadores empresariales, zoológicos y parques de fauna", "Corporate sponsors, zoos and wildlife parks"),
    nombres: [
      "ARTIS — Amsterdam Royal Zoo", "Barben Zoo", "Bellewaerde Park", "Bioparc Zoo de Doué la Fontaine", "Bird Bolivia", "Chester Zoo", "Cincinnati Zoo",
      "Cleveland Metroparks Zoo", "Copenhagen Zoo", "Cougar Mountain Zoo", "Dresden Zoo", "Givskud Zoo", "Houston Zoo", "Kansas City Zoo and Aquarium",
      "Kiezebrink International", "Kilverstone Wildlife Charitable Trust", "Les Terres de Nataé", "Sedgwick County Zoo", "Texas Zoo", "Tulsa Zoo", "Vogelpark Marlow",
      "Wuppertal Zoo", "ZOO Atlanta", "Zoo Magdeburg", "Zoofari Parks",
    ],
  },
  {
    titulo: r("Patrocinadores empresariales bolivianos", "Bolivian corporate sponsors"),
    nombres: ["BDP — Banco de Desarrollo Productivo", "Café Paraba", "Laboratorios Bagó de Bolivia S.A."],
  },
  {
    titulo: r("Aliados gubernamentales · Bolivia (ámbito nacional, departamental y municipal)", "Government allies · Bolivia (national, departmental and municipal)"),
    nombres: [
      "Área Natural de Manejo Integrado El Palmar (ANMI El Palmar)", "Dirección General de Biodiversidad", "Dirección General de Gestión y Desarrollo Forestal",
      "Gobierno Autónomo Departamental de Cochabamba", "Gobierno Autónomo Municipal de Apolo", "Gobierno Autónomo Municipal de Cochabamba",
      "Gobierno Autónomo Municipal de Omereque", "Gobierno Autónomo Municipal de Presto", "Gobierno Autónomo Municipal de Quillacollo",
      "Gobierno Autónomo Municipal de Sacaba", "Gobierno Autónomo Municipal de Saipina", "Gobierno Autónomo Municipal de Santa Ana",
      "Gobierno Autónomo Municipal de Santa Rosa", "Gobierno Autónomo Municipal de Sucre", "Gobierno Autónomo Municipal de Tiquipaya",
      "Gobierno Autónomo Municipal de Toro Toro", "Gobierno Autónomo Municipal de Trinidad", "Gobierno Autónomo Municipal de Vinto", "Parque Nacional Torotoro",
      "Parque Nacional Tunari", "PN y ANMI Madidi", "SERNAP — Servicio Nacional de Áreas Protegidas", "TIPNIS — Territorio Indígena y Parque Nacional Isiboro Sécure",
      "Viceministerio de Medio Ambiente, Biodiversidad, Cambios Climáticos y Gestión Forestal",
    ],
  },
  {
    titulo: r("Aliados gubernamentales · Ámbito internacional", "Government allies · International"),
    nombres: [
      "Darwin Initiative", "Embajada del Reino de España en Bolivia", "Environment and Climate Change Canada", "NMBCA — Neotropical Migratory Bird Conservation Act",
      "The British Embassy in La Paz", "USFS — US Forest Service", "USFWS — US Fish & Wildlife Service", "Vlaams Fonds voor Tropisch Bos",
    ],
  },
  {
    titulo: r("Comunidades aliadas", "Partner communities"),
    nombres: [
      "Seis comunidades lecas y quechuas de Apolo", "Comunidad indígena Suyo Suyo", "Comité de Turismo Yuracaré y Secejsamma (TIPNIS)", "San Carlos, Perereta y Amaya",
      "Familias ganaderas del Beni", "Familias vinculadas a la agroforestería del Tunari", "Asociación de Apicultores de Potosí",
    ],
  },
  {
    titulo: r("Instituciones aliadas", "Partner institutions"),
    nombres: [
      "ACEAA", "CIPLA", "Agrecol", "Alianza Eco Ganadera Beni", "AMANDES SRL", "Asociación de Ganaderos Loreto (ASOGALO)", "Asociación de Ganaderos Yacuma (AGAYAC)",
      "Asociación de Jóvenes “Vida Y Naturaleza”", "Asociación de Pescadores, Comercializadores y Piscicultores “Movima”", "Asociación Latidos del Yacuma",
      "Asociación Secejsamma Pilishtü", "BIOTA", "Bolivia Lab", "CENDA", "Centro de Biodiversidad y Genética", "Cerco Verde", "Colegio de Planificadores de Cochabamba",
      "CONDESAN", "CERAÍ", "EcoVoyager", "FAN", "FAUNAGUA", "FCBC", "FEGABENI", "Fundación Codespa", "Fundación Laney Rickman", "Fundación Natura Bolivia",
      "Fundación Noel Kempff Mercado", "Fundación para la Ciencia", "Fundación Patiño", "Gobierno Autónomo Departamental del Beni", "JCI Oriente", "Jucumari Lodge",
      "Legado Natural", "Museo de Historia Natural Alcide d’Orbigny", "Museo Nacional de Historia Natural (MNHN)", "Nueva Economía",
      "Organización no Gubernamental Amazónica", "ORE", "PROYECTO SANAPI", "PROMETA", "RedLAC", "Sadiri Lodge", "SUBO", "Universidad Autónoma del Beni",
      "Universidad Católica Boliviana", "WWF Bolivia", "Yacuma",
    ],
  },
  {
    titulo: r("Donantes individuales", "Individual donors"),
    nombres: [
      "Aidan MacCormick", "Anna Kovich", "Anne Lambert y Tom Welch", "Ben Olewine IV", "Dirk Dekker", "Dorothy y Malcolm Paterson", "Douglas Wilson", "Guy Foulks",
      "Gwen Brewer", "Henrey Robert", "Ivanna Delgadillo Grageda", "John Terborgh", "John Wenger", "Jonathan Franzen", "José Manuel Baudoin Hormaeche", "Kevin Cox",
      "Kia Willner", "Mark y Michelle Mahaffey", "Marshall Reynolds", "Meredee Lloyd", "Michiel Derks", "Naomi Lupka", "Nelo Valdez Tardío", "Patricia Davidson",
      "Paul Suchanek", "Peter Carttar", "Richard Webster", "Rita y George Fenwick", "Robert Ridgely", "Scott Newland", "Sebastian K. Herzog", "Susan Hilliard",
      "Urs Peter", "Walther Esteban Pérez", "Wendy Willis", "Winnie Poon", "Yuval Taylor",
    ],
    nota: r("Y los donantes que prefirieron permanecer en el anonimato.", "And the donors who chose to remain anonymous."),
  },
  {
    titulo: r("Fotógrafos colaboradores", "Contributing photographers"),
    nombres: [
      "Bennett Hennessey", "Daniel Alarcón", "Daniela Aguirre", "Ernst Udo Drawert", "Estefany Quiroz", "Fabián Meijer", "Jhulian Machuca", "Juan Carlos Atienza",
      "Lennart Verheuvel", "Marizol Huarachi", "Martín De Oliva Maya", "Marton Hardy", "Mileniusz Spanowicz", "Paul Jones", "Richard Romero", "Rodrigo W. Soria-Auza",
      "Roland Seitre", "Romeo Rojas", "Rubén Darío Azogue Molina", "Ruth Márquez", "Steffen Reichle", "Teodoro Camacho", "Tjalle Boorsma", "Wendy Willis",
    ],
  },
];

/** Hitos históricos (Informe de 30 años, pág. 2). */
export const HITOS: { anio: string; texto: Rol }[] = [
  { anio: "1992", texto: r("La inquietud inicial.", "The first concern.") },
  { anio: "1993", texto: r("Primera lista de aves de Bolivia e inicio de expediciones e investigaciones sobre la Paraba Barba Azul.", "First list of the birds of Bolivia and the start of expeditions and research on the Blue-throated Macaw.") },
  { anio: "1996", texto: r("Personería jurídica: el nacimiento oficial.", "Legal status: the official birth.") },
  { anio: "2002", texto: r("Nuevo liderazgo, nuevos objetivos.", "New leadership, new goals.") },
  { anio: "2026", texto: r("Cinco paisajes y treinta años de logros en conservación.", "Five landscapes and thirty years of conservation achievements.") },
];
