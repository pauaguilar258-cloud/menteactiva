import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft, Trophy, RefreshCw, Search, Flame, Crown, Medal, UserCheck, CloudCheck
} from 'lucide-react';
import {
  obtenerTodosLosPerfilesNube,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

function esFechaDeHoy(isoString) {
  if (!isoString) return false;
  const fecha = new Date(isoString);
  if (Number.isNaN(fecha.getTime())) return false;
  const hoy = new Date();
  return (
    fecha.getFullYear() === hoy.getFullYear() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getDate() === hoy.getDate()
  );
}

export default function RankingOnline({
  usuarioActual = 'Invitado',
  listaJuegos = CATALOGO_PROGRESO,
  ambienteId = 'cafecito',
  alVolver
}) {
  const [jugadores, setJugadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [ordenarPor, setOrdenarPor] = useState('niveles'); // 'niveles' | 'racha' | 'porcentaje'
  const [soloActivosHoy, setSoloActivosHoy] = useState(false);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState(null);

  const esVela = ambienteId === 'vela';

  const cargarRanking = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const filas = await obtenerTodosLosPerfilesNube();
      const calculados = filas.map((fila) => {
        const estadoTemp = {
          usuarioActivo: fila.usuario,
          sesionIniciada: true,
          usuarios: {
            [fila.usuario]: fila.perfil
          }
        };
        const resumen = calcularResumenUsuario(estadoTemp, listaJuegos);
        const insignias = calcularInsigniasUsuario(resumen);
        const insigniasDesbloqueadas = insignias.filter((i) => i.desbloqueada).length;
        const activoHoy =
          resumen.jugadoHoy || esFechaDeHoy(fila.actualizadoEn);

        return {
          usuario: fila.usuario,
          actualizadoEn: fila.actualizadoEn,
          activoHoy,
          nivelesSuperados: resumen.nivelesSuperados,
          nivelesTotales: resumen.nivelesTotales,
          porcentaje: resumen.porcentaje,
          juegosCompletados: resumen.juegosCompletados,
          totalActividades: resumen.totalActividades,
          rachaActual: resumen.rachaActual,
          mejorRacha: resumen.mejorRacha,
          insigniasDesbloqueadas,
          totalInsignias: insignias.length
        };
      });

      setJugadores(calculados);
      setUltimaSincronizacion(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    } catch (e) {
      setError(e.message || 'No se pudo cargar el ranking online.');
    } finally {
      setCargando(false);
    }
  }, [listaJuegos]);

  useEffect(() => {
    void cargarRanking();
  }, [cargarRanking]);

  const jugadoresFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const base = jugadores.filter((j) => {
      if (soloActivosHoy && !j.activoHoy) return false;
      if (!q) return true;
      return j.usuario.toLowerCase().includes(q);
    });

    return [...base].sort((a, b) => {
      if (ordenarPor === 'racha') {
        if (b.rachaActual !== a.rachaActual) return b.rachaActual - a.rachaActual;
        if (b.nivelesSuperados !== a.nivelesSuperados) return b.nivelesSuperados - a.nivelesSuperados;
      } else if (ordenarPor === 'porcentaje') {
        if (b.porcentaje !== a.porcentaje) return b.porcentaje - a.porcentaje;
        if (b.nivelesSuperados !== a.nivelesSuperados) return b.nivelesSuperados - a.nivelesSuperados;
      } else {
        if (b.nivelesSuperados !== a.nivelesSuperados) return b.nivelesSuperados - a.nivelesSuperados;
        if (b.rachaActual !== a.rachaActual) return b.rachaActual - a.rachaActual;
      }
      return a.usuario.localeCompare(b.usuario);
    });
  }, [jugadores, busqueda, ordenarPor, soloActivosHoy]);

  const cardClass = esVela
    ? 'bg-[#31241B] border-[#4C382A] text-[#F4E9D8]'
    : 'bg-[#F6EFE2] border-[#D4C2A6] text-[#2B1D14]';

  const subCardClass = esVela
    ? 'bg-[#261B14] border-[#463326] text-[#F4E9D8]'
    : 'bg-[#EFE4D2] border-[#D4C2A6] text-[#2B1D14]';

  const titleClass = esVela ? 'text-[#F7EFE2]' : 'text-[#2B1D14]';
  const mutedClass = esVela ? 'text-[#C8B296]' : 'text-[#6F5949]';

  const estiloTitulo = { color: esVela ? '#F7EFE2' : '#2B1D14' };
  const estiloSubtexto = { color: esVela ? '#C8B296' : '#6F5949' };

  return (
    <div
      className="max-w-4xl mx-auto px-4 py-8"
      style={{ color: esVela ? '#F4E9D8' : '#2B1D14' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${cardClass} ${
              esVela ? 'hover:bg-[#3B2C21]' : 'hover:bg-[#EFE4D2]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#C87D4B]" />
              <h2 className={`text-xl sm:text-2xl font-extrabold ${titleClass}`} style={estiloTitulo}>
                Ranking de jugadores online
              </h2>
            </div>
            <p className={`text-xs ${mutedClass}`} style={estiloSubtexto}>
              Clasificación sincronizada desde la nube con todos los perfiles registrados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {ultimaSincronizacion && (
            <span
              className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-bold border px-2.5 py-1.5 rounded-xl ${cardClass} ${mutedClass}`}
              style={estiloSubtexto}
            >
              <CloudCheck className="w-3.5 h-3.5 text-[#6E9E7B]" />
              Sincronizado {ultimaSincronizacion}
            </span>
          )}
          <button
            type="button"
            onClick={() => void cargarRanking()}
            disabled={cargando}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7E492B] hover:bg-[#65381F] disabled:opacity-60 text-[#F7F0E2] text-xs font-bold cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Buscador, filtro de activos hoy y orden */}
      <div className={`border rounded-3xl p-4 mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between shadow-2xs ${cardClass}`}>
        <div className="relative flex-1">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedClass}`} />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar jugador..."
            className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#8C5230] ${subCardClass} ${
              esVela ? 'placeholder:text-[#A38B6F]' : 'placeholder:text-[#8E7868]'
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSoloActivosHoy((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              soloActivosHoy
                ? 'bg-[#4D7C5B] text-[#F7F0E2] border-[#3B6347]'
                : `${subCardClass} ${mutedClass}`
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Solo activos hoy</span>
          </button>

          <span className={`text-xs font-bold ${mutedClass}`} style={estiloSubtexto}>Ordenar:</span>
          {[
            { id: 'niveles', label: 'Niveles' },
            { id: 'racha', label: 'Racha' },
            { id: 'porcentaje', label: '% Global' }
          ].map((op) => (
            <button
              key={op.id}
              type="button"
              onClick={() => setOrdenarPor(op.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                ordenarPor === op.id
                  ? 'bg-[#7E492B] text-[#F7F0E2]'
                  : `${subCardClass} ${mutedClass}`
              }`}
            >
              {op.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-[#F5E0DC] border border-[#D99B91] text-[#6E231B] rounded-2xl p-4 mb-6 text-xs sm:text-sm font-semibold">
          {error}
        </div>
      )}

      {cargando ? (
        <div className={`border rounded-3xl p-10 text-center text-sm font-semibold ${cardClass} ${mutedClass}`} style={estiloSubtexto}>
          Cargando clasificación online...
        </div>
      ) : jugadoresFiltrados.length === 0 ? (
        <div className={`border rounded-3xl p-10 text-center text-sm ${cardClass} ${mutedClass}`} style={estiloSubtexto}>
          {soloActivosHoy
            ? 'No hay jugadores activos hoy con ese filtro.'
            : 'No se encontraron jugadores en el ranking con ese criterio.'}
        </div>
      ) : (
        <div className="space-y-3">
          {jugadoresFiltrados.map((jug, index) => {
            const posicion = index + 1;
            const esYo = jug.usuario === usuarioActual;

            let badgePosicion = `${subCardClass}`;
            if (posicion === 1) badgePosicion = 'bg-[#F2DFB3] text-[#7D4412] border border-[#D8B872]';
            else if (posicion === 2) badgePosicion = 'bg-[#EAE4DA] text-[#4A433B] border border-[#C9C0B2]';
            else if (posicion === 3) badgePosicion = 'bg-[#EAD3C3] text-[#6E3B1E] border border-[#CEAC95]';

            return (
              <div
                key={jug.usuario}
                className={`rounded-3xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-2xs ${
                  esYo
                    ? esVela
                      ? 'bg-[#3F2E22] border-[#A87A54]'
                      : 'bg-[#F2E5CF] border-[#B68A5E]'
                    : cardClass
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl font-black text-sm flex items-center justify-center shrink-0 ${badgePosicion}`}
                  >
                    {posicion === 1 ? (
                      <Crown className="w-5 h-5 text-[#A84D0B]" />
                    ) : posicion <= 3 ? (
                      <Medal className="w-5 h-5" />
                    ) : (
                      `#${posicion}`
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-extrabold text-base truncate ${titleClass}`} style={estiloTitulo}>
                        {jug.usuario}
                      </span>
                      {esYo && (
                        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#7E492B] text-[#F7F0E2]">
                          Tú
                        </span>
                      )}
                      {jug.activoHoy && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#DCE6D5] text-[#355427] border border-[#B7C9AB]">
                          Activo hoy
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-0.5 ${mutedClass}`} style={estiloSubtexto}>
                      {jug.juegosCompletados}/{jug.totalActividades} juegos al 100% · {jug.insigniasDesbloqueadas}/{jug.totalInsignias} insignias
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1DFC0] text-[#8E430E] border border-[#DEC396] text-xs font-extrabold">
                    <Flame className="w-3.5 h-3.5 text-[#C86D0A]" />
                    <span>{jug.rachaActual}d</span>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-black text-[#C87D4B]">
                      {jug.nivelesSuperados} / {jug.nivelesTotales}
                    </p>
                    <p className={`text-xs font-bold ${mutedClass}`} style={estiloSubtexto}>
                      {jug.porcentaje}% global
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}