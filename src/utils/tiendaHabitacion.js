export const GRANOS_POR_NIVEL = 20;
// El nivel de hoy, si se juega hoy
export const GRANOS_NIVEL_DEL_DIA = 30;
export const GRANOS_RETO_DIARIO = 50;

// Solo el salón, la cocina, el comedor, el baño y el dormitorio están abiertos al empezar, y vacíos
export const ESTADO_INICIAL_HABITACION = {
  granos: 50,
  comprados: [],
  colocados: {},
  salas: [],
  estilos: {},
  estilosComprados: [],
  colores: {},
  adopciones: 0
};

const lista = (valor) => (Array.isArray(valor) ? valor : []);
const objeto = (valor) => (valor && typeof valor === 'object' && !Array.isArray(valor) ? valor : {});

function claveStorage(usuario) {
  return `habitacion_3d_${usuario || 'Invitado'}`;
}

// Las salas guardadas antes de que hubiera casa no traen `salas`, `estilos`, `colores` ni `adopciones`: se leen como vacíos
function normalizar(estado) {
  return {
    granos: typeof estado.granos === 'number' ? Math.max(0, estado.granos) : 0,
    comprados: lista(estado.comprados),
    colocados: objeto(estado.colocados),
    salas: lista(estado.salas),
    estilos: objeto(estado.estilos),
    estilosComprados: lista(estado.estilosComprados),
    colores: objeto(estado.colores),
    adopciones: Number(estado.adopciones) || 0
  };
}

export function cargarEstadoHabitacion(usuario = 'Invitado') {
  const guardada = leerSala(usuario);
  return normalizar({ ...ESTADO_INICIAL_HABITACION, ...objeto(guardada) });
}

export function guardarEstadoHabitacion(usuario = 'Invitado', estado = {}) {
  const normalizado = { ...normalizar(estado), modificada: Date.now() };
  try {
    localStorage.setItem(claveStorage(usuario), JSON.stringify(normalizado));
  } catch {
    // Ignorar errores de cuota o almacenamiento bloqueado
  }
  return normalizado;
}

export function sumarGranosHabitacion(usuario = 'Invitado', cantidad = 0) {
  const actual = cargarEstadoHabitacion(usuario);
  const delta = Number(cantidad) || 0;
  return guardarEstadoHabitacion(usuario, {
    ...actual,
    granos: Math.max(0, (actual.granos || 0) + delta)
  });
}

function leerSala(usuario) {
  try {
    return JSON.parse(localStorage.getItem(claveStorage(usuario)));
  } catch {
    return null;
  }
}

// Copia de la sala para guardarla en la nube junto al perfil.
export function exportarHabitacion(usuario) {
  return leerSala(usuario);
}

// Trae la sala de la nube solo si es más reciente que la de este dispositivo.
export function importarHabitacion(usuario, remota) {
  if (!remota || !Array.isArray(remota.comprados)) return;
  const local = leerSala(usuario);
  if (local && (local.modificada || 0) >= (remota.modificada || 0)) return;
  try {
    localStorage.setItem(claveStorage(usuario), JSON.stringify(remota));
  } catch {
    // Ignorar errores de cuota o almacenamiento bloqueado
  }
}
