// Habitaciones de la casa. Las que tienen precio se desbloquean con granitos.
// `planta` es su sitio en el plano de la casa, en metros: esquina del fondo a la izquierda, ancho y fondo, con las
// paredes incluidas. `ventanas` son las de cada pared (fondo, izquierda, derecha y frente), con su sitio a lo ancho.
// El salón mide lo de siempre para que lo ya colocado siga en su sitio.
export const HABITACIONES = [
  { id: 'salon', nombre: 'Salón', articulo: 'el', precio: 0, zona: 'salon', suelo: 'suelo-roble', pared: 'pared-ramitas', planta: [-20, -16.2, 10.6, 10.6], ventanas: [[2.9], [-2.6]] },
  { id: 'cocina', nombre: 'Cocina', articulo: 'la', precio: 0, zona: 'cocina', suelo: 'suelo-damero', pared: 'pared-azulejo-verde', planta: [-1.4, -12.8, 8.4, 7.2], ventanas: [[0]] },
  { id: 'comedor', nombre: 'Comedor', articulo: 'el', precio: 0, zona: 'comedor', suelo: 'suelo-espiga', pared: 'pared-rayas', planta: [-9.4, -14.2, 8, 8.6], ventanas: [[0]] },
  { id: 'pasillo', nombre: 'Pasillo', articulo: 'el', precio: 0, zona: 'decoracion', suelo: 'suelo-roble', pared: 'pared-crema', planta: [-13.5, -5.6, 16.5, 3.2] },
  { id: 'bano', nombre: 'Baño', articulo: 'el', precio: 0, zona: 'bano', suelo: 'suelo-baldosa', pared: 'pared-azulejo-blanco', planta: [-13.5, -2.4, 7.1, 6.2], ventanas: [[], [0]] },
  { id: 'dormitorio', nombre: 'Dormitorio', articulo: 'el', precio: 0, zona: 'dormitorio', suelo: 'suelo-moqueta', pared: 'pared-rosa', planta: [-6.4, -2.4, 9.4, 8.4] },
  { id: 'lavadero', nombre: 'Lavadero', articulo: 'el', precio: 140, zona: 'lavadero', suelo: 'suelo-hidraulico', pared: 'pared-azul', planta: [7, -11.2, 5.4, 5.6], ventanas: [[0]] },
  { id: 'musica', nombre: 'Sala de música', articulo: 'la', precio: 280, zona: 'musica', suelo: 'suelo-nogal', pared: 'pared-pentagrama', planta: [12.4, -13.4, 7, 7.8], ventanas: [[-1.6], [], [0.6]] },
  { id: 'estudio', nombre: 'Estudio', articulo: 'el', precio: 180, zona: 'estudio', suelo: 'suelo-roble', pared: 'pared-salvia', planta: [3, -5.6, 7.8, 6.6] },
  {
    id: 'terraza', nombre: 'Terraza', articulo: 'la', precio: 200, zona: 'exterior', exterior: true, suelo: 'suelo-tarima', pared: 'valla-barandilla',
    planta: [-6.4, 6, 9.4, 6.4], fachada: [-6.4, 3]
  },
  { id: 'biblioteca', nombre: 'Biblioteca', articulo: 'la', precio: 220, zona: 'biblioteca', suelo: 'suelo-nogal', pared: 'pared-madera', planta: [3, 1, 7.8, 7.4], ventanas: [[], [], [2]] },
  { id: 'gimnasio', nombre: 'Gimnasio', articulo: 'el', precio: 260, zona: 'gimnasio', suelo: 'suelo-goma', pared: 'pared-crema', planta: [3, 8.4, 9.4, 7.8], ventanas: [[], [], [0]] },
  { id: 'juegos', nombre: 'Sala de juegos', articulo: 'la', precio: 300, zona: 'juegos', suelo: 'suelo-moqueta-azul', pared: 'pared-estrellas', planta: [10.8, -5.6, 9.2, 8.8], ventanas: [[], [], [0]] },
  {
    id: 'jardin', nombre: 'Jardín', articulo: 'el', precio: 320, zona: 'exterior', exterior: true, suelo: 'suelo-cesped', pared: 'valla-blanca',
    planta: [-20, 3.8, 13.6, 12.4], fachada: [-13.5, -6.4]
  }
];

// Por dónde se pasa de una habitación a otra: el tipo de paso, las dos habitaciones y su sitio a lo largo de la
// pared que comparten
const PASOS = [
  ['arco', 'salon', 'comedor', -9.6],
  ['arco', 'comedor', 'cocina', -9],
  ['puerta', 'salon', 'pasillo', -11.4],
  ['puerta', 'comedor', 'pasillo', -5.4],
  ['puerta', 'pasillo', 'bano', -10],
  ['puerta', 'pasillo', 'dormitorio', -1.8],
  ['puerta', 'pasillo', 'estudio', -4],
  ['puerta', 'cocina', 'lavadero', -8.4],
  ['puerta', 'estudio', 'biblioteca', 6.2],
  ['puerta', 'estudio', 'juegos', -2.2],
  ['puerta', 'musica', 'juegos', 17.2],
  ['cristalera', 'dormitorio', 'terraza', -1.7],
  ['puerta', 'terraza', 'gimnasio', 10.4],
  ['cancela', 'jardin', 'terraza', 9.4]
];

const GROSOR = 0.3;
// Las cuatro paredes: hacia dónde miran, a qué lado están y si su ancho crece o mengua con la x o la z
const LADOS = [
  { eje: 'z', lado: -1, rot: 0, sentido: 1 },
  { eje: 'x', lado: -1, rot: Math.PI / 2, sentido: -1 },
  { eje: 'x', lado: 1, rot: -Math.PI / 2, sentido: 1 },
  { eje: 'z', lado: 1, rot: Math.PI, sentido: -1 }
];

export function plantaDe(id) {
  const [x0, z0, ancho, fondo] = habitacion(id).planta;
  return { x0, z0, x1: x0 + ancho, z1: z0 + fondo, x: x0 + ancho / 2, z: z0 + fondo / 2, ancho, fondo };
}

const cerca = (a, b) => Math.abs(a - b) < 0.01;

// Las paredes de una habitación, con medidas desde su centro. `desde` y `hasta` son su ancho mirándola de frente,
// y ahí van también sus huecos: [tipo, sitio]
function crearParedes({ id, ventanas = [], exterior, fachada }) {
  const p = plantaDe(id);
  return LADOS.flatMap(({ eje, lado, rot, sentido }, i) => {
    const largo = eje === 'z' ? p.ancho : p.fondo;
    const otro = eje === 'z' ? 'x' : 'z';
    const borde = p[`${eje}${lado < 0 ? 0 : 1}`];
    const aLoAncho = (v) => (v - p[otro]) * sentido;
    const enfrente = (idOtra) => cerca(plantaDe(idOtra)[`${eje}${lado < 0 ? 1 : 0}`], borde);
    const huecos = [
      ...(ventanas[i] ?? []).map((d) => ['ventana', d]),
      ...PASOS.flatMap(([tipo, a, b, sitio]) => {
        const idOtra = a === id ? b : b === id && a;
        return idOtra && enfrente(idOtra) ? [[tipo, aLoAncho(sitio)]] : [];
      })
    ];
    if (id === 'pasillo' && i === 1) huecos.push(['entrada', 0]);
    // La que da a otra habitación se deja más baja al ver la casa entera, para no tapar lo que hay detrás
    const interior = HABITACIONES.some((h) => {
      const q = plantaDe(h.id);
      return h.id !== id && enfrente(h.id) && q[`${otro}0`] < p[`${otro}1`] - 0.01 && q[`${otro}1`] > p[`${otro}0`] + 0.01;
    });
    const pared = { eje, en: lado * ((eje === 'z' ? p.fondo : p.ancho) / 2 - GROSOR), rot, sentido, interior };
    const medio = largo / 2;
    if (!exterior) return [{ ...pared, desde: -medio + GROSOR, hasta: medio - GROSOR, huecos, valla: false }];
    if (i > 0) return [{ ...pared, desde: -medio, hasta: medio, huecos, valla: true }];
    // Al fondo está la casa, y donde no llega sigue la valla
    const [a, b] = fachada.map(aLoAncho);
    return [
      { ...pared, desde: a, hasta: b, huecos, valla: false },
      ...[[-medio, a], [b, medio]].filter(([c, d]) => d - c > 0.1).map(([desde, hasta]) => ({ ...pared, desde, hasta, huecos: [], valla: true }))
    ];
  });
}

const paredes = new Map();
export function paredesDe(id) {
  if (!paredes.has(id)) paredes.set(id, crearParedes(habitacion(id)));
  return paredes.get(id);
}

export const habitacion = (id) => HABITACIONES.find((h) => h.id === id) || HABITACIONES[0];

// «la cocina», «el salón»
export const llamada = ({ articulo, nombre }) => `${articulo} ${nombre.toLowerCase()}`;

export const ZONAS = [
  { id: 'salon', nombre: 'Salón' },
  { id: 'cocina', nombre: 'Cocina' },
  { id: 'comedor', nombre: 'Comedor' },
  { id: 'bano', nombre: 'Baño' },
  { id: 'dormitorio', nombre: 'Dormitorio' },
  { id: 'decoracion', nombre: 'Decoración' },
  { id: 'mascotas', nombre: 'Mascotas' },
  { id: 'lavadero', nombre: 'Lavadero' },
  { id: 'estudio', nombre: 'Estudio' },
  { id: 'exterior', nombre: 'Terraza y jardín' },
  { id: 'biblioteca', nombre: 'Biblioteca' },
  { id: 'gimnasio', nombre: 'Gimnasio' },
  { id: 'juegos', nombre: 'Juegos' },
  { id: 'musica', nombre: 'Música' }
];

// Los dibujos están en src/components/dibujosCasa.js con el mismo id.
export const SUELOS = [
  { id: 'suelo-roble', nombre: 'Roble', precio: 40 },
  { id: 'suelo-nogal', nombre: 'Nogal', precio: 45 },
  { id: 'suelo-espiga', nombre: 'Espiga', precio: 60 },
  { id: 'suelo-baldosa', nombre: 'Baldosa clara', precio: 40 },
  { id: 'suelo-damero', nombre: 'Damero', precio: 50 },
  { id: 'suelo-hidraulico', nombre: 'Hidráulico', precio: 65 },
  { id: 'suelo-terracota', nombre: 'Barro cocido', precio: 45 },
  { id: 'suelo-marmol', nombre: 'Mármol', precio: 80 },
  { id: 'suelo-terrazo', nombre: 'Terrazo', precio: 55 },
  { id: 'suelo-moqueta', nombre: 'Moqueta crema', precio: 40 },
  { id: 'suelo-moqueta-azul', nombre: 'Moqueta azul', precio: 40 },
  { id: 'suelo-goma', nombre: 'Goma de gimnasio', precio: 40 },
  { id: 'suelo-tablero', nombre: 'Tarima rosa', precio: 45 },
  { id: 'suelo-moqueta-vino', nombre: 'Moqueta granate', precio: 40 },
  { id: 'suelo-cemento', nombre: 'Cemento pulido', precio: 40 },
  { id: 'suelo-tarima', nombre: 'Tarima exterior', precio: 45, exterior: true },
  { id: 'suelo-cesped', nombre: 'Césped', precio: 45, exterior: true },
  { id: 'suelo-piedra', nombre: 'Losas de piedra', precio: 55, exterior: true },
  { id: 'suelo-ladrillo', nombre: 'Ladrillo', precio: 50, exterior: true },
  { id: 'suelo-arena', nombre: 'Arena', precio: 40, exterior: true }
];

export const PAREDES_CASA = [
  { id: 'pared-ramitas', nombre: 'Ramitas', precio: 45 },
  { id: 'pared-crema', nombre: 'Crema', precio: 30 },
  { id: 'pared-salvia', nombre: 'Salvia', precio: 30 },
  { id: 'pared-azul', nombre: 'Azul grisáceo', precio: 30 },
  { id: 'pared-terracota', nombre: 'Terracota', precio: 30 },
  { id: 'pared-rosa', nombre: 'Rosa empolvado', precio: 30 },
  { id: 'pared-rayas', nombre: 'Rayas', precio: 45 },
  { id: 'pared-lunares', nombre: 'Lunares', precio: 45 },
  { id: 'pared-flores', nombre: 'Flores', precio: 55 },
  { id: 'pared-selva', nombre: 'Hojas grandes', precio: 60 },
  { id: 'pared-estrellas', nombre: 'Noche estrellada', precio: 60 },
  { id: 'pared-azulejo-blanco', nombre: 'Azulejo blanco', precio: 50 },
  { id: 'pared-azulejo-verde', nombre: 'Azulejo verde', precio: 50 },
  { id: 'pared-pentagrama', nombre: 'Pentagrama', precio: 55 },
  { id: 'pared-acustica', nombre: 'Paneles acústicos', precio: 60 },
  { id: 'pared-cuadros', nombre: 'Cuadritos', precio: 45 },
  { id: 'pared-nubes', nombre: 'Nubes', precio: 55 },
  { id: 'pared-ladrillo', nombre: 'Ladrillo visto', precio: 65 },
  { id: 'pared-madera', nombre: 'Paneles de madera', precio: 70 },
  { id: 'valla-blanca', nombre: 'Valla blanca', precio: 45, exterior: true },
  { id: 'valla-barandilla', nombre: 'Barandilla', precio: 45, exterior: true },
  { id: 'valla-listones', nombre: 'Listones de madera', precio: 50, exterior: true },
  { id: 'valla-seto', nombre: 'Seto', precio: 60, exterior: true },
  { id: 'valla-piedra', nombre: 'Murete de piedra', precio: 60, exterior: true }
];

export const ESTILOS = [...SUELOS, ...PAREDES_CASA];
