import { HABITACIONES } from '../data/casa';
import { CATALOGO_MUEBLES, tipoDe } from '../data/muebles';
import { nivelDeFecha, tieneMesCompleto } from './calendario';
import { CATALOGO_PROGRESO, apuntarLogrosPagados, calcularResumenUsuario, cargarEstadoProgreso, normalizarPerfilUsuario } from './progreso.jsx';
import { cargarEstadoHabitacion, sumarGranosHabitacion } from './tiendaHabitacion';

// De la más fácil a la que cuesta meses. Un nivel da 20 granitos: una de bronce vale algo más que una partida
export const MEDALLAS = {
  bronce: { nombre: 'Bronce', granos: 25 },
  plata: { nombre: 'Plata', granos: 75 },
  oro: { nombre: 'Oro', granos: 200 },
  diamante: { nombre: 'Diamante', granos: 500 },
  leyenda: { nombre: 'Leyenda', granos: 1500 }
};

const DUELO = 'codigo-cooperativo';
const DIARIOS = CATALOGO_PROGRESO.filter((j) => j.id !== DUELO).map((j) => j.id);
const TODOS = CATALOGO_PROGRESO.length;
const MASCOTAS = CATALOGO_MUEBLES.filter((m) => m.mascota).map((m) => m.id);
const TIPOS = new Set(CATALOGO_MUEBLES.map((m) => m.id));
const SALAS_DE_PAGO = HABITACIONES.filter((h) => h.precio > 0).map((h) => h.id);

// Cada logro: id, nombre, qué hay que hacer, medalla, dato que se mira, cuánto hace falta e icono
const GRUPOS = [
  {
    id: 'niveles',
    nombre: 'Niveles',
    logros: [
      ['primer-paso', 'Primer paso', 'Supera tu primer nivel', 'bronce', 'niveles', 1, 'Compass'],
      ['niveles-25', 'Cogiendo el gusto', 'Supera 25 niveles', 'bronce', 'niveles', 25, 'Footprints'],
      ['niveles-100', 'Cien y contando', 'Supera 100 niveles', 'plata', 'niveles', 100, 'Star'],
      ['niveles-250', 'Mente despierta', 'Supera 250 niveles', 'plata', 'niveles', 250, 'Lightbulb'],
      ['niveles-500', 'Medio millar', 'Supera 500 niveles', 'oro', 'niveles', 500, 'Rocket'],
      ['niveles-1000', 'Mil niveles', 'Supera 1000 niveles', 'diamante', 'niveles', 1000, 'Gem'],
      ['niveles-3000', 'Tres mil y sigue', 'Supera 3000 niveles', 'leyenda', 'niveles', 3000, 'Mountain'],
      ['niveles-6000', 'Hiperfoco absoluto', 'Supera 6000 niveles', 'leyenda', 'niveles', 6000, 'Crown']
    ]
  },
  {
    id: 'constancia',
    nombre: 'Constancia',
    logros: [
      ['racha-3', 'Constancia inicial', 'Juega 3 días seguidos', 'bronce', 'racha', 3, 'Flame'],
      ['racha-7', 'Semana imparable', 'Juega 7 días seguidos', 'bronce', 'racha', 7, 'Zap'],
      ['racha-14', 'Dos semanas', 'Juega 14 días seguidos', 'plata', 'racha', 14, 'Flame'],
      ['racha-30', 'Un mes sin faltar', 'Juega 30 días seguidos', 'oro', 'racha', 30, 'CalendarCheck'],
      ['racha-100', 'Cien días', 'Juega 100 días seguidos', 'diamante', 'racha', 100, 'Gem'],
      ['racha-365', 'Un año entero', 'Juega 365 días seguidos', 'leyenda', 'racha', 365, 'Crown'],
      ['al-dia-10', 'Puntual', 'Supera 10 niveles el mismo día que tocan', 'bronce', 'alDia', 10, 'Clock'],
      ['al-dia-100', 'Como un reloj', 'Supera 100 niveles el mismo día que tocan', 'plata', 'alDia', 100, 'Clock'],
      ['al-dia-500', 'Nunca llega tarde', 'Supera 500 niveles el mismo día que tocan', 'oro', 'alDia', 500, 'AlarmClock'],
      ['al-dia-1500', 'Dueño del calendario', 'Supera 1500 niveles el mismo día que tocan', 'leyenda', 'alDia', 1500, 'Crown']
    ]
  },
  {
    id: 'retos',
    nombre: 'Retos del día',
    logros: [
      ['reto-1', 'Reto aceptado', 'Completa tu primer reto del día', 'bronce', 'retos', 1, 'Target'],
      ['reto-10', 'Diez retos', 'Completa 10 retos del día', 'plata', 'retos', 10, 'Target'],
      ['reto-50', 'Cazarretos', 'Completa 50 retos del día', 'oro', 'retos', 50, 'Swords'],
      ['reto-200', 'Doscientos retos', 'Completa 200 retos del día', 'leyenda', 'retos', 200, 'Crown'],
      ['retos-seguidos-7', 'Semana de retos', 'Completa los retos de 7 días seguidos', 'plata', 'retosSeguidos', 7, 'CalendarCheck'],
      ['retos-seguidos-30', 'Ni un reto perdido', 'Completa los retos de 30 días seguidos', 'diamante', 'retosSeguidos', 30, 'Gem']
    ]
  },
  {
    id: 'maestria',
    nombre: 'Maestría',
    logros: [
      ['explorador-5', 'Explorador curioso', 'Juega a 5 juegos distintos', 'bronce', 'iniciados', 5, 'LayoutGrid'],
      ['explorador-total', 'De todo un poco', `Prueba los ${TODOS} juegos`, 'plata', 'iniciados', TODOS, 'Sparkles'],
      ['sin-fallar-10', 'Pulso firme', 'Supera 10 niveles nuevos seguidos sin perder', 'plata', 'sinFallar', 10, 'ShieldCheck'],
      ['sin-fallar-30', 'Intocable', 'Supera 30 niveles nuevos seguidos sin perder', 'oro', 'sinFallar', 30, 'ShieldCheck'],
      ['sin-fallar-100', 'Cien sin fallar', 'Supera 100 niveles nuevos seguidos sin perder', 'leyenda', 'sinFallar', 100, 'Crown'],
      ['especialista-50', 'Juego favorito', 'Supera 50 niveles de un mismo juego', 'plata', 'mejorJuego', 50, 'Heart'],
      ['especialista-150', 'Especialista', 'Supera 150 niveles de un mismo juego', 'oro', 'mejorJuego', 150, 'Brain'],
      ['especialista-365', 'Un año de un juego', 'Supera 365 niveles de un mismo juego', 'diamante', 'mejorJuego', 365, 'Gem'],
      ['duelo-1', 'Primer duelo', 'Termina un duelo de Código Cooperativo', 'bronce', 'duelos', 1, 'Users'],
      ['duelo-25', 'Pareja invencible', 'Termina 25 duelos de Código Cooperativo', 'oro', 'duelos', 25, 'Users']
    ]
  },
  {
    id: 'plenos',
    nombre: 'Plenos',
    logros: [
      ['dominio-1', 'Primer dominio', 'Completa todos los días de un mes en un juego', 'oro', 'meses', 1, 'Award'],
      ['dominio-5', 'Mente versátil', 'Completa un mes entero en 5 juegos', 'diamante', 'meses', 5, 'Medal'],
      ['maestro-total', 'Maestro del hiper foco', `Completa un mes entero en los ${TODOS} juegos`, 'leyenda', 'meses', TODOS, 'Crown'],
      ['pleno-1', 'Día redondo', `Supera los ${DIARIOS.length} juegos de un mismo día del calendario`, 'plata', 'plenos', 1, 'Sun'],
      ['pleno-7', 'Siete días redondos', `Completa 7 días del calendario en los ${DIARIOS.length} juegos`, 'oro', 'plenos', 7, 'Sun'],
      ['pleno-en-el-dia', 'Todo en un día', `Supera los ${DIARIOS.length} niveles del día antes de medianoche`, 'oro', 'mejorDia', DIARIOS.length, 'Hourglass'],
      ['pleno-30', 'Treinta días redondos', `Completa 30 días del calendario en los ${DIARIOS.length} juegos`, 'diamante', 'plenos', 30, 'Gem'],
      ['mes-perfecto', 'Mes perfecto', `Completa todos los días de un mes en los ${DIARIOS.length} juegos`, 'leyenda', 'mesPerfecto', 1, 'Crown']
    ]
  },
  {
    id: 'casa',
    nombre: 'Casa',
    logros: [
      ['objetos-5', 'Primeros muebles', 'Ten 5 objetos distintos', 'bronce', 'objetos', 5, 'Armchair'],
      ['objetos-40', 'Hogar dulce hogar', 'Ten 40 objetos distintos', 'plata', 'objetos', 40, 'Lamp'],
      ['objetos-120', 'Alma de decorador', 'Ten 120 objetos distintos', 'oro', 'objetos', 120, 'Sofa'],
      ['objetos-todos', 'La tienda entera', 'Ten todos los objetos de la tienda', 'leyenda', 'objetos', TIPOS.size, 'Crown'],
      ['salas-3', 'De obras', 'Abre 3 habitaciones nuevas', 'plata', 'salas', 3, 'Hammer'],
      ['salas-todas', 'Casa completa', 'Abre todas las habitaciones', 'oro', 'salas', SALAS_DE_PAGO.length, 'House'],
      ['mascota-1', 'Nuevo mejor amigo', 'Adopta tu primera mascota', 'bronce', 'mascotas', 1, 'PawPrint'],
      ['mascotas-todas', 'Arca de Nes', `Adopta las ${MASCOTAS.length} mascotas distintas`, 'diamante', 'mascotas', MASCOTAS.length, 'PawPrint']
    ]
  },
  {
    id: 'vitrina',
    nombre: 'Vitrina',
    logros: [
      ['vitrina-10', 'Primera estantería', 'Consigue 10 logros', 'plata', 'logros', 10, 'Trophy'],
      ['vitrina-30', 'Vitrina llena', 'Consigue 30 logros', 'diamante', 'logros', 30, 'Trophy'],
      ['vitrina-todos', 'No queda ninguno', 'Consigue todos los demás logros', 'leyenda', 'logros', 0, 'Crown']
    ]
  }
];

export const GRUPOS_LOGROS = GRUPOS.map(({ id, nombre }) => ({ id, nombre }));

const LOGROS = GRUPOS.flatMap((grupo) =>
  grupo.logros.map(([id, titulo, descripcion, medalla, dato, objetivo, icono]) => ({
    id, titulo, descripcion, medalla, dato, objetivo, icono, grupo: grupo.id, granos: MEDALLAS[medalla].granos
  }))
);
LOGROS.find((l) => l.id === 'vitrina-todos').objetivo = LOGROS.length - 1;

// Con prefijo: versiones antiguas de la web apuntaban en la misma lista logros que no daban granitos
const marcaDePago = (id) => `pagado:${id}`;

function masSeguidos(dias) {
  let mejor = 0;
  let seguidos = 0;
  [...new Set(dias)].sort((a, b) => a - b).forEach((dia, i, todos) => {
    seguidos = dia === todos[i - 1] + 1 ? seguidos + 1 : 1;
    mejor = Math.max(mejor, seguidos);
  });
  return mejor;
}

function diaDeClave(clave) {
  const [anio, mes, dia] = String(clave).split('-').map(Number);
  return nivelDeFecha(new Date(anio, mes - 1, dia));
}

function reunirDatos(estado, perfil, casa) {
  const resumen = calcularResumenUsuario(estado);
  const hechos = (id) => perfil.juegos[id]?.nivelesCompletados || [];

  const juegosPorDia = new Map();
  DIARIOS.forEach((id) => new Set(hechos(id)).forEach((n) => juegosPorDia.set(n, (juegosPorDia.get(n) || 0) + 1)));
  const plenos = [...juegosPorDia].filter(([, cuantos]) => cuantos === DIARIOS.length).map(([n]) => n);

  const puntuales = Object.values(perfil.alDia);
  const tipos = new Set((casa?.comprados || []).map(tipoDe));

  return {
    niveles: resumen.nivelesSuperados,
    racha: resumen.mejorRacha,
    alDia: puntuales.reduce((suma, n) => suma + n, 0),
    mejorDia: Math.max(0, ...puntuales),
    retos: perfil.retosCompletados.length,
    retosSeguidos: masSeguidos(perfil.retosCompletados.map(diaDeClave)),
    iniciados: resumen.juegosIniciados,
    sinFallar: perfil.sinFallar.mejor,
    mejorJuego: Math.max(...DIARIOS.map((id) => hechos(id).length)),
    duelos: perfil.juegos[DUELO]?.victorias || 0,
    meses: resumen.juegosConMes,
    plenos: plenos.length,
    mesPerfecto: tieneMesCompleto(plenos) ? 1 : 0,
    objetos: [...tipos].filter((tipo) => TIPOS.has(tipo)).length,
    salas: SALAS_DE_PAGO.filter((id) => casa?.salas.includes(id)).length,
    mascotas: MASCOTAS.filter((id) => tipos.has(id)).length
  };
}

// Todos los logros del usuario activo con lo que lleva de cada uno. Uno ya pagado no se pierde aunque baje la cuenta.
// Sin la casa (en el ranking) los de la casa solo cuentan si ya están pagados.
export function calcularLogros(estado, casa = null) {
  const perfil = normalizarPerfilUsuario(estado.usuarios[estado.usuarioActivo]);
  const pagados = new Set(perfil.insigniasNotificadas);
  const datos = reunirDatos(estado, perfil, casa);

  const medir = (logro, lleva) => {
    const pagado = pagados.has(marcaDePago(logro.id));
    const desbloqueada = pagado || lleva >= logro.objetivo;
    return { ...logro, pagado, desbloqueada, actual: desbloqueada ? logro.objetivo : lleva };
  };

  const normales = LOGROS.filter((l) => l.dato !== 'logros').map((l) => medir(l, datos[l.dato]));
  let conseguidos = normales.filter((l) => l.desbloqueada).length;
  const vitrina = LOGROS.filter((l) => l.dato === 'logros').map((l) => {
    const medido = medir(l, conseguidos);
    if (medido.desbloqueada) conseguidos += 1;
    return medido;
  });
  return [...normales, ...vitrina];
}

// Paga de una vez los logros conseguidos que aún no se han pagado. null si no hay ninguno.
export function cobrarLogros() {
  const estado = cargarEstadoProgreso();
  const usuario = estado.usuarioActivo;
  const logros = calcularLogros(estado, cargarEstadoHabitacion(usuario)).filter((l) => l.desbloqueada && !l.pagado);
  if (!logros.length) return null;
  // Primero los granitos: apuntar los logros sube las dos cosas juntas a la nube
  sumarGranosHabitacion(usuario, sumaDeGranos(logros));
  return { logros, estado: apuntarLogrosPagados(logros.map((l) => marcaDePago(l.id))) };
}

export const sumaDeGranos = (logros) => logros.reduce((suma, l) => suma + l.granos, 0);
