// Colores en los que se puede poner cada mueble, además del suyo.
export const COLORES = [
  { id: 'crema', nombre: 'Crema', hex: '#f4ead8' },
  { id: 'roble', nombre: 'Roble', hex: '#cfa877' },
  { id: 'nogal', nombre: 'Nogal', hex: '#75492a' },
  { id: 'carbon', nombre: 'Carbón', hex: '#4b4644' },
  { id: 'terracota', nombre: 'Terracota', hex: '#c4694a' },
  { id: 'granate', nombre: 'Granate', hex: '#9c4340' },
  { id: 'mostaza', nombre: 'Mostaza', hex: '#e0ac4b' },
  { id: 'salvia', nombre: 'Salvia', hex: '#93a883' },
  { id: 'bosque', nombre: 'Verde bosque', hex: '#4f7057' },
  { id: 'azul', nombre: 'Azul claro', hex: '#86adbb' },
  { id: 'noche', nombre: 'Azul noche', hex: '#456079' },
  { id: 'lila', nombre: 'Lila', hex: '#a78db3' },
  { id: 'rosa', nombre: 'Rosa', hex: '#e2a69d' }
];

// El tono de cada modelo que cambia con el color elegido. Los muebles que no salen aquí tienen un solo color.
const TONOS = {
  '#d3a673': [
    'lampara-pie', 'estanteria-baja', 'mesita-cafe', 'tele-plana', 'recibidor', 'radio-antigua',
    'cafetera-cozy', 'estante-especias', 'taburete-alto', 'carrito-cocina', 'mesa-comedor', 'mesa-redonda',
    'silla-comedor', 'carrito-bebidas', 'botellero', 'lavabo', 'estante-toallas', 'taburete-bano',
    'mesita-noche', 'mesita-redonda', 'lampara-luna', 'atrapasuenos', 'maquina-escribir', 'pizarra-notas',
    'escritorio', 'caballete', 'impresora', 'reloj-arena', 'libreria-escalera', 'mesa-ajedrez',
    'consola-juegos', 'estante-limpieza', 'tumbona', 'mesa-jardin', 'silla-jardin', 'banco-jardin', 'columpio',
    'jacuzzi', 'rosal', 'huerto', 'repisa', 'repisa-plantas', 'cuadro-abstracto', 'laminas-botanicas',
    'marcos', 'arpa', 'equipo-musica', 'estante-vinilos', 'cuadro-notas', 'mesa-cristal', 'colgador-sartenes',
    'bano-japones', 'estante-bano', 'mesa-dibujo', 'estante-cubos', 'cuadro-mar', 'ajolote',
    'juguetes-mascota'
  ],
  '#a06a3c': [
    'piano-pared', 'tocadiscos-vinilo', 'chimenea-lena', 'mecedora', 'aparador', 'vitrina', 'baul-tesoros',
    'litera', 'comoda', 'espejo-pie', 'perchero', 'ordenador', 'maquina-coser', 'globo-terraqueo',
    'estanteria-libros', 'mesa-lectura', 'atril', 'espalderas', 'billar', 'futbolin', 'acuario-peces',
    'cuadro-paisaje', 'reloj-cuco', 'reloj-pared', 'atril-partituras', 'bongos', 'xilofono', 'reloj-pie',
    'mesa-rustica', 'carrito-libros', 'mesa-cartas'
  ],
  '#c4694a': [
    'alfombra-tejida', 'cama-acogedora', 'bici-estatica', 'banco-pesas', 'saco-boxeo', 'maquina-chicles',
    'barbacoa', 'limonero', 'macetas-hierbas', 'postes-luces', 'planta-monstera', 'cactus', 'helecho',
    'cojines-suelo', 'bateria', 'guitarra-electrica', 'microfono', 'acordeon', 'taburete-piano',
    'tarro-galletas', 'silla-gaming', 'cuerda-comba', 'puf-pera', 'tobogan', 'gnomo', 'girasoles', 'pinguino',
    'tunel-gato'
  ],
  '#93a883': [
    'ventilador', 'fregadero', 'encimera', 'mueble-microondas', 'armario-cocina', 'silla-tapizada',
    'alfombra-bano', 'banqueta-cama', 'archivador', 'taquilla', 'tendedero', 'regadera', 'lampara-mesa',
    'cama-mascota', 'rascador', 'horno-columna', 'banco-comedor', 'cama-suelo', 'rincon-lectura',
    'invernadero', 'bicicleta', 'loro'
  ],
  '#7ea3b0': [
    'isla-cocina', 'lavabo-doble', 'cama-individual', 'silla-oficina', 'pesas-rusas', 'pelota-yoga',
    'tabla-planchar', 'fregona', 'casa-pajaros', 'bonsai-calma', 'jarron', 'armario-bano', 'telescopio',
    'remo', 'aire-hockey', 'armario-escobas', 'cama-elastica', 'hamster', 'comedero'
  ],
  '#f6ead3': [
    'alfombra-rayas', 'cocina-gas', 'vitro', 'armario-ropa', 'lampara-setas', 'planta-serpiente', 'velas',
    'tapiz', 'mesa-desayuno', 'silla-mimbre', 'zapatero', 'mueble-colada', 'sofa-exterior', 'olivo'
  ],
  '#6f4425': [
    'bodegon', 'estanteria-alta', 'libreria-grande', 'mapa-mundi', 'biombo', 'cuadro-gato', 'discos-oro',
    'cuadro-luna'
  ],
  '#dc9170': ['tele-retro', 'puf-cozy', 'toallero', 'sombrilla', 'mantel-picnic', 'hamaca', 'caseta-perro'],
  '#e6b5a8': [
    'bascula', 'tocador', 'cesto-lavanderia', 'chaise-longue', 'cama-dosel', 'alfombra-corazon',
    'espejo-ondas'
  ],
  '#d9ab52': ['lampara-arco', 'espejo-bano', 'planta-colgante-pie', 'lampara-lectura', 'lampara-lava', 'espejo-sol'],
  '#fbf6ec': ['lavavajillas', 'banera', 'vater', 'fuente-agua', 'lavadora'],
  '#94697b': ['esterilla', 'arcade', 'teclado', 'steps-aerobic', 'pinball'],
  '#e0ac4b': ['silla-lectura', 'tapete-redondo', 'ukelele', 'alfombra-sol'],
  '#7a906c': ['sofa-mullido', 'tortuga'],
  '#bcc0be': ['campana', 'cubo-basura'],
  '#403a36': ['cinta-correr', 'mancuernas'],
  '#e6b450': ['saxofon', 'trompeta'],
  '#2a201b': ['piano-cola', 'alfombra-piano'],
  '#c98a4b': ['violin', 'violonchelo'],
  '#e2b57c': ['guitarra-acustica'],
  '#e7d6b8': ['sofa-esquinero'],
  '#e9e1d3': ['mesa-auxiliar'],
  '#5b8a5c': ['arbol-navidad'],
  '#a9c0a4': ['nevera'],
  '#a9c6c4': ['ducha'],
  '#b98c55': ['cesto-ropa'],
  '#fff8ec': ['alfombra-nube'],
  '#c99b66': ['corcho'],
  '#467348': ['sillon-orejero'],
  '#e4dccd': ['busto'],
  '#5b8795': ['ping-pong'],
  '#dfe5dc': ['secadora'],
  '#cfa671': ['silla-colgante'],
  '#e4dac8': ['piscina'],
  '#b9b0a2': ['fuente'],
  '#4a423d': ['farol'],
  '#cf9d6c': ['peluche-companero'],
  '#d99a5c': ['gato'],
  '#c89a6a': ['perro'],
  '#ffb3a0': ['neon-corazon'],
  '#ffd9a0': ['neon-nota'],
  '#9a5a34': ['sofa-chester'],
  '#d8c3a5': ['conejo']
};

const TINTES = Object.fromEntries(Object.entries(TONOS).flatMap(([hex, tipos]) => tipos.map((tipo) => [tipo, hex])));

// El color de serie de un mueble; sin él, el mueble no cambia de color
export const colorDeSerie = (tipo) => TINTES[tipo];

// Los animales solo cambian a colores de animal
const PELAJES = ['crema', 'roble', 'nogal', 'carbon'];
const CON_PELAJE = ['gato', 'perro', 'conejo'];

export const coloresDe = (tipo) => {
  if (!TINTES[tipo]) return [];
  return CON_PELAJE.includes(tipo) ? COLORES.filter((c) => PELAJES.includes(c.id)) : COLORES;
};

export const colorPorId = (id) => COLORES.find((c) => c.id === id);
