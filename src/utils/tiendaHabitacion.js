const CLAVE_TIENDA_COZY = 'menteactiva_tienda_habitacion_v1';

export const MONEDAS_POR_NIVEL = 15;
export const MONEDAS_RETO_DIARIO = 40;
export const MONEDAS_BIENVENIDA = 60;

export const CATALOGO_MUEBLES = [
  {
    id: 'alfombra-tejida',
    nombre: 'Alfombra tejida',
    categoria: 'Suelo',
    precio: 30,
    descripcion: 'Una alfombra suave y cálida para el centro de la habitación.',
    zona: 'suelo',
    x: 48,
    y: 72
  },
  {
    id: 'planta-monstera',
    nombre: 'Maceta con monstera',
    categoria: 'Decoración',
    precio: 35,
    descripcion: 'Un toque verde y tranquilo junto al rincón de lectura.',
    zona: 'rincon-izq',
    x: 16,
    y: 56
  },
  {
    id: 'mesita-cafe',
    nombre: 'Mesita con cafecito',
    categoria: 'Salón',
    precio: 45,
    descripcion: 'Mesa baja de madera con una taza humeante lista para pensar.',
    zona: 'centro-izq',
    x: 34,
    y: 66
  },
  {
    id: 'silla-lectura',
    nombre: 'Silla de madera',
    categoria: 'Salón',
    precio: 50,
    descripcion: 'Silla cómoda de respaldo redondeado para acompañar la mesa.',
    zona: 'centro-der',
    x: 63,
    y: 64
  },
  {
    id: 'cuadro-paisaje',
    nombre: 'Cuadro atardecer',
    categoria: 'Pared',
    precio: 55,
    descripcion: 'Lámina enmarcada con montañas cálidas para colgar en la pared.',
    zona: 'pared-izq',
    x: 24,
    y: 26
  },
  {
    id: 'estanteria-libros',
    nombre: 'Estantería con libros',
    categoria: 'Música y Lectura',
    precio: 75,
    descripcion: 'Estantería de roble llena de novelas, cuadernos y recuerdos.',
    zona: 'pared-centro',
    x: 47,
    y: 34
  },
  {
    id: 'tocadiscos-vinilo',
    nombre: 'Mueble tocadiscos',
    categoria: 'Música y Lectura',
    precio: 90,
    descripcion: 'Tocadiscos vintage girando un vinilo relajante.',
    zona: 'rincon-der',
    x: 82,
    y: 55
  },
  {
    id: 'tele-retro',
    nombre: 'Tele retro cozy',
    categoria: 'Salón',
    precio: 110,
    descripcion: 'Televisor clásico sobre mueble bajo con luz tenue.',
    zona: 'frente-der',
    x: 73,
    y: 68
  },
  {
    id: 'sofa-mullido',
    nombre: 'Sofá mullido',
    categoria: 'Descanso',
    precio: 130,
    descripcion: 'Sofá ancho con cojines suaves para descansar tras una buena racha.',
    zona: 'frente-izq',
    x: 25,
    y: 74
  },
  {
    id: 'cama-acogedora',
    nombre: 'Cama acogedora',
    categoria: 'Descanso',
    precio: 160,
    descripcion: 'Cama de madera con edredón cálido y almohadas esponjosas.',
    zona: 'cama',
    x: 76,
    y: 42
  }
];

function estadoInicialUsuario() {
  return {
    monedas: MONEDAS_BIENVENIDA,
    comprados: ['alfombra-tejida'],
    colocados: {
      'alfombra-tejida': { x: 48, y: 72 }
    }
  };
}

export function cargarEstadoHabitacion(usuario = 'Invitado') {
  try {
    const raw = localStorage.getItem(CLAVE_TIENDA_COZY);
    const todo = raw ? JSON.parse(raw) : {};
    const actual = todo[usuario];
    if (!actual || typeof actual !== 'object') {
      return estadoInicialUsuario();
    }
    return {
      monedas: typeof actual.monedas === 'number' ? actual.monedas : MONEDAS_BIENVENIDA,
      comprados: Array.isArray(actual.comprados) ? actual.comprados : ['alfombra-tejida'],
      colocados: actual.colocados && typeof actual.colocados === 'object' ? actual.colocados : {}
    };
  } catch {
    return estadoInicialUsuario();
  }
}

export function guardarEstadoHabitacion(usuario = 'Invitado', estadoUsuario) {
  try {
    const raw = localStorage.getItem(CLAVE_TIENDA_COZY);
    const todo = raw ? JSON.parse(raw) : {};
    todo[usuario] = estadoUsuario;
    localStorage.setItem(CLAVE_TIENDA_COZY, JSON.stringify(todo));
  } catch {
    // Ignorar errores de almacenamiento
  }
  return estadoUsuario;
}

export function sumarMonedasHabitacion(usuario = 'Invitado', cantidad = MONEDAS_POR_NIVEL) {
  const actual = cargarEstadoHabitacion(usuario);
  const actualizado = {
    ...actual,
    monedas: Math.max(0, (actual.monedas || 0) + cantidad)
  };
  return guardarEstadoHabitacion(usuario, actualizado);
}