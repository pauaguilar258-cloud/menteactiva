// Habitaciones de la casa. Las que tienen precio se desbloquean con granitos.
// `huecos` son las ventanas y puertas de cada pared: fondo, izquierda, derecha y frente, con su sitio a lo ancho.
const VENTANAS = [['ventana', 2.9], ['ventana', -2.6], ['ventana', 0], ['puerta', 2.4]];

export const HABITACIONES = [
  { id: 'salon', nombre: 'Salón', articulo: 'el', precio: 0, zona: 'salon', suelo: 'suelo-roble', pared: 'pared-ramitas', huecos: VENTANAS },
  {
    id: 'cocina', nombre: 'Cocina', articulo: 'la', precio: 0, zona: 'cocina', suelo: 'suelo-damero', pared: 'pared-azulejo-verde',
    huecos: [null, ['ventana', 1.6], ['ventana', -1.8], ['puerta', -2.6]]
  },
  {
    id: 'comedor', nombre: 'Comedor', articulo: 'el', precio: 0, zona: 'comedor', suelo: 'suelo-espiga', pared: 'pared-rayas',
    huecos: [['ventana', -2.4], ['ventana', 0], null, ['puerta', 0]]
  },
  {
    id: 'bano', nombre: 'Baño', articulo: 'el', precio: 0, zona: 'bano', suelo: 'suelo-baldosa', pared: 'pared-azulejo-blanco',
    huecos: [null, ['ventana', 2.4], null, ['puerta', 2.8]]
  },
  {
    id: 'dormitorio', nombre: 'Dormitorio', articulo: 'el', precio: 0, zona: 'dormitorio', suelo: 'suelo-moqueta', pared: 'pared-rosa',
    huecos: [null, ['ventana', 0], ['ventana', 1.8], ['puerta', -2.6]]
  },
  {
    id: 'lavadero', nombre: 'Lavadero', articulo: 'el', precio: 140, zona: 'lavadero', suelo: 'suelo-hidraulico', pared: 'pared-azul',
    huecos: [['ventana', 2.6], null, null, ['puerta', 0]]
  },
  {
    id: 'estudio', nombre: 'Estudio', articulo: 'el', precio: 180, zona: 'estudio', suelo: 'suelo-roble', pared: 'pared-salvia',
    huecos: [['ventana', 0], ['ventana', -2.6], null, ['puerta', 2.6]]
  },
  {
    id: 'terraza', nombre: 'Terraza', articulo: 'la', precio: 200, zona: 'exterior', exterior: true, suelo: 'suelo-tarima', pared: 'valla-barandilla',
    huecos: [['cristalera', 0], null, null, null]
  },
  {
    id: 'biblioteca', nombre: 'Biblioteca', articulo: 'la', precio: 220, zona: 'biblioteca', suelo: 'suelo-nogal', pared: 'pared-madera',
    huecos: [null, ['ventana', 0], null, ['puerta', 0]]
  },
  {
    id: 'gimnasio', nombre: 'Gimnasio', articulo: 'el', precio: 260, zona: 'gimnasio', suelo: 'suelo-goma', pared: 'pared-crema',
    huecos: [null, ['ventana', -2.4], ['ventana', 2.4], ['puerta', -2.6]]
  },
  {
    id: 'juegos', nombre: 'Sala de juegos', articulo: 'la', precio: 300, zona: 'juegos', suelo: 'suelo-moqueta-azul', pared: 'pared-estrellas',
    huecos: [null, ['ventana', 2.6], null, ['puerta', 2.6]]
  },
  {
    id: 'jardin', nombre: 'Jardín', articulo: 'el', precio: 320, zona: 'exterior', exterior: true, suelo: 'suelo-cesped', pared: 'valla-blanca',
    huecos: [['cristalera', -2.6], null, null, null]
  }
];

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
  { id: 'lavadero', nombre: 'Lavadero' },
  { id: 'estudio', nombre: 'Estudio' },
  { id: 'exterior', nombre: 'Terraza y jardín' },
  { id: 'biblioteca', nombre: 'Biblioteca' },
  { id: 'gimnasio', nombre: 'Gimnasio' },
  { id: 'juegos', nombre: 'Juegos' }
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
  { id: 'pared-ladrillo', nombre: 'Ladrillo visto', precio: 65 },
  { id: 'pared-madera', nombre: 'Paneles de madera', precio: 70 },
  { id: 'valla-blanca', nombre: 'Valla blanca', precio: 45, exterior: true },
  { id: 'valla-barandilla', nombre: 'Barandilla', precio: 45, exterior: true },
  { id: 'valla-listones', nombre: 'Listones de madera', precio: 50, exterior: true },
  { id: 'valla-seto', nombre: 'Seto', precio: 60, exterior: true },
  { id: 'valla-piedra', nombre: 'Murete de piedra', precio: 60, exterior: true }
];

export const ESTILOS = [...SUELOS, ...PAREDES_CASA];
