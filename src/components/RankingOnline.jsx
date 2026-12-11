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
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-[#F4E1B8] text-[#8A470A] border border-[#D9B675] font-black">
        <Crown className="w-4 h-4" />
      </span>
    );
  }
  if (puesto === 2) {
    return (
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-[#E5DEC9] text-[#4A3B2C] border border-[#C7B99E] font-black">
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  if (puesto === 3) {
    return (
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-[#EAD2BE] text-[#7D3E18] border border-[#CFA989] font-black">
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-[#EAE0CE] text-[#5E493A] border border-[#D4C2A6] font-extrabold text-xs">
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F6EFE2] border border-[#D4C2A6] hover:bg-[#EFE4D2] text-xs font-bold text-[#2B1D14] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#B45309]" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#2B1D14]">
                Ranking de Jugadores Online
              </h2>
            </div>
            <p className="text-xs text-[#6F5949]">
              Clasificación global sincronizada con cuentas de El hiper foco de Nes
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void cargarRanking()}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7E492B] hover:bg-[#65381F] disabled:opacity-60 text-[#F7F0E2] text-xs font-bold cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${cargando ? 'animate-spin' : ''}`} />
          <span>{cargando ? 'Actualizando...' : 'Actualizar ranking'}</span>
        </button>
      </div>

      {/* Tu posición actual si tienes sesión iniciada */}
      {miPosicion && (
        <div className="bg-gradient-to-r from-[#F2E3C6] to-[#EAD7BE] border border-[#CFAF82] rounded-3xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-[#7E492B] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#6E4728]">
                Tu posición en la clasificación general
              </p>
              <p className="text-sm font-extrabold text-[#2B1D14]">
                Puesto #{miPosicion.puesto} · {miPosicion.usuario} ({miPosicion.puntos} pts)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-[#4A3525]">
            <span>{miPosicion.resumen.nivelesSuperados} niveles</span>
            <span>·</span>
            <span>{miPosicion.totalInsignias}/{miPosicion.totalPosiblesInsignias} insignias</span>
          </div>
        </div>
      )}

      {/* Filtros y buscador */}
      <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#7D6655] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar jugador..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#EFE4D2] border border-[#D4C2A6] text-xs sm:text-sm text-[#2B1D14] placeholder:text-[#8E7868] focus:outline-none focus:border-[#8C5230]"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#6F5949]">Ordenar por:</span>
          <select
            value={criterio}
            onChange={(e) => setCriterio(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#D4C2A6] text-xs font-bold text-[#2B1D14] bg-[#EFE4D2] focus:outline-none focus:border-[#8C5230]"
          >
            <option value="puntos">Puntuación total</option>
            <option value="niveles">Niveles superados</option>
            <option value="racha">Mayor racha</option>
            <option value="insignias">Más insignias</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-[#F5E0DC] border border-[#D99B91] text-[#6E231B] rounded-2xl p-4 mb-6 text-xs sm:text-sm font-medium">
          {error}
        </div>
      )}

      {/* Lista de jugadores */}
      <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-4 sm:p-5 shadow-2xs">
        {cargando ? (
          <p className="text-sm text-[#6F5949] text-center py-10">
            Cargando clasificación online...
          </p>
        ) : clasificacionFiltrada.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <Sparkles className="w-7 h-7 text-[#8C5230] mx-auto" />
            <p className="text-sm font-bold text-[#2B1D14]">
              Aún no hay jugadores registrados en el ranking online.
            </p>
            <p className="text-xs text-[#6F5949]">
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
                      ? 'bg-[#EAD9BE] border-[#B6895B]'
                      : jugador.puesto === 1
                        ? 'bg-[#F2E3C4] border-[#D4B379]'
                        : 'bg-[#EFE4D2] border-[#D4C2A6]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BadgePuesto puesto={jugador.puesto} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm sm:text-base text-[#2B1D14] truncate">
                          {jugador.usuario}
                        </span>
                        {esYo && (
                          <span className="px-2 py-0.5 rounded-full bg-[#7E492B] text-[#F7F0E2] text-[10px] font-extrabold uppercase">
                            Tú
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#634F41] mt-1">
                        <span className="font-bold text-[#7E492B]">
                          {jugador.resumen.nivelesSuperados} niveles
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#C86D0A]" />
                          Racha {jugador.resumen.rachaActual}d (récord {jugador.resumen.mejorRacha}d)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-[#6E5D8C]" />
                          {jugador.totalInsignias}/{jugador.totalPosiblesInsignias} insignias
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg sm:text-xl font-black text-[#2B1D14] block leading-none">
                      {jugador.puntos}
                    </span>
                    <span className="text-[11px] font-bold text-[#6F5949]">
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