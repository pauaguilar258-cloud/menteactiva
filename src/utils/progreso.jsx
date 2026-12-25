import { supabase } from './supabaseClient.js';
import { ESTADO_INICIAL_HABITACION, exportarHabitacion, importarHabitacion } from './tiendaHabitacion.js';

const CLAVE_STORAGE = 'menteactiva_progreso_v2';
export const NIVELES_POR_JUEGO = 500;

export const CATALOGO_PROGRESO = [
  { id: 'palabra-secreta', nombre: 'Palabra Secreta', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'conexiones', nombre: 'Conexión de Palabras', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'cifras', nombre: 'Cálculo Exprés', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'sudoku', nombre: 'Sudoku Lógico', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'panal', nombre: 'El Panal de Letras', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'timeline', nombre: 'Línea del Tiempo', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'sopa', nombre: 'Sopa de Letras', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'autodefinido', nombre: 'Mini-Crucigrama', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'secuencias', nombre: 'Secuencias Lógicas', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'criptograma', nombre: 'Criptograma', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'escalera', nombre: 'Escalera de Palabras', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'nonograma', nombre: 'Nonograma', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'estimacion', nombre: 'Estimación Rápida', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'deduccion', nombre: 'Reglas y Deducción', totalNiveles: NIVELES_POR_JUEGO },
  { id: 'codigo-cooperativo', nombre: 'Código Cooperativo', totalNiveles: NIVELES_POR_JUEGO }
];

function obtenerClaveFechaLocal(fecha = new Date()) {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function obtenerClaveFechaAyer(fecha = new Date()) {
  const ayer = new Date(fecha);
  ayer.setDate(ayer.getDate() - 1);
  return obtenerClaveFechaLocal(ayer);
}

function crearPerfilUsuario(passwordHash = null) {
  return {
    passwordHash,
    juegos: {},
    rachaActual: 0,
    mejorRacha: 0,
    ultimaFechaActividad: null,
    ultimaFechaRetoDiario: null,
    insigniasNotificadas: [],
    retosCompletados: []
  };
}

export function normalizarPerfilUsuario(perfil) {
  const base = perfil && typeof perfil === 'object' ? perfil : {};
  return {
    passwordHash: base.passwordHash ?? null,
    juegos: base.juegos && typeof base.juegos === 'object' ? base.juegos : {},
    rachaActual: Number(base.rachaActual) || 0,
    mejorRacha: Number(base.mejorRacha) || 0,
    ultimaFechaActividad: base.ultimaFechaActividad || null,
    ultimaFechaRetoDiario: base.ultimaFechaRetoDiario || null,
    insigniasNotificadas: Array.isArray(base.insigniasNotificadas)
      ? base.insigniasNotificadas
      : [],
    retosCompletados: Array.isArray(base.retosCompletados)
      ? base.retosCompletados
      : [base.ultimaFechaRetoDiario].filter(Boolean)
  };
}

function estadoInicial() {
  return {
    usuarioActivo: 'Invitado',
    sesionIniciada: false,
    usuarios: {
      Invitado: crearPerfilUsuario(null)
    }
  };
}

export async function hashPassword(password) {
  const texto = String(password || '');
  if (window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`menteactiva_salt::${texto}`);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `fallback_${texto}`;
}

export function cargarEstadoProgreso() {
  try {
    const raw = localStorage.getItem(CLAVE_STORAGE);
    if (!raw) return estadoInicial();
    const parsed = JSON.parse(raw);
    if (!parsed.usuarios) return estadoInicial();

    const usuariosNormalizados = {};
    for (const [nombre, datos] of Object.entries(parsed.usuarios)) {
      usuariosNormalizados[nombre] = normalizarPerfilUsuario(datos);
    }
    if (!usuariosNormalizados.Invitado) {
      usuariosNormalizados.Invitado = crearPerfilUsuario(null);
    }

    return {
      usuarioActivo: parsed.usuarioActivo || 'Invitado',
      sesionIniciada: Boolean(parsed.sesionIniciada),
      usuarios: usuariosNormalizados
    };
  } catch {
    return estadoInicial();
  }
}

export function guardarEstadoProgreso(estado) {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(estado));
}

// Devuelve true si el perfil quedó guardado en la nube.
export async function sincronizarPerfilEnNube(usuario, perfil) {
  if (!usuario || usuario === 'Invitado') return false;
  const { passwordHash, ...datosPerfil } = normalizarPerfilUsuario(perfil);
  if (!passwordHash) return false;

  try {
    const { error } = await supabase.from('perfiles_progreso').upsert(
      {
        usuario,
        password_hash: passwordHash,
        datos_perfil: { ...datosPerfil, habitacion: exportarHabitacion(usuario) },
        actualizado_en: new Date().toISOString()
      },
      { onConflict: 'usuario' }
    );
    if (error) console.error('No se pudo sincronizar el perfil:', error.message);
    return !error;
  } catch {
    // Si falla la red, el progreso sigue guardado en localStorage
    return false;
  }
}

// Guarda en la nube la sala del usuario activo (granitos, compras y posiciones).
export function sincronizarHabitacionEnNube() {
  const estado = cargarEstadoProgreso();
  if (!estado.sesionIniciada) return;
  void sincronizarPerfilEnNube(estado.usuarioActivo, estado.usuarios[estado.usuarioActivo]);
}

export async function refrescarPerfilActivoDesdeNube() {
  const estado = cargarEstadoProgreso();
  const user = estado.usuarioActivo;
  if (!estado.sesionIniciada || !user || user === 'Invitado') {
    return estado;
  }

  try {
    const { data, error } = await supabase
      .from('perfiles_progreso')
      .select('usuario, password_hash, datos_perfil')
      .eq('usuario', user)
      .maybeSingle();

    if (error || !data) return estado;

    importarHabitacion(user, data.datos_perfil?.habitacion);

    // Se relee: puede haberse jugado algo mientras respondía la red
    const estadoActual = cargarEstadoProgreso();
    if (estadoActual.usuarioActivo !== user || !estadoActual.sesionIniciada) return estadoActual;
    const local = normalizarPerfilUsuario(estadoActual.usuarios[user]);
    const remoto = normalizarPerfilUsuario({
      ...(data.datos_perfil || {}),
      passwordHash: data.password_hash || local.passwordHash
    });

    const juegosFusionados = { ...remoto.juegos };
    for (const [idJuego, infoLocal] of Object.entries(local.juegos)) {
      const infoRemota = juegosFusionados[idJuego];
      if (!infoRemota) {
        juegosFusionados[idJuego] = {
          ...infoLocal,
          totalNiveles: NIVELES_POR_JUEGO
        };
      } else {
        const nivelesUnidos = Array.from(
          new Set([
            ...(infoRemota.nivelesCompletados || []),
            ...(infoLocal.nivelesCompletados || [])
          ])
        ).sort((a, b) => a - b);
        const totalNiveles = NIVELES_POR_JUEGO;
        juegosFusionados[idJuego] = {
          ...infoRemota,
          nivelesCompletados: nivelesUnidos,
          nivelSeleccionado: infoLocal.nivelSeleccionado || infoRemota.nivelSeleccionado || null,
          totalNiveles,
          partidas: Math.max(infoRemota.partidas || 0, infoLocal.partidas || 0),
          victorias: Math.max(infoRemota.victorias || 0, infoLocal.victorias || 0),
          completado: nivelesUnidos.length >= totalNiveles,
          ultimaActualizacion:
            (infoLocal.ultimaActualizacion || '') > (infoRemota.ultimaActualizacion || '')
              ? infoLocal.ultimaActualizacion
              : infoRemota.ultimaActualizacion
        };
      }
    }

    const fusionado = {
      passwordHash: data.password_hash || local.passwordHash,
      juegos: juegosFusionados,
      // La racha buena es la de la actividad más reciente, no la más alta
      rachaActual:
        (local.ultimaFechaActividad || '') === (remoto.ultimaFechaActividad || '')
          ? Math.max(remoto.rachaActual, local.rachaActual)
          : (local.ultimaFechaActividad || '') > (remoto.ultimaFechaActividad || '')
            ? local.rachaActual
            : remoto.rachaActual,
      mejorRacha: Math.max(remoto.mejorRacha, local.mejorRacha),
      ultimaFechaActividad:
        (local.ultimaFechaActividad || '') > (remoto.ultimaFechaActividad || '')
          ? local.ultimaFechaActividad
          : remoto.ultimaFechaActividad,
      ultimaFechaRetoDiario:
        (local.ultimaFechaRetoDiario || '') > (remoto.ultimaFechaRetoDiario || '')
          ? local.ultimaFechaRetoDiario
          : remoto.ultimaFechaRetoDiario,
      insigniasNotificadas: Array.from(
        new Set([...remoto.insigniasNotificadas, ...local.insigniasNotificadas])
      ),
      retosCompletados: Array.from(
        new Set([...remoto.retosCompletados, ...local.retosCompletados])
      ).sort()
    };

    estadoActual.usuarios[user] = fusionado;
    guardarEstadoProgreso(estadoActual);
    void sincronizarPerfilEnNube(user, fusionado);
    return estadoActual;
  } catch {
    return estado;
  }
}

export async function obtenerTodosLosPerfilesNube() {
  const { data, error } = await supabase
    .from('perfiles_progreso')
    .select('usuario, datos_perfil, actualizado_en')
    .order('actualizado_en', { ascending: false });

  if (error) {
    throw new Error(error.message || 'No se pudieron cargar los perfiles de Supabase.');
  }

  return (data || []).map((fila) => ({
    usuario: fila.usuario,
    actualizadoEn: fila.actualizado_en,
    perfil: normalizarPerfilUsuario(fila.datos_perfil)
  }));
}

export function marcarInsigniasComoNotificadas(estado, idsInsignias = []) {
  if (!Array.isArray(idsInsignias) || idsInsignias.length === 0) {
    return estado;
  }
  const actual = cargarEstadoProgreso();
  const base = estado && estado.usuarios ? estado : actual;
  const user = base.usuarioActivo || 'Invitado';
  const perfil = normalizarPerfilUsuario(base.usuarios[user]);
  const combinadas = Array.from(new Set([...perfil.insigniasNotificadas, ...idsInsignias]));

  const perfilActualizado = {
    ...perfil,
    insigniasNotificadas: combinadas
  };

  const siguienteEstado = {
    ...base,
    usuarios: {
      ...base.usuarios,
      [user]: perfilActualizado
    }
  };

  guardarEstadoProgreso(siguienteEstado);
  if (base.sesionIniciada && user !== 'Invitado') {
    void sincronizarPerfilEnNube(user, perfilActualizado);
  }
  return siguienteEstado;
}

// Busca una cuenta sin distinguir mayúsculas: el teclado del iPad suele poner la primera en mayúscula.
async function buscarCuentaEnNube(nombre) {
  const patron = nombre.replace(/[\\%_]/g, '\\$&');
  const { data, error } = await supabase
    .from('perfiles_progreso')
    .select('usuario, password_hash, datos_perfil')
    .ilike('usuario', patron)
    .limit(5);
  if (error) throw new Error(error.message);
  return data.find((fila) => fila.usuario === nombre) || data[0] || null;
}

export async function registrarUsuarioConPassword(nombre, password) {
  const limpio = (nombre || '').trim();
  const clave = String(password || '');
  const estado = cargarEstadoProgreso();

  if (!limpio) {
    return { ok: false, error: 'Escribe un nombre de usuario.', estado };
  }
  if (limpio.toLowerCase() === 'invitado') {
    return { ok: false, error: 'El nombre "Invitado" está reservado.', estado };
  }
  if (clave.length < 4) {
    return { ok: false, error: 'La contraseña debe tener al menos 4 caracteres.', estado };
  }

  const yaExiste = {
    ok: false,
    error: 'Ese usuario ya existe. Usa «Iniciar sesión» con su contraseña.',
    estado
  };
  if (estado.usuarios[limpio]?.passwordHash) return yaExiste;
  try {
    if (await buscarCuentaEnNube(limpio)) return yaExiste;
  } catch {
    return {
      ok: false,
      error: 'No hay conexión con el servidor de cuentas. Inténtalo de nuevo en un momento.',
      estado
    };
  }

  const passwordHash = await hashPassword(clave);
  // Lo jugado como invitado en este dispositivo pasa a la cuenta nueva
  const nuevoPerfil = { ...normalizarPerfilUsuario(estado.usuarios.Invitado), passwordHash };
  importarHabitacion(limpio, exportarHabitacion('Invitado'));
  const guardado = await sincronizarPerfilEnNube(limpio, nuevoPerfil);
  if (!guardado) {
    return {
      ok: false,
      error: 'No se ha podido guardar la cuenta. Inténtalo de nuevo en un momento.',
      estado
    };
  }
  estado.usuarios.Invitado = crearPerfilUsuario(null);
  importarHabitacion('Invitado', { ...ESTADO_INICIAL_HABITACION, modificada: Date.now() });
  estado.usuarios[limpio] = nuevoPerfil;
  estado.usuarioActivo = limpio;
  estado.sesionIniciada = true;
  guardarEstadoProgreso(estado);

  return { ok: true, estado };
}

export async function iniciarSesionConPassword(nombre, password) {
  const limpio = (nombre || '').trim();
  const clave = String(password || '');
  const estado = cargarEstadoProgreso();

  if (!limpio) {
    return { ok: false, error: 'Introduce tu nombre de usuario.', estado };
  }

  if (limpio === 'Invitado') {
    estado.usuarioActivo = 'Invitado';
    estado.sesionIniciada = false;
    guardarEstadoProgreso(estado);
    return { ok: true, estado };
  }

  const hashIntento = await hashPassword(clave);

  try {
    const remoto = await buscarCuentaEnNube(limpio);

    if (remoto) {
      if (hashIntento !== remoto.password_hash) {
        return { ok: false, error: 'Contraseña incorrecta.', estado };
      }
      const perfilNube = normalizarPerfilUsuario({
        ...(remoto.datos_perfil || {}),
        passwordHash: remoto.password_hash
      });
      importarHabitacion(remoto.usuario, remoto.datos_perfil?.habitacion);
      estado.usuarios[remoto.usuario] = perfilNube;
      estado.usuarioActivo = remoto.usuario;
      estado.sesionIniciada = true;
      guardarEstadoProgreso(estado);
      return { ok: true, estado };
    }
  } catch {
    // Fallback a cuenta local si no hay conexión
  }

  const cuenta = estado.usuarios[limpio];
  if (!cuenta || !cuenta.passwordHash) {
    return {
      ok: false,
      error: 'No existe ninguna cuenta con ese usuario. Puedes crearla en "Crear cuenta".',
      estado
    };
  }

  if (hashIntento !== cuenta.passwordHash) {
    return { ok: false, error: 'Contraseña incorrecta.', estado };
  }

  estado.usuarioActivo = limpio;
  estado.sesionIniciada = true;
  guardarEstadoProgreso(estado);
  await sincronizarPerfilEnNube(limpio, cuenta);
  return { ok: true, estado };
}

export function cerrarSesionUsuario() {
  const estado = cargarEstadoProgreso();
  estado.usuarioActivo = 'Invitado';
  estado.sesionIniciada = false;
  guardarEstadoProgreso(estado);
  return estado;
}

function actualizarRachaEnPerfil(perfil, ahora = new Date()) {
  const hoy = obtenerClaveFechaLocal(ahora);
  const ayer = obtenerClaveFechaAyer(ahora);
  const normalizado = normalizarPerfilUsuario(perfil);

  if (normalizado.ultimaFechaActividad === hoy) {
    return normalizado;
  }

  const nuevaRacha =
    normalizado.ultimaFechaActividad === ayer
      ? Math.max(1, normalizado.rachaActual + 1)
      : 1;

  return {
    ...normalizado,
    rachaActual: nuevaRacha,
    mejorRacha: Math.max(normalizado.mejorRacha, nuevaRacha),
    ultimaFechaActividad: hoy
  };
}

function asegurarRegistroJuego(estado, idJuego, listaJuegos = CATALOGO_PROGRESO) {
  const user = estado.usuarioActivo || 'Invitado';
  if (!estado.usuarios[user]) {
    estado.usuarios[user] = crearPerfilUsuario(null);
  }
  const metaJuego = listaJuegos.find((j) => j.id === idJuego);
  const totalNiveles = metaJuego?.totalNiveles || NIVELES_POR_JUEGO;

  const actual = estado.usuarios[user].juegos[idJuego] || {
    nivelesCompletados: [],
    nivelSeleccionado: null,
    totalNiveles,
    partidas: 0,
    victorias: 0,
    completado: false,
    ultimaActualizacion: null
  };

  return { user, totalNiveles, actual };
}

export function seleccionarNivelJuego(idJuego, nivel, listaJuegos = CATALOGO_PROGRESO) {
  const estado = cargarEstadoProgreso();
  const { user, totalNiveles, actual } = asegurarRegistroJuego(estado, idJuego, listaJuegos);
  const nivelValido =
    nivel === null || nivel === undefined
      ? null
      : Math.min(totalNiveles, Math.max(1, Number(nivel) || 1));

  const perfilActualizado = {
    ...estado.usuarios[user],
    juegos: {
      ...estado.usuarios[user].juegos,
      [idJuego]: {
        ...actual,
        nivelSeleccionado: nivelValido,
        totalNiveles
      }
    }
  };

  estado.usuarios[user] = perfilActualizado;
  guardarEstadoProgreso(estado);
  return estado;
}

export function registrarPartidaJugada(idJuego, listaJuegos = CATALOGO_PROGRESO) {
  const estado = cargarEstadoProgreso();
  const { user, totalNiveles, actual } = asegurarRegistroJuego(estado, idJuego, listaJuegos);
  const perfilConRacha = actualizarRachaEnPerfil(estado.usuarios[user]);

  const perfilActualizado = {
    ...perfilConRacha,
    juegos: {
      ...perfilConRacha.juegos,
      [idJuego]: {
        ...actual,
        totalNiveles,
        partidas: (actual.partidas || 0) + 1,
        ultimaActualizacion: new Date().toISOString()
      }
    }
  };

  estado.usuarios[user] = perfilActualizado;
  guardarEstadoProgreso(estado);
  if (estado.sesionIniciada && user !== 'Invitado') {
    void sincronizarPerfilEnNube(user, perfilActualizado);
  }
  return estado;
}

export function registrarNivelCompletado(
  idJuego,
  nivelEspecifico = null,
  listaJuegos = CATALOGO_PROGRESO
) {
  const estado = cargarEstadoProgreso();
  const { user, totalNiveles, actual } = asegurarRegistroJuego(estado, idJuego, listaJuegos);
  const perfilConRacha = actualizarRachaEnPerfil(estado.usuarios[user]);

  const setNiveles = new Set(actual.nivelesCompletados || []);

  if (typeof nivelEspecifico === 'number' && nivelEspecifico >= 1) {
    setNiveles.add(Math.min(nivelEspecifico, totalNiveles));
  } else {
    for (let n = 1; n <= totalNiveles; n += 1) {
      if (!setNiveles.has(n)) {
        setNiveles.add(n);
        break;
      }
    }
  }

  const nivelesArray = Array.from(setNiveles).sort((a, b) => a - b);
  const completado = nivelesArray.length >= totalNiveles;

  const perfilActualizado = {
    ...perfilConRacha,
    juegos: {
      ...perfilConRacha.juegos,
      [idJuego]: {
        nivelesCompletados: nivelesArray,
        nivelSeleccionado: null,
        totalNiveles,
        partidas: Math.max(actual.partidas || 0, 1),
        victorias: (actual.victorias || 0) + 1,
        completado,
        ultimaActualizacion: new Date().toISOString()
      }
    }
  };

  estado.usuarios[user] = perfilActualizado;
  guardarEstadoProgreso(estado);
  if (estado.sesionIniciada && user !== 'Invitado') {
    void sincronizarPerfilEnNube(user, perfilActualizado);
  }
  return estado;
}

export function registrarRetoDiarioCompletado(idJuego, listaJuegos = CATALOGO_PROGRESO, fecha = null) {
  const estado = cargarEstadoProgreso();
  const user = estado.usuarioActivo || 'Invitado';
  if (!estado.usuarios[user]) {
    estado.usuarios[user] = crearPerfilUsuario(null);
  }
  const hoy = obtenerClaveFechaLocal();
  const fechaReto = fecha || hoy;
  const perfilConRacha = actualizarRachaEnPerfil(estado.usuarios[user]);
  const registroJuego = idJuego
    ? asegurarRegistroJuego(
        { ...estado, usuarios: { ...estado.usuarios, [user]: perfilConRacha } },
        idJuego,
        listaJuegos
      )
    : null;

  const perfilActualizado = {
    ...perfilConRacha,
    ultimaFechaRetoDiario: fechaReto === hoy ? hoy : perfilConRacha.ultimaFechaRetoDiario,
    retosCompletados: Array.from(new Set([...perfilConRacha.retosCompletados, fechaReto])).sort(),
    juegos: registroJuego
      ? {
          ...perfilConRacha.juegos,
          [idJuego]: {
            ...registroJuego.actual,
            totalNiveles: registroJuego.totalNiveles,
            partidas: Math.max(registroJuego.actual.partidas || 0, 1),
            victorias: (registroJuego.actual.victorias || 0) + 1,
            ultimaActualizacion: new Date().toISOString()
          }
        }
      : perfilConRacha.juegos
  };

  estado.usuarios[user] = perfilActualizado;
  guardarEstadoProgreso(estado);
  if (estado.sesionIniciada && user !== 'Invitado') {
    void sincronizarPerfilEnNube(user, perfilActualizado);
  }
  return estado;
}

export function obtenerSemillaNivel(idJuego, nivel = 1) {
  const nivelSeguro = Math.min(NIVELES_POR_JUEGO, Math.max(1, Number(nivel) || 1));
  const texto = `${idJuego}::nivel::${nivelSeguro}`;
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i += 1) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) || 1;
}

export function obtenerRetoDelDia(todos = CATALOGO_PROGRESO, fecha = new Date()) {
  // El duelo necesita dos personas: no puede ser el reto diario
  const listaJuegos = todos.filter((j) => j.id !== 'codigo-cooperativo');
  if (!listaJuegos.length) return null;
  const clave = obtenerClaveFechaLocal(fecha);
  let hash = 0;
  for (let i = 0; i < clave.length; i += 1) {
    hash = (hash * 31 + clave.charCodeAt(i)) >>> 0;
  }
  const indice = hash % listaJuegos.length;
  const juego = listaJuegos[indice];
  const nivelDiario = (hash % NIVELES_POR_JUEGO) + 1;
  return {
    fecha: clave,
    juego,
    nivelDiario,
    semillaDiaria: obtenerSemillaNivel(`${juego.id}:diario:${clave}`, nivelDiario)
  };
}

// Los retos de los últimos días, del más antiguo a hoy.
export function obtenerRetosRecientes(listaJuegos = CATALOGO_PROGRESO, dias = 7) {
  return Array.from({ length: dias }, (_, i) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - (dias - 1 - i));
    return { ...obtenerRetoDelDia(listaJuegos, fecha), dia: fecha };
  });
}

function primerNivelPendiente(nivelesCompletados = []) {
  const hechos = new Set(nivelesCompletados);
  for (let n = 1; n <= NIVELES_POR_JUEGO; n += 1) if (!hechos.has(n)) return n;
  return NIVELES_POR_JUEGO;
}

export function calcularResumenUsuario(estado, listaJuegos = CATALOGO_PROGRESO) {
  const user = estado.usuarioActivo || 'Invitado';
  const datosUser = normalizarPerfilUsuario(estado.usuarios[user]);
  const hoy = obtenerClaveFechaLocal();
  const ayer = obtenerClaveFechaAyer();

  const rachaActiva =
    datosUser.ultimaFechaActividad === hoy || datosUser.ultimaFechaActividad === ayer
      ? datosUser.rachaActual
      : 0;

  let juegosCompletados = 0;
  let nivelesSuperados = 0;
  let nivelesTotales = 0;
  let partidasTotales = 0;
  let victoriasTotales = 0;

  const detalle = listaJuegos.map((juego) => {
    const info = datosUser.juegos[juego.id];
    const totalNiveles = NIVELES_POR_JUEGO;
    const superados = Math.min(info?.nivelesCompletados?.length || 0, totalNiveles);
    const completado = Boolean(info?.completado || superados >= totalNiveles);
    const porcentajeJuego = Math.round((superados / totalNiveles) * 100);
    const jugadoHoy =
      typeof info?.ultimaActualizacion === 'string' &&
      obtenerClaveFechaLocal(new Date(info.ultimaActualizacion)) === hoy;
    const nivelSiguientePendiente = primerNivelPendiente(info?.nivelesCompletados);
    const nivelSeleccionado =
      typeof info?.nivelSeleccionado === 'number' &&
      info.nivelSeleccionado >= 1 &&
      info.nivelSeleccionado <= totalNiveles
        ? info.nivelSeleccionado
        : null;
    const nivelActual = nivelSeleccionado || nivelSiguientePendiente;

    nivelesTotales += totalNiveles;
    nivelesSuperados += superados;
    partidasTotales += info?.partidas || 0;
    victoriasTotales += info?.victorias || 0;
    if (completado) juegosCompletados += 1;

    return {
      id: juego.id,
      nombre: juego.nombre || juego.titulo || juego.id,
      superados,
      nivelActual,
      nivelSiguientePendiente,
      nivelSeleccionado,
      totalNiveles,
      completado,
      porcentaje: porcentajeJuego,
      partidas: info?.partidas || 0,
      victorias: info?.victorias || 0,
      jugadoHoy,
      ultimaActualizacion: info?.ultimaActualizacion || null
    };
  });

  const juegosIniciados = detalle.filter(
    (item) => item.partidas > 0 || item.superados > 0
  ).length;

  const porcentaje =
    nivelesTotales > 0 ? Math.round((nivelesSuperados / nivelesTotales) * 100) : 0;

  return {
    usuario: user,
    sesionIniciada: Boolean(estado.sesionIniciada),
    juegosCompletados,
    juegosIniciados,
    totalActividades: listaJuegos.length,
    nivelesSuperados,
    nivelesTotales,
    partidasTotales,
    victoriasTotales,
    rachaActual: rachaActiva,
    mejorRacha: Math.max(datosUser.mejorRacha, rachaActiva),
    jugadoHoy: datosUser.ultimaFechaActividad === hoy,
    retoDiarioCompletadoHoy: datosUser.ultimaFechaRetoDiario === hoy,
    insigniasNotificadas: datosUser.insigniasNotificadas,
    retosCompletados: datosUser.retosCompletados,
    porcentaje: Math.min(100, Math.max(0, porcentaje)),
    detalle
  };
}

export function calcularInsigniasUsuario(resumen) {
  const totalJuegos = resumen?.totalActividades || CATALOGO_PROGRESO.length || 15;
  const iniciados = resumen?.juegosIniciados || 0;
  const completados = resumen?.juegosCompletados || 0;
  const niveles = resumen?.nivelesSuperados || 0;
  const rachaMax = Math.max(resumen?.rachaActual || 0, resumen?.mejorRacha || 0);

  const definiciones = [
    {
      id: 'primer-paso',
      titulo: 'Primer paso',
      descripcion: 'Supera tu primer nivel en cualquier actividad.',
      icono: 'Compass',
      actual: Math.min(niveles, 1),
      objetivo: 1,
      unidad: 'nivel'
    },
    {
      id: 'racha-3',
      titulo: 'Constancia inicial',
      descripcion: 'Mantén una racha de 3 días jugando.',
      icono: 'Flame',
      actual: Math.min(rachaMax, 3),
      objetivo: 3,
      unidad: 'días'
    },
    {
      id: 'racha-7',
      titulo: 'Semana imparable',
      descripcion: 'Alcanza una racha de 7 días consecutivos.',
      icono: 'Zap',
      actual: Math.min(rachaMax, 7),
      objetivo: 7,
      unidad: 'días'
    },
    {
      id: 'explorador-5',
      titulo: 'Explorador curioso',
      descripcion: 'Juega al menos 5 actividades distintas.',
      icono: 'LayoutGrid',
      actual: Math.min(iniciados, 5),
      objetivo: 5,
      unidad: 'juegos'
    },
    {
      id: 'explorador-total',
      titulo: 'Coleccionista total',
      descripcion: `Prueba las ${totalJuegos} actividades de El hiper foco de Nes.`,
      icono: 'Sparkles',
      actual: Math.min(iniciados, totalJuegos),
      objetivo: totalJuegos,
      unidad: 'juegos'
    },
    {
      id: 'dominio-1',
      titulo: 'Primer dominio',
      descripcion: `Completa los ${NIVELES_POR_JUEGO} niveles de 1 actividad.`,
      icono: 'Award',
      actual: Math.min(completados, 1),
      objetivo: 1,
      unidad: 'juego'
    },
    {
      id: 'dominio-5',
      titulo: 'Mente versátil',
      descripcion: `Completa los ${NIVELES_POR_JUEGO} niveles en al menos 5 actividades.`,
      icono: 'Medal',
      actual: Math.min(completados, 5),
      objetivo: 5,
      unidad: 'juegos'
    },
    {
      id: 'maestro-total',
      titulo: 'Maestro del hiper foco',
      descripcion: `Completa los ${NIVELES_POR_JUEGO} niveles en las ${totalJuegos} actividades.`,
      icono: 'Crown',
      actual: Math.min(completados, totalJuegos),
      objetivo: totalJuegos,
      unidad: 'juegos'
    }
  ];

  return definiciones.map((item) => {
    const desbloqueada = item.actual >= item.objetivo;
    const porcentaje = Math.min(100, Math.round((item.actual / item.objetivo) * 100));
    return {
      ...item,
      desbloqueada,
      porcentaje,
      progresoTexto: `${item.actual}/${item.objetivo} ${item.unidad}`
    };
  });
}