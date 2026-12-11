const CLAVE_TIENDA_COZY = 'menteactiva_tienda_habitacion_v1';

export const GRANOS_POR_NIVEL = 15;
export const GRANOS_RETO_DIARIO = 40;
export const GRANOS_BIENVENIDA = 70;

export const CATALOGO_MUEBLES = [
  {
    id: 'alfombra-tejida',
    nombre: 'Alfombra tejida',
    categoria: 'Suelo',
    precio: 30,
    descripcion: 'Una alfombra suave y cálida para el centro de la habitación.',
    x: 48,
    y: 74
  },
  {
    id: 'tapete-redondo',
    nombre: 'Tapete redondo crema',
    categoria: 'Suelo',
    precio: 35,
    descripcion: 'Alfombrilla circular perfecta junto a una silla o rincón tranquilo.',
    x: 32,
    y: 76
  },
  {
    id: 'planta-monstera',
    nombre: 'Maceta con monstera',
    categoria: 'Decoración',
    precio: 35,
    descripcion: 'Un toque verde y tranquilo junto al rincón de lectura.',
    x: 15,
    y: 56
  },
  {
    id: 'bonsai-calma',
    nombre: 'Bonsái de cerámica',
    categoria: 'Decoración',
    precio: 45,
    descripcion: 'Pequeño árbol podado con mimo para aportar serenidad.',
    x: 84,
    y: 66
  },
  {
    id: 'cafetera-cozy',
    nombre: 'Cafetera de goteo',
    categoria: 'Cocina y Café',
    precio: 50,
    descripcion: 'Prepara café recién hecho con aroma a hogar y tardes de puzles.',
    x: 62,
    y: 57
  },
  {
    id: 'mesita-cafe',
    nombre: 'Mesita con taza',
    categoria: 'Salón',
    precio: 45,
    descripcion: 'Mesa baja de madera con una taza humeante lista para pensar.',
    x: 38,
    y: 65
  },
  {
    id: 'silla-lectura',
    nombre: 'Silla de madera',
    categoria: 'Salón',
    precio: 50,
    descripcion: 'Silla cómoda de respaldo redondeado para acompañar la mesa.',
    x: 54,
    y: 62
  },
  {
    id: 'cuadro-paisaje',
    nombre: 'Cuadro atardecer',
    categoria: 'Pared',
    precio: 55,
    descripcion: 'Lámina enmarcada con montañas cálidas para colgar en la pared.',
    x: 24,
    y: 26
  },
  {
    id: 'pizarra-notas',
    nombre: 'Pizarra de ideas',
    categoria: 'Pared',
    precio: 55,
    descripcion: 'Pizarra con tiza para apuntar pistas, ideas o recordatorios.',
    x: 74,
    y: 26
  },
  {
    id: 'reloj-cuco',
    nombre: 'Reloj de madera',
    categoria: 'Pared',
    precio: 60,
    descripcion: 'Reloj acogedor con péndulo suave para marcar el ritmo sin prisas.',
    x: 13,
    y: 34
  },
  {
    id: 'lampara-pie',
    nombre: 'Lámpara de pie cálida',
    categoria: 'Iluminación',
    precio: 65,
    descripcion: 'Luz suave y dorada ideal para leer o jugar al anochecer.',
    x: 20,
    y: 52
  },
  {
    id: 'guirnalda-luces',
    nombre: 'Guirnalda de bombillas',
    categoria: 'Iluminación',
    precio: 60,
    descripcion: 'Pequeñas luces cálidas colgadas en la pared para dar ambiente.',
    x: 50,
    y: 16
  },
  {
    id: 'globo-terraqueo',
    nombre: 'Globo terráqueo',
    categoria: 'Lectura y Estudio',
    precio: 70,
    descripcion: 'Esfera giratoria sobre base de madera para soñar con viajes.',
    x: 68,
    y: 58
  },
  {
    id: 'estanteria-libros',
    nombre: 'Estantería con libros',
    categoria: 'Lectura y Estudio',
    precio: 75,
    descripcion: 'Estantería de roble llena de novelas, cuadernos y recuerdos.',
    x: 42,
    y: 36
  },
  {
    id: 'maquina-escribir',
    nombre: 'Máquina de escribir',
    categoria: 'Lectura y Estudio',
    precio: 85,
    descripcion: 'Clásica y con encanto retro para escribir historias y notas.',
    x: 47,
    y: 56
  },
  {
    id: 'tocadiscos-vinilo',
    nombre: 'Mueble tocadiscos',
    categoria: 'Música',
    precio: 90,
    descripcion: 'Tocadiscos vintage girando un vinilo relajante.',
    x: 86,
    y: 55
  },
  {
    id: 'guitarra-acustica',
    nombre: 'Guitarra acústica',
    categoria: 'Música',
    precio: 85,
    descripcion: 'Guitarra de madera apoyada lista para improvisar melodías.',
    x: 30,
    y: 58
  },
  {
    id: 'baul-tesoros',
    nombre: 'Baúl de recuerdos',
    categoria: 'Decoración',
    precio: 80,
    descripcion: 'Cofre de madera con herrajes para guardar objetos especiales.',
    x: 60,
    y: 76
  },
  {
    id: 'acuario-peces',
    nombre: 'Acuario tranquilo',
    categoria: 'Decoración',
    precio: 95,
    descripcion: 'Pequeña pecera iluminada con un pececillo nadando en calma.',
    x: 57,
    y: 42
  },
  {
    id: 'peluche-companero',
    nombre: 'Perrito de peluche',
    categoria: 'Decoración',
    precio: 65,
    descripcion: 'Compañero suave y fiel que hace compañía en cada partida.',
    x: 75,
    y: 75
  },
  {
    id: 'tele-retro',
    nombre: 'Tele retro cozy',
    categoria: 'Salón',
    precio: 110,
    descripcion: 'Televisor clásico sobre mueble bajo con luz tenue.',
    x: 77,
    y: 66
  },
  {
    id: 'sofa-mullido',
    nombre: 'Sofá mullido',
    categoria: 'Descanso',
    precio: 130,
    descripcion: 'Sofá ancho con cojines suaves para descansar tras una buena racha.',
    x: 24,
    y: 72
  },
  {
    id: 'cama-acogedora',
    nombre: 'Cama acogedora',
    categoria: 'Descanso',
    precio: 160,
    descripcion: 'Cama de madera con edredón cálido y almohadas esponjosas.',
    x: 78,
    y: 41
  }
];

function estadoInicialUsuario() {
  return {
    granos: GRANOS_BIENVENIDA,
    comprados: ['alfombra-tejida'],
    colocados: {
      'alfombra-tejida': { x: 48, y: 74 }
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
    const cantidad =
      typeof actual.granos === 'number'
        ? actual.granos
        : typeof actual.monedas === 'number'
          ? actual.monedas
          : GRANOS_BIENVENIDA;
    return {
      granos: cantidad,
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
    todo[usuario] = {
      granos: Math.max(0, Number(estadoUsuario?.granos) || 0),
      comprados: Array.isArray(estadoUsuario?.comprados) ? estadoUsuario.comprados : [],
      colocados: estadoUsuario?.colocados && typeof estadoUsuario.colocados === 'object' ? estadoUsuario.colocados : {}
    };
    localStorage.setItem(CLAVE_TIENDA_COZY, JSON.stringify(todo));
  } catch {
    // Ignorar errores de almacenamiento
  }
  return {
    granos: Math.max(0, Number(estadoUsuario?.granos) || 0),
    comprados: Array.isArray(estadoUsuario?.comprados) ? estadoUsuario.comprados : [],
    colocados: estadoUsuario?.colocados && typeof estadoUsuario.colocados === 'object' ? estadoUsuario.colocados : {}
  };
}

export function sumarGranosHabitacion(usuario = 'Invitado', cantidad = GRANOS_POR_NIVEL) {
  const actual = cargarEstadoHabitacion(usuario);
  const actualizado = {
    ...actual,
    granos: Math.max(0, (actual.granos || 0) + cantidad)
  };
  return guardarEstadoHabitacion(usuario, actualizado);
}