const CLAVE_HABITACION_PREFIJO = 'menteactiva_habitacion_v1_';

export const GRANOS_POR_NIVEL = 15;
export const GRANOS_RETO_DIARIO = 35;

export const CATALOGO_MUEBLES = [
  {
    id: 'alfombra-tejida',
    nombre: 'Alfombra tejida',
    categoria: 'Suelo',
    precio: 30,
    descripcion: 'Una alfombra suave y cálida para el centro de la habitación.',
    x: 50,
    y: 58
  },
  {
    id: 'tapete-redondo',
    nombre: 'Tapete redondo crema',
    categoria: 'Suelo',
    precio: 35,
    descripcion: 'Alfombrilla circular perfecta junto a una silla o rincón tranquilo.',
    x: 40,
    y: 64
  },
  {
    id: 'planta-monstera',
    nombre: 'Maceta con monstera',
    categoria: 'Decoración',
    precio: 35,
    descripcion: 'Un toque verde y tranquilo junto al rincón de lectura.',
    x: 27,
    y: 52
  },
  {
    id: 'bonsai-calma',
    nombre: 'Bonsái de cerámica',
    categoria: 'Decoración',
    precio: 45,
    descripcion: 'Pequeño árbol podado con mimo para aportar serenidad.',
    x: 72,
    y: 54
  },
  {
    id: 'cafetera-cozy',
    nombre: 'Cafetera de goteo',
    categoria: 'Cocina y Café',
    precio: 50,
    descripcion: 'Prepara café recién hecho con aroma a hogar y tardes de puzles.',
    x: 56,
    y: 48
  },
  {
    id: 'mesita-cafe',
    nombre: 'Mesita con taza',
    categoria: 'Salón',
    precio: 45,
    descripcion: 'Mesa baja de madera con una taza humeante lista para pensar.',
    x: 45,
    y: 56
  },
  {
    id: 'silla-lectura',
    nombre: 'Silla de madera',
    categoria: 'Salón',
    precio: 50,
    descripcion: 'Silla cómoda de respaldo redondeado para acompañar la mesa.',
    x: 55,
    y: 54
  },
  {
    id: 'cuadro-paisaje',
    nombre: 'Cuadro atardecer',
    categoria: 'Pared',
    precio: 55,
    descripcion: 'Lámina enmarcada con montañas cálidas para colgar en la pared.',
    x: 34,
    y: 34
  },
  {
    id: 'pizarra-notas',
    nombre: 'Pizarra de ideas',
    categoria: 'Pared',
    precio: 55,
    descripcion: 'Pizarra con tiza para apuntar pistas, ideas o recordatorios.',
    x: 66,
    y: 34
  },
  {
    id: 'reloj-cuco',
    nombre: 'Reloj de madera',
    categoria: 'Pared',
    precio: 60,
    descripcion: 'Reloj acogedor con péndulo suave para marcar el ritmo sin prisas.',
    x: 25,
    y: 38
  },
  {
    id: 'lampara-pie',
    nombre: 'Lámpara de pie cálida',
    categoria: 'Iluminación',
    precio: 65,
    descripcion: 'Luz suave y dorada ideal para leer o jugar al anochecer.',
    x: 32,
    y: 46
  },
  {
    id: 'guirnalda-luces',
    nombre: 'Guirnalda de bombillas',
    categoria: 'Iluminación',
    precio: 60,
    descripcion: 'Pequeñas luces cálidas colgadas en la pared para dar ambiente.',
    x: 50,
    y: 28
  },
  {
    id: 'globo-terraqueo',
    nombre: 'Globo terráqueo',
    categoria: 'Lectura y Estudio',
    precio: 70,
    descripcion: 'Esfera giratoria sobre base de madera para soñar con viajes.',
    x: 62,
    y: 50
  },
  {
    id: 'estanteria-libros',
    nombre: 'Estantería con libros',
    categoria: 'Lectura y Estudio',
    precio: 75,
    descripcion: 'Estantería de roble llena de novelas, cuadernos y recuerdos.',
    x: 44,
    y: 40
  },
  {
    id: 'maquina-escribir',
    nombre: 'Máquina de escribir',
    categoria: 'Lectura y Estudio',
    precio: 85,
    descripcion: 'Clásica y con encanto retro para escribir historias y notas.',
    x: 49,
    y: 50
  },
  {
    id: 'tocadiscos-vinilo',
    nombre: 'Mueble tocadiscos',
    categoria: 'Música',
    precio: 90,
    descripcion: 'Tocadiscos vintage girando un vinilo relajante.',
    x: 75,
    y: 48
  },
  {
    id: 'guitarra-acustica',
    nombre: 'Guitarra acústica',
    categoria: 'Música',
    precio: 85,
    descripcion: 'Guitarra de madera apoyada lista para improvisar melodías.',
    x: 38,
    y: 50
  },
  {
    id: 'baul-tesoros',
    nombre: 'Baúl de recuerdos',
    categoria: 'Decoración',
    precio: 80,
    descripcion: 'Cofre de madera con herrajes para guardar objetos especiales.',
    x: 58,
    y: 62
  },
  {
    id: 'acuario-peces',
    nombre: 'Acuario tranquilo',
    categoria: 'Decoración',
    precio: 95,
    descripcion: 'Pequeña pecera iluminada con un pececillo nadando en calma.',
    x: 56,
    y: 41
  },
  {
    id: 'peluche-companero',
    nombre: 'Perrito de peluche',
    categoria: 'Decoración',
    precio: 65,
    descripcion: 'Compañero suave y fiel que hace compañía en cada partida.',
    x: 65,
    y: 62
  },
  {
    id: 'tele-retro',
    nombre: 'Tele retro cozy',
    categoria: 'Salón',
    precio: 110,
    descripcion: 'Televisor clásico sobre mueble bajo con luz tenue.',
    x: 68,
    y: 56
  },
  {
    id: 'sofa-mullido',
    nombre: 'Sofá mullido',
    categoria: 'Descanso',
    precio: 130,
    descripcion: 'Sofá ancho con cojines suaves para descansar tras una buena racha.',
    x: 36,
    y: 58
  },
  {
    id: 'cama-acogedora',
    nombre: 'Cama acogedora',
    categoria: 'Descanso',
    precio: 160,
    descripcion: 'Cama de madera con edredón cálido y almohadas esponjosas.',
    x: 67,
    y: 44
  }
];

function claveUsuario(usuario = 'Invitado') {
  const limpio = String(usuario || 'Invitado').trim().toLowerCase() || 'invitado';
  return `${CLAVE_HABITACION_PREFIJO}${limpio}`;
}

function estadoInicialUsuario() {
  return {
    granos: 70,
    comprados: ['alfombra-tejida', 'planta-monstera'],
    colocados: {
      'alfombra-tejida': { x: 50, y: 58 },
      'planta-monstera': { x: 27, y: 52 }
    }
  };
}

export function cargarEstadoHabitacion(usuario = 'Invitado') {
  try {
    const raw = localStorage.getItem(claveUsuario(usuario));
    if (!raw) {
      const inicial = estadoInicialUsuario();
      localStorage.setItem(claveUsuario(usuario), JSON.stringify(inicial));
      return inicial;
    }
    const parsed = JSON.parse(raw);
    const inicial = estadoInicialUsuario();
    return {
      granos: typeof parsed.granos === 'number' ? Math.max(0, parsed.granos) : inicial.granos,
      comprados: Array.isArray(parsed.comprados) ? parsed.comprados : inicial.comprados,
      colocados:
        parsed.colocados && typeof parsed.colocados === 'object'
          ? parsed.colocados
          : inicial.colocados
    };
  } catch {
    return estadoInicialUsuario();
  }
}

export function guardarEstadoHabitacion(usuario = 'Invitado', estado) {
  const limpio = {
    granos: Math.max(0, Number(estado?.granos) || 0),
    comprados: Array.isArray(estado?.comprados) ? Array.from(new Set(estado.comprados)) : [],
    colocados:
      estado?.colocados && typeof estado.colocados === 'object' ? estado.colocados : {}
  };
  try {
    localStorage.setItem(claveUsuario(usuario), JSON.stringify(limpio));
  } catch {
    // Ignorar errores de almacenamiento
  }
  return limpio;
}

export function sumarGranosHabitacion(usuario = 'Invitado', cantidad = 0) {
  const actual = cargarEstadoHabitacion(usuario);
  return guardarEstadoHabitacion(usuario, {
    ...actual,
    granos: (actual.granos || 0) + Math.max(0, Number(cantidad) || 0)
  });
}