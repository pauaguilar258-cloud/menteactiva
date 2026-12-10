import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft, ShieldCheck, Lock, RefreshCw, Users, Trophy,
  Flame, Award, Search, ChevronDown, ChevronUp, CheckCircle2,
  Compass, Zap, LayoutGrid, Sparkles, Medal, Crown, BarChart3
} from 'lucide-react';
import {
  obtenerTodosLosPerfilesNube,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

const CLAVE_ADMIN = 'nes2026';
const SESSION_ADMIN_KEY = 'nes_admin_desbloqueado';

const ICONOS_INSIGNIA = {
  Compass,
  Flame,
  Zap,
  LayoutGrid,
  Sparkles,
  Award,
  Medal,
  Crown
};

function IconoInsignia({ nombre, className }) {
  const Icono = ICONOS_INSIGNIA[nombre] || Award;
  return <Icono className={className} />;
}

function formatearFechaCorta(iso) {
  if (!iso) return 'Sin actividad';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Sin actividad';
  }
}

export default function PanelAdmin({ listaJuegos = CATALOGO_PROGRESO, alVolver }) {
  const [autorizado, setAutorizado] = useState(
    () => sessionStorage.getItem(SESSION_ADMIN_KEY) === '1'
  );
  const [claveInput, setClaveInput] = useState('');
  const [errorClave, setErrorClave] = useState('');

  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');
  const [registros, setRegistros] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('progreso');
  const [usuarioExpandido, setUsuarioExpandido] = useState(null);

  const cargarDatos = async () => {
    setCargando(true);
    setErrorCarga('');
    try {
      const filas = await obtenerTodosLosPerfilesNube();
      setRegistros(filas);
    } catch (err) {
      setErrorCarga(err.message || 'Error conectando con Supabase.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (autorizado) {
      cargarDatos();
    }
  }, [autorizado]);

  const intentarAcceso = (e) => {
    e.preventDefault();
    if (claveInput.trim() === CLAVE_ADMIN) {
      sessionStorage.setItem(SESSION_ADMIN_KEY, '1');
      setAutorizado(true);
      setErrorClave('');
    } else {
      setErrorClave('Clave de administrador incorrecta.');
    }
  };

  const jugadoresAnalizados = useMemo(() => {
    return registros.map((item) => {
      const estadoSimulado = {
        usuarioActivo: item.usuario,
        sesionIniciada: true,
        usuarios: {
          [item.usuario]: item.perfil
        }
      };
      const resumen = calcularResumenUsuario(estadoSimulado, listaJuegos);
      const insignias = calcularInsigniasUsuario(resumen);
      const desbloqueadas = insignias.filter((i) => i.desbloqueada);

      return {
        usuario: item.usuario,
        actualizadoEn: item.actualizadoEn,
        resumen,
        insignias,
        totalDesbloqueadas: desbloqueadas.length
      };
    });
  }, [registros, listaJuegos]);

  const metricasGlobales = useMemo(() => {
    const totalUsuarios = jugadoresAnalizados.length;
    if (totalUsuarios === 0) {
      return {
        totalUsuarios: 0,
        mediaProgreso: 0,
        nivelesTotales: 0,
        partidasTotales: 0,
        insigniasTotales: 0,
        rankingJuegos: []
      };
    }

    const sumaPorcentaje = jugadoresAnalizados.reduce((acc, j) => acc + j.resumen.porcentaje, 0);
    const nivelesTotales = jugadoresAnalizados.reduce((acc, j) => acc + j.resumen.nivelesSuperados, 0);
    const partidasTotales = jugadoresAnalizados.reduce((acc, j) => acc + j.resumen.partidasTotales, 0);
    const insigniasTotales = jugadoresAnalizados.reduce((acc, j) => acc + j.totalDesbloqueadas, 0);

    const rankingJuegos = listaJuegos
      .map((juego) => {
        let partidas = 0;
        let completados = 0;
        for (const j of jugadoresAnalizados) {
          const det = j.resumen.detalle.find((d) => d.id === juego.id);
          if (det) {
            partidas += det.partidas;
            if (det.completado) completados += 1;
          }
        }
        return {
          id: juego.id,
          nombre: juego.titulo || juego.nombre,
          partidas,
          completados
        };
      })
      .sort((a, b) => b.partidas - a.partidas);

    return {
      totalUsuarios,
      mediaProgreso: Math.round(sumaPorcentaje / totalUsuarios),
      nivelesTotales,
      partidasTotales,
      insigniasTotales,
      rankingJuegos
    };
  }, [jugadoresAnalizados, listaJuegos]);

  const jugadoresFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const filtrados = q
      ? jugadoresAnalizados.filter((j) => j.usuario.toLowerCase().includes(q))
      : jugadoresAnalizados;

    return [...filtrados].sort((a, b) => {
      if (orden === 'racha') return b.resumen.rachaActual - a.resumen.rachaActual;
      if (orden === 'insignias') return b.totalDesbloqueadas - a.totalDesbloqueadas;
      if (orden === 'reciente') {
        return (b.actualizadoEn || '').localeCompare(a.actualizadoEn || '');
      }
      return b.resumen.porcentaje - a.resumen.porcentaje;
    });
  }, [jugadoresAnalizados, busqueda, orden]);

  if (!autorizado) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <button
          type="button"
          onClick={alVolver}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-1">
            Panel de Control · Nes
          </h2>
          <p className="text-sm text-slate-600 mb-5">
            Introduce tu clave de administrador para consultar las analíticas globales y el progreso de cada usuario.
          </p>

          <form onSubmit={intentarAcceso} className="space-y-3">
            <input
              type="password"
              value={claveInput}
              onChange={(e) => setClaveInput(e.target.value)}
              placeholder="Clave de administrador"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
            />
            {errorClave && (
              <p className="text-xs font-bold text-rose-600">{errorClave}</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Entrar al panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Panel de Control y Analíticas
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Seguimiento en tiempo real de cuentas registradas en la nube
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={cargarDatos}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          <span>{cargando ? 'Actualizando...' : 'Actualizar datos'}</span>
        </button>
      </div>

      {errorCarga && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 mb-6 text-sm font-medium">
          {errorCarga}
        </div>
      )}

      {/* Tarjetas de métricas globales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Usuarios registrados</span>
          </div>
          <p className="text-2xl font-black text-slate-900">{metricasGlobales.totalUsuarios}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>Progreso medio</span>
          </div>
          <p className="text-2xl font-black text-slate-900">{metricasGlobales.mediaProgreso}%</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Niveles superados</span>
          </div>
          <p className="text-2xl font-black text-slate-900">{metricasGlobales.nivelesTotales}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Award className="w-4 h-4 text-violet-600" />
            <span>Insignias ganadas</span>
          </div>
          <p className="text-2xl font-black text-slate-900">{metricasGlobales.insigniasTotales}</p>
        </div>
      </div>

      {/* Ranking de actividades más jugadas */}
      {metricasGlobales.rankingJuegos.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3">
            Actividad por juego (partidas totales y 100% completados)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {metricasGlobales.rankingJuegos.map((juego) => (
              <div
                key={juego.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
              >
                <span className="font-bold text-slate-800 truncate pr-2">{juego.nombre}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-slate-500">{juego.partidas} part.</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {juego.completados} fin
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Buscador y ordenación de usuarios */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h3 className="text-base font-extrabold text-slate-900">
            Progreso por usuario ({jugadoresFiltrados.length})
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar usuario..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white focus:outline-none focus:border-indigo-500"
            >
              <option value="progreso">Ordenar: Mayor progreso</option>
              <option value="racha">Ordenar: Mayor racha</option>
              <option value="insignias">Ordenar: Más insignias</option>
              <option value="reciente">Ordenar: Más reciente</option>
            </select>
          </div>
        </div>

        {jugadoresFiltrados.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">
            {cargando
              ? 'Cargando perfiles desde Supabase...'
              : 'Todavía no hay usuarios registrados que coincidan.'}
          </p>
        ) : (
          <div className="space-y-3">
            {jugadoresFiltrados.map((item) => {
              const abierto = usuarioExpandido === item.usuario;
              return (
                <div
                  key={item.usuario}
                  className="border border-slate-200 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setUsuarioExpandido(abierto ? null : item.usuario)
                    }
                    className="w-full p-4 bg-slate-50/70 hover:bg-slate-100/70 flex flex-wrap items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm sm:text-base text-slate-900">
                          {item.usuario}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          <Flame className="w-3 h-3" /> {item.resumen.rachaActual}d (récord {item.resumen.mejorRacha}d)
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800">
                          <Award className="w-3 h-3" /> {item.totalDesbloqueadas}/{item.insignias.length} insignias
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Última sincronización: {formatearFechaCorta(item.actualizadoEn)} · {item.resumen.partidasTotales} partidas
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-sm font-black text-indigo-600 block">
                          {item.resumen.porcentaje}%
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {item.resumen.nivelesSuperados}/{item.resumen.nivelesTotales} niveles
                        </span>
                      </div>
                      {abierto ? (
                        <ChevronUp className="w-5 h-5 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {abierto && (
                    <div className="p-4 bg-white border-t border-slate-200 space-y-5">
                      {/* Insignias del usuario */}
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                          Insignias y logros ({item.totalDesbloqueadas}/{item.insignias.length})
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          {item.insignias.map((ins) => (
                            <div
                              key={ins.id}
                              className={`p-3 rounded-xl border text-xs ${
                                ins.desbloqueada
                                  ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                                  : 'bg-slate-50 border-slate-200 text-slate-500 opacity-75'
                              }`}
                            >
                              <div className="flex items-center gap-2 font-bold mb-1">
                                <IconoInsignia
                                  nombre={ins.icono}
                                  className={`w-4 h-4 shrink-0 ${
                                    ins.desbloqueada ? 'text-amber-600' : 'text-slate-400'
                                  }`}
                                />
                                <span className="truncate">{ins.titulo}</span>
                              </div>
                              <p className="text-[11px]">{ins.progresoTexto}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Desglose por juego */}
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                          Avance por juego ({item.resumen.juegosCompletados}/{item.resumen.totalActividades} completados)
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {item.resumen.detalle.map((det) => (
                            <div
                              key={det.id}
                              className="px-3 py-2 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-slate-800 truncate">{det.nombre}</p>
                                <p className="text-[11px] text-slate-500">
                                  Nivel {det.superados}/{det.totalNiveles} · {det.partidas} partidas
                                </p>
                              </div>
                              {det.completado ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <span className="font-bold text-indigo-600 shrink-0">
                                  {det.porcentaje}%
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}