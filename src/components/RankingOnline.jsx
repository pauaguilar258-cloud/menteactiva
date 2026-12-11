import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft, Trophy, Flame, Award, RefreshCw, Search,
  Medal, Crown, Sparkles, UserCheck
} from 'lucide-react';
import {
  obtenerTodosLosPerfilesNube,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

function calcularPuntosRanking(resumen, totalInsigniasDesbloqueadas) {
  const puntosNiveles = (resumen.nivelesSuperados || 0) * 10;
  const puntosVictorias = (resumen.victoriasTotales || 0) * 5;
  const puntosCompletados = (resumen.juegosCompletados || 0) * 250;
  const puntosRacha = Math.max(resumen.rachaActual || 0, resumen.mejorRacha || 0) * 25;
  const puntosInsignias = (totalInsigniasDesbloqueadas || 0) * 75;
  return puntosNiveles + puntosVictorias + puntosCompletados + puntosRacha + puntosInsignias;
}

function BadgePuesto({ puesto }) {
  if (puesto === 1) {
    return (
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-amber-100 text-amber-700 border border-amber-300 font-black">
        <Crown className="w-4 h-4" />
      </span>
    );
  }
  if (puesto === 2) {
    return (
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-slate-200 text-slate-800 border border-slate-300 font-black">
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  if (puesto === 3) {
    return (
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-orange-100 text-orange-800 border border-orange-300 font-black">
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-xs">
      #{puesto}
    </span>
  );
}

export default function RankingOnline({
  usuarioActual = 'Invitado',
  listaJuegos = CATALOGO_PROGRESO,
  alVolver
}) {
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [registros, setRegistros] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [criterio, setCriterio] = useState('puntos');

  const cargarRanking = async () => {
    setCargando(true);
    setError('');
    try {
      const filas = await obtenerTodosLosPerfilesNube();
      setRegistros(filas);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el ranking online.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargarRanking();
  }, []);

  const clasificacionBase = useMemo(() => {
    const procesados = registros.map((item) => {
      const estadoSimulado = {
        usuarioActivo: item.usuario,
        sesionIniciada: true,
        usuarios: {
          [item.usuario]: item.perfil
        }
      };
      const resumen = calcularResumenUsuario(estadoSimulado, listaJuegos);
      const insignias = calcularInsigniasUsuario(resumen);
      const totalInsignias = insignias.filter((i) => i.desbloqueada).length;
      const puntos = calcularPuntosRanking(resumen, totalInsignias);

      return {
        usuario: item.usuario,
        resumen,
        totalInsignias,
        totalPosiblesInsignias: insignias.length,
        puntos
      };
    });

    const ordenados = [...procesados].sort((a, b) => {
      if (criterio === 'niveles') {
        return (b.resumen.nivelesSuperados - a.resumen.nivelesSuperados) || (b.puntos - a.puntos);
      }
      if (criterio === 'racha') {
        const rachaA = Math.max(a.resumen.rachaActual, a.resumen.mejorRacha);
        const rachaB = Math.max(b.resumen.rachaActual, b.resumen.mejorRacha);
        return (rachaB - rachaA) || (b.puntos - a.puntos);
      }
      if (criterio === 'insignias') {
        return (b.totalInsignias - a.totalInsignias) || (b.puntos - a.puntos);
      }
      return (b.puntos - a.puntos) || (b.resumen.nivelesSuperados - a.resumen.nivelesSuperados);
    });

    return ordenados.map((jugador, idx) => ({
      ...jugador,
      puesto: idx + 1
    }));
  }, [registros, listaJuegos, criterio]);

  const clasificacionFiltrada = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return clasificacionBase;
    return clasificacionBase.filter((j) => j.usuario.toLowerCase().includes(q));
  }, [clasificacionBase, busqueda]);

  const miPosicion = useMemo(() => {
    if (!usuarioActual || usuarioActual === 'Invitado') return null;
    return clasificacionBase.find(
      (j) => j.usuario.toLowerCase() === usuarioActual.trim().toLowerCase()
    ) || null;
  }, [clasificacionBase, usuarioActual]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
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
              <Trophy className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Ranking de Jugadores Online
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Clasificación global sincronizada con cuentas de El hiper foco de Nes
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void cargarRanking()}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          <span>{cargando ? 'Actualizando...' : 'Actualizar ranking'}</span>
        </button>
      </div>

      {/* Tu posición actual si tienes sesión iniciada */}
      {miPosicion && (
        <div className="bg-gradient-to-r from-amber-50 to-indigo-50 border border-indigo-200/80 rounded-2xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-indigo-900">
                Tu posición en la clasificación general
              </p>
              <p className="text-sm font-extrabold text-slate-900">
                Puesto #{miPosicion.puesto} · {miPosicion.usuario} ({miPosicion.puntos} pts)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-slate-700">
            <span>{miPosicion.resumen.nivelesSuperados} niveles</span>
            <span>·</span>
            <span>{miPosicion.totalInsignias}/{miPosicion.totalPosiblesInsignias} insignias</span>
          </div>
        </div>
      )}

      {/* Filtros y buscador */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar jugador..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Ordenar por:</span>
          <select
            value={criterio}
            onChange={(e) => setCriterio(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:border-indigo-500"
          >
            <option value="puntos">Puntuación total</option>
            <option value="niveles">Niveles superados</option>
            <option value="racha">Mayor racha</option>
            <option value="insignias">Más insignias</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 mb-6 text-xs sm:text-sm font-medium">
          {error}
        </div>
      )}

      {/* Lista de jugadores */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        {cargando ? (
          <p className="text-sm text-slate-500 text-center py-10">
            Cargando clasificación online...
          </p>
        ) : clasificacionFiltrada.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <Sparkles className="w-7 h-7 text-indigo-500 mx-auto" />
            <p className="text-sm font-bold text-slate-800">
              Aún no hay jugadores registrados en el ranking online.
            </p>
            <p className="text-xs text-slate-500">
              Crea una cuenta en Estadísticas y juega partidas para aparecer en la tabla.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {clasificacionFiltrada.map((jugador) => {
              const esYo =
                usuarioActual &&
                usuarioActual !== 'Invitado' &&
                jugador.usuario.toLowerCase() === usuarioActual.trim().toLowerCase();

              return (
                <div
                  key={jugador.usuario}
                  className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                    esYo
                      ? 'bg-indigo-50/70 border-indigo-300'
                      : jugador.puesto === 1
                        ? 'bg-amber-50/40 border-amber-200'
                        : 'bg-slate-50/60 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BadgePuesto puesto={jugador.puesto} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                          {jugador.usuario}
                        </span>
                        {esYo && (
                          <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold uppercase">
                            Tú
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1">
                        <span className="font-bold text-indigo-700">
                          {jugador.resumen.nivelesSuperados} niveles
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-amber-500" />
                          Racha {jugador.resumen.rachaActual}d (récord {jugador.resumen.mejorRacha}d)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-violet-600" />
                          {jugador.totalInsignias}/{jugador.totalPosiblesInsignias} insignias
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg sm:text-xl font-black text-slate-900 block leading-none">
                      {jugador.puntos}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      puntos
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}