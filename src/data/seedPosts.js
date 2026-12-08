import { createLeonidaPlaceholder } from '../utils/imageUtils';

export const SEED_POSTS = [
  {
    id: 'post-vice-jewelry',
    title: 'Joyería "Ocean Crest" — Acceso Nocturno a la Caja Fuerte Trasera',
    category: 'Joyerías y Cajas Fuertes',
    region: 'Vice City',
    coordinates: 'Ocean Beach · Sector Sur (Av. Washington)',
    mapX: 85.2,
    mapY: 49.5,
    difficulty: 'Alto',
    author: 'ValeriaVC',
    createdAt: '2026-12-06T22:15:00Z',
    isSpoiler: false,
    upvotes: 148,
    imageUrl: '/seed/vice-jewelry.jpg',
    description:
      'Entre las 01:00 y las 03:30 AM, el guardia nocturno sale al callejón trasero a fumar durante exactamente 90 segundos. Si subes por el conducto de aire acondicionado del edificio contiguo, puedes desactivar el panel láser antes de abrir la caja fuerte.',
    instructions:
      '1. Llega a Ocean Beach pasada la 01:00 AM y estaciona un vehículo rápido en el callejón paralelo para escapar hacia la autopista.\n2. Usa el gancho o trepa por los contenedores metálicos detrás del restaurante de neón azul.\n3. Neutraliza la caja de fusibles en la azotea para apagar las cámaras durante 2 minutos.\n4. En la oficina trasera encontrarás una caja fuerte empotrada tras el cuadro Art Déco: el botín ronda los $42,000 en relojes y diamantes sin activar 4 estrellas si sales en sigilo.',
    comments: [
      {
        id: 'c-101',
        author: 'TommyV_99',
        text: '¡Confirmadísimo! Si llevas inhibidor de señal en el bolsillo, te da 40 segundos extra antes de que salte la alarma silenciosa.',
        createdAt: '2026-12-07T02:40:00Z',
      },
      {
        id: 'c-102',
        author: 'LuciaRunner',
        text: 'Ojo con las patrullas en Ocean Drive los viernes por la noche, hay el doble de tráfico policial.',
        createdAt: '2026-12-07T14:10:00Z',
      },
    ],
  },
  {
    id: 'post-keys-supercar',
    title: 'Grotti Cheetah "Sunset Chrome" Gratis en el Muelle de los Cayos',
    category: 'Autos Raros',
    region: 'Leonida Keys',
    coordinates: 'Cayo Bahía Honda · Embarcadero Este',
    mapX: 56.5,
    mapY: 85.2,
    difficulty: 'Bajo',
    author: 'DriftKing_MIA',
    createdAt: '2026-12-05T18:45:00Z',
    isSpoiler: false,
    upvotes: 214,
    imageUrl: '/seed/keys-supercar.jpg',
    description:
      'Aparece estacionado al atardecer con una pintura cromada naranja-rosa exclusiva que no se vende en los talleres de Vice City. Solo aparece si te acercas conduciendo un deportivo clásico.',
    instructions:
      '1. Dirígete al puente largo de Leonida Keys entre las 17:30 y las 19:00 (hora del juego) mientras el cielo toma tonos magenta.\n2. Desvíate hacia el muelle de madera cerca del bar de pescadores.\n3. El dueño estará hablando por teléfono en la punta del muelle: puedes forzar la cerradura sin que nadie te vea si usas el ganzúa electrónico.\n4. Llévalo directo a tu garaje para desbloquear permanentemente su acabado "Atardecer Cromado".',
    comments: [
      {
        id: 'c-201',
        author: 'NeonRider',
        text: 'Me apareció al segundo intento llegando con un Infernus clásico. El sonido del motor V12 es una locura.',
        createdAt: '2026-12-06T11:20:00Z',
      },
    ],
  },
  {
    id: 'post-gellhorn-atm',
    title: 'Cajero Remolcable Blindado en la Gasolinera Abandonada',
    category: 'Dinero y Cajeros',
    region: 'Port Gellhorn',
    coordinates: 'Ruta Industrial 27 · Callejón de Empeños',
    mapX: 28.4,
    mapY: 35.6,
    difficulty: 'Medio',
    author: 'GellhornOutlaw',
    createdAt: '2026-12-04T20:10:00Z',
    isSpoiler: false,
    upvotes: 132,
    imageUrl: '/seed/gellhorn-atm.jpg',
    description:
      'A diferencia de los cajeros de Vice City que están soldados al hormigón, este módulo exterior está mal anclado y puede arrancarse con una camioneta 4x4 y cadenas de remolque.',
    instructions:
      '1. Consigue una camioneta pesada con gancho trasero (la Bison modificada de los talleres de Port Gellhorn funciona perfecto).\n2. Engancha la cadena al cajero iluminado en cian junto a la tienda de empeños.\n3. Acelera a fondo en línea recta para arrancarlo de la base; tendrás 2 estrellas de búsqueda inmediatas.\n4. Arrástralo hasta el desguace al norte del puerto para abrirlo con soplete y cobrar entre $12,500 y $18,000 en efectivo.',
    comments: [
      {
        id: 'c-301',
        author: 'ChimaGamer',
        text: 'Tip: si pasas por los túneles de carga del puerto pierdes a la policía rapidísimo sin soltar el cajero.',
        createdAt: '2026-12-05T09:15:00Z',
      },
    ],
  },
  {
    id: 'post-grassrivers-mission',
    title: 'Misión Secundaria Oculta: "El Contrabandista de los Pantanos"',
    category: 'Misiones Secundarias',
    region: 'Grassrivers',
    coordinates: 'Ciénaga Oeste · Palafito del Farol Naranja',
    mapX: 44.5,
    mapY: 67.8,
    difficulty: 'Medio',
    author: 'SwampFox_ES',
    createdAt: '2026-12-03T16:30:00Z',
    isSpoiler: false,
    upvotes: 96,
    imageUrl: '/seed/grassrivers-airboat.jpg',
    description:
      'Un encuentro aleatorio que no aparece en el mapa principal hasta que apagas los faros de tu hidrodeslizador cerca de la cabaña sobre pilotes al caer la niebla.',
    instructions:
      '1. Alquila o roba un hidrodeslizador (airboat) en el embarcadero sur de Grassrivers.\n2. Navega hacia el interior del pantano después de las 20:00 cuando haya niebla espesa.\n3. Busca una cabaña iluminada por un único farol naranja colgante y apaga el motor al acercarte.\n4. Al hablar con el viejo contrabandista desbloquearás una cadena de 3 entregas nocturnas con recompensa de $35,000 y un hidrodeslizador blindado.',
    comments: [
      {
        id: 'c-401',
        author: 'CaimanHunter',
        text: 'Cuidado al bajar del bote, hay caimanes enormes justo debajo de la pasarela de madera.',
        createdAt: '2026-12-04T00:05:00Z',
      },
    ],
  },
  {
    id: 'post-kalaga-easter-egg',
    title: 'El Monolito Neón de Mount Kalaga y las Coordenadas Secretas',
    category: 'Easter Eggs',
    region: 'Mount Kalaga',
    coordinates: 'Cumbre Norte · Claro de los Pinos (03:00 AM)',
    mapX: 49.2,
    mapY: 19.0,
    difficulty: 'Bajo',
    author: 'MisteriosLeonida',
    createdAt: '2026-12-07T04:00:00Z',
    isSpoiler: true,
    upvotes: 189,
    imageUrl: '/seed/kalaga-easter-egg.jpg',
    description:
      'SPOILER DE HISTORIA Y LORE: En lo alto de Mount Kalaga, durante noches de tormenta eléctrica a las 03:00 AM, una estructura tallada comienza a emitir glifos en cian y magenta que conectan con el viejo mural del Monte Chiliad.',
    instructions:
      '1. Sube al sendero norte de Mount Kalaga en moto de cross o helicóptero antes de las 02:45 AM.\n2. Espera en el claro rodeado de pinos altos cuando el cielo esté nublado o con lluvia.\n3. Al sonar las 03:00 AM en el reloj del móvil, los símbolos del monolito se iluminan y puedes escanearlos con la cámara del teléfono.\n4. Desbloquea una frecuencia de radio oculta con transmisiones cifradas sobre un búnker sumergido al sur de Leonida Keys.',
    comments: [
      {
        id: 'c-501',
        author: 'ChiliadBeliever',
        text: '¡No puedo creer que hayan conectado esto con el misterio clásico! Me puso la piel de gallina cuando empezó a sonar la estática en la radio.',
        createdAt: '2026-12-07T19:45:00Z',
      },
    ],
  },
  {
    id: 'post-ambrosia-vault',
    title: 'Golpe al Depósito Blindado de la Refinería de Ambrosia',
    category: 'Bancos y Robos',
    region: 'Ambrosia',
    coordinates: 'Complejo Azucarero Sur · Muelle de Carga 4',
    mapX: 55.4,
    mapY: 35.2,
    difficulty: 'Extremo',
    author: 'HeistMaster_Latam',
    createdAt: '2026-12-02T23:50:00Z',
    isSpoiler: false,
    upvotes: 164,
    imageUrl: '/seed/ambrosia-vault.jpg',
    description:
      'Todos los martes del juego, un convoy blindado descarga la nómina semanal en el almacén de la refinería. Si interceptas la tarjeta magnética del capataz, puedes vaciar la cámara acorazada antes de que lleguen los refuerzos tácticos.',
    instructions:
      '1. Equipa chaleco pesado, cargas térmicas y al menos un rifle con silenciador.\n2. Vigila el muelle de carga 4 desde la pasarela elevada al atardecer hasta que entre el furgón blindado.\n3. Corta la energía del portón principal para aislar a los guardias exteriores y toma la tarjeta del supervisor.\n4. Abre la compuerta de acero y recoge las bolsas de efectivo; usa las vías del tren detrás de la refinería para escapar del helicóptero policial.',
    comments: [
      {
        id: 'c-601',
        author: 'JasonTactics',
        text: 'El golpe más intenso fuera de las misiones principales. Escapar por las vías del tren con una moto rápida es clave.',
        createdAt: '2026-12-03T13:22:00Z',
      },
    ],
  },
  {
    id: 'post-vice-golden-weapon',
    title: 'Escopeta Recortada "Vice Gold" en el Refugio Subterráneo',
    category: 'Armas Únicas',
    region: 'Vice City',
    coordinates: 'Little Cuba · Sótano del Club Retro',
    mapX: 70.5,
    mapY: 52.8,
    difficulty: 'Alto',
    author: 'ArmeroVice',
    createdAt: '2026-12-01T15:20:00Z',
    isSpoiler: true,
    upvotes: 117,
    imageUrl: createLeonidaPlaceholder('Escopeta "Vice Gold"', 'Vice City', '#facc15'),
    description:
      'SPOILER DE COLECCIONABLE: Tras completar el primer contrato de banda en Little Cuba, se abre una trampilla oculta detrás de la barra del club que guarda una escopeta recortada bañada en oro con grabados de palmeras.',
    instructions:
      '1. Entra al club nocturno abandonado de Little Cuba después de completar el encargo "Noche de Neón".\n2. Detrás de la barra principal interactúa con el interruptor escondido bajo la caja registradora.\n3. Baja al refugio y abre el maletín metálico junto a los planos de la ciudad.\n4. El arma incluye recarga rápida y munición incendiaria exclusiva que no se compra en Ammu-Nation.',
    comments: [],
  },
];
