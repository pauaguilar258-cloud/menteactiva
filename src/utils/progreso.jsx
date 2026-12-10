import { supabase } from './supabaseClient';

const CLAVE_STORAGE = 'menteactiva_progreso_v2';

export const CATALOGO_PROGRESO = [
  { id: 'palabra-secreta', nombre: 'Palabra Secreta', totalNiveles: 3 },
  { id: 'conexiones', nombre: 'Conexión de Palabras', totalNiveles: 4 },
  { id: 'cifras', nombre: 'Cálculo Exprés', totalNiveles: 3 },
  { id: 'sudoku', nombre: 'Sudoku Lógico', totalNiveles: 3 },
  { id: 'panal', nombre: 'El Panal de Letras', totalNiveles: 3 },
  { id: 'timeline', nombre: 'Línea del Tiempo', totalNiveles: 3 },
  { id: 'sopa', nombre: 'Sopa de Letras', totalNiveles: 3 },
  { id: 'autodefinido', nombre: 'Mini-Crucigrama', totalNiveles: 3 },
  { id: 'secuencias', nombre: 'Secuencias Lógicas', totalNiveles: 4 },
  { id: 'criptograma', nombre: 'Criptograma', totalNiveles: 3 },
  { id: 'escalera', nombre: 'Escalera de Palabras', totalNiveles: 4 },
  { id: 'nonograma', nombre: 'Nonograma', totalNiveles: 3 },
  { id: 'estimacion', nombre: 'Estimación Rápida', totalNiveles: 3 },
  { id: 'deduccion', nombre: 'Reglas y Deducción', totalNiveles: 3 }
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
    insigniasNotificadas: []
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
    insigniasNotificadas: Array.isArray(base.insigniasNotificadas)
      ? base.insigniasNotificadas
      : []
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

export async function sincronizarPerfilEnNube(usuario, perfil) {
  if (!usuario || usuario === 'Invitado') return;
  const normalizado = normalizarPerfilUsuario(perfil);
  if (!normalizado.passwordHash) return;

  try {
    const { passwordHash, ...datosSinHash } = normalizado;
    await supabase.from('perfiles_progreso').upsert(
      {
        usuario,
        password_hash: passwordHash,
        datos_perfil: datosSinHash,
        actualizado_en: new Date().toISOString()
      },
      { onConflict: 'usuario' }
    );
  } catch {
    // Si falla la red, el progreso sigue guardado en localStorage
  }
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

    const local = normalizarPerfilUsuario(estado.usuarios[user]);
    const remoto = normalizarPerfilUsuario({
      ...(data.datos_perfil || {}),
      passwordHash: data.password_hash || local.passwordHash
    });

    const juegosFusionados = { ...remoto.juegos };
    for (const [idJuego, infoLocal] of Object.entries(local.juegos)) {
      const infoRemota = juegosFusionados[idJuego];
      if (!infoRemota) {
        juegosFusionados[idJuego] = infoLocal;
      } else {
        const nivelesUnidos = Array.from(
          new Set([
            ...(infoRemota.nivelesCompletados || []),
            ...(infoLocal.nivelesCompletados || [])
          ])
        ).sort((a, b) => a - b);
        const totalNiveles = infoRemota.totalNiveles || infoLocal.totalNiveles || 3;
        juegosFusionados[idJuego] = {
          ...infoRemota,
          nivelesCompletados: nivelesUnidos,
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
      rachaActual: Math.max(remoto.rachaActual, local.rachaActual),
      mejorRacha: Math.max(remoto.mejorRacha, local.mejorRacha),
      ultimaFechaActividad:
        (local.ultimaFechaActividad || '') > (remoto.ultimaFechaActividad || '')
          ? local.ultimaFechaActividad
          : remoto.ultimaFechaActividad,
      insigniasNotificadas: Array.from(
        new Set([...remoto.insigniasNotificadas, ...local.insigniasNotificadas])
      )
    };

    estado.usuarios[user] = fusionado;
    guardarEstadoProgreso(estado);
    void sincronizarPerfilEnNube(user, fusionado);
    return estado;
  } catch {
    return estado;
  }
}

export async function obtenerTodosLosPerfilesNube() {
  const { data, error } = await supabase
    .from('perfiles_progreso')
    .select('usuario, password_hash, datos_perfil, actualizado_en')
    .order('actualizado_en', { ascending: false });

  if (error) {
    throw new Error(error.message || 'No se pudieron cargar los perfiles de Supabase.');
  }

  return (data || []).map((fila) => ({
    usuario: fila.usuario,
    actualizadoEn: fila.actualizado_en,
    perfil: normalizarPerfilUsuario({
      ...(fila.datos_perfil || {}),
      passwordHash: fila.password_hash
    })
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

  try {
    const { data: existente } = await supabase
      .from('perfiles_progreso')
      .select('usuario')
      .eq('usuario', limpio)
      .maybeSingle();

    if (existente || (estado.usuarios[limpio] && estado.usuarios[limpio].passwordHash)) {
      return {
        ok: false,
        error: 'Ese usuario ya existe. Usa "Iniciar sesión" con su contraseña.',
        estado
      };
    }
  } catch {
    if (estado.usuarios[limpio] && estado.usuarios[limpio].passwordHash) {
      return {
        ok: false,
        error: 'Ese usuario ya existe. Usa "Iniciar sesión" con su contraseña.',
        estado
      };
    }
  }

  const passwordHash = await hashPassword(clave);
  const nuevoPerfil = crearPerfilUsuario(passwordHash);
  estado.usuarios[limpio] = nuevoPerfil;
  estado.usuarioActivo = limpio;
  estado.sesionIniciada = true;
  guardarEstadoProgreso(estado);
  await sincronizarPerfilEnNube(limpio, nuevoPerfil);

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
    const { data: remoto } = await supabase
      .from('perfiles_progreso')
      .select('usuario, password_hash, datos_perfil')
      .eq('usuario', limpio)
      .maybeSingle();

    if (remoto) {
      if (hashIntento !== remoto.password_hash) {
        return { ok: false, error: 'Contraseña incorrecta.', estado };
      }
      const perfilNube = normalizarPerfilUsuario({
        ...(remoto.datos_perfil || {}),
        passwordHash: remoto.password_hash
      });
      estado.usuarios[limpio] = perfilNube;
      estado.usuarioActivo = limpio;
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
  const totalNiveles = metaJuego?.totalNiveles || 3;

  const actual = estado.usuarios[user].juegos[idJuego] || {
    nivelesCompletados: [],
    totalNiveles,
    partidas: 0,
    victorias: 0,
    completado: false,
    ultimaActualizacion: null
  };

  return { user, totalNiveles, actual };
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
        totalNiveles,
        partidas: (actual.partidas || 0) + 1,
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

export function obtenerRetoDelDia(listaJuegos = CATALOGO_PROGRESO, fecha = new Date()) {
  if (!listaJuegos.length) return null;
  const clave = obtenerClaveFechaLocal(fecha);
  let hash = 0;
  for (let i = 0; i < clave.length; i += 1) {
    hash = (hash * 31 + clave.charCodeAt(i)) >>> 0;
  }
  const indice = hash % listaJuegos.length;
  return {
    fecha: clave,
    juego: listaJuegos[indice]
  };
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
    const totalNiveles = juego.totalNiveles || info?.totalNiveles || 3;
    const superados = Math.min(info?.nivelesCompletados?.length || 0, totalNiveles);
    const completado = Boolean(info?.completado || superados >= totalNiveles);
    const porcentajeJuego = Math.round((superados / totalNiveles) * 100);
    const jugadoHoy =
      typeof info?.ultimaActualizacion === 'string' &&
      obtenerClaveFechaLocal(new Date(info.ultimaActualizacion)) === hoy;

    nivelesTotales += totalNiveles;
    nivelesSuperados += superados;
    partidasTotales += info?.partidas || 0;
    victoriasTotales += info?.victorias || 0;
    if (completado) juegosCompletados += 1;

    return {
      id: juego.id,
      nombre: juego.nombre || juego.titulo || juego.id,
      superados,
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
    insigniasNotificadas: datosUser.insigniasNotificadas,
    porcentaje: Math.min(100, Math.max(0, porcentaje)),
    detalle
  };
}

export function calcularInsigniasUsuario(resumen) {
  const totalJuegos = resumen?.totalActividades || CATALOGO_PROGRESO.length || 14;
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
      descripcion: 'Completa todos los niveles de 1 actividad.',
      icono: 'Award',
      actual: Math.min(completados, 1),
      objetivo: 1,
      unidad: 'juego'
    },
    {
      id: 'dominio-5',
      titulo: 'Mente versátil',
      descripcion: 'Completa al 100 % al menos 5 actividades.',
      icono: 'Medal',
      actual: Math.min(completados, 5),
      objetivo: 5,
      unidad: 'juegos'
    },
    {
      id: 'maestro-total',
      titulo: 'Maestro del hiper foco',
      descripcion: `Completa al 100 % las ${totalJuegos} actividades.`,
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
