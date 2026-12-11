import { useMemo } from 'react';
import {
  ArrowLeft, BarChart3, Flame, Trophy, Award, Play,
  CheckCircle2, ShieldCheck, User, Sparkles
} from 'lucide-react';
import {
  NIVELES_POR_JUEGO,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  obtenerRetoDelDia,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

export default function Estadisticas({
  estadoProgreso,
  setEstadoProgreso,
  listaJuegos = CATALOGO_PROGRESO,
  ambienteId = 'cafecito',
  alVolver,
  alAbrirJuego,
  alAbrirAdmin
}) {
  const esVela = ambienteId === 'vela';

  const resumen = useMemo(
    () => calcularResumenUsuario(estadoProgreso, listaJuegos),
    [estadoProgreso, listaJuegos]
  );

  const insignias = useMemo(
    () => calcularInsigniasUsuario(resumen),
    [resumen]
  );

  const retoInfo = useMemo(
    () => obtenerRetoDelDia(listaJuegos),
    [listaJuegos]
  );

  const usuariosDisponibles = useMemo(() => {
    const base = Object.keys(estadoProgreso?.usuarios || {});
    if (estadoProgreso?.usuarioActivo && !base.includes(estadoProgreso.usuarioActivo)) {
      base.unshift(estadoProgreso.usuarioActivo);
    }
    return base.length > 0 ? base : ['Invitado'];
  }, [estadoProgreso]);

  const cambiarUsuarioActivo = (nuevoUsuario) => {
    if (!nuevoUsuario || !setEstadoProgreso) return;
    setEstadoProgreso((prev) => ({
      ...prev,
      usuarioActivo: nuevoUsuario,
      usuarios: {
        ...(prev?.usuarios || {}),
        [nuevoUsuario]: prev?.usuarios?.[nuevoUsuario] || { juegos: {}, retoDiario: {} }
      }
    }));
  };

  const cardClass = esVela
    ? 'bg-[#31241B] border-[#4C382A] text-[#F4E9D8]'
    : 'bg-[#F6EFE2] border-[#D4C2A6] text-[#2B1D14]';

  const subCardClass = esVela
    ? 'bg-[#261B14] border-[#463326] text-[#F4E9D8]'
    : 'bg-[#EFE4D2] border-[#D4C2A6] text-[#2B1D14]';

  const titleClass = esVela ? 'text-[#F7EFE2]' : 'text-[#2B1D14]';
  const mutedClass = esVela ? 'text-[#C8B296]' : 'text-[#6F5949]';

  return (
    <div className={`max-w-5xl mx-auto px-4 py-8 space-y-6 ${esVela ? 'text-[#F4E9D8]' : 'text-[#2B1D14]'}`}>
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
              <BarChart3 className="w-5 h-5 text-[#C87D4B]" />
              <h2 className={`text-xl sm:text-2xl font-extrabold ${titleClass}`}>
                Estadísticas y progreso
              </h2>
            </div>
            <p className={`text-xs ${mutedClass}`}>
              Tu avance en los {NIVELES_POR_JUEGO} niveles de cada juego, rachas e insignias
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${cardClass}`}>
            <User className="w-3.5 h-3.5 text-[#C87D4B]" />
            <select
              value={resumen.usuario}
              onChange={(e) => cambiarUsuarioActivo(e.target.value)}
              aria-label="Seleccionar perfil activo"
              className={`bg-transparent font-bold focus:outline-none cursor-pointer ${titleClass}`}
            >
              {usuariosDisponibles.map((u) => (
                <option
                  key={u}
                  value={u}
                  className={esVela ? 'bg-[#31241B] text-[#F7EFE2]' : 'bg-[#F6EFE2] text-[#2B1D14]'}
                >
                  {u}
                </option>
              ))}
            </select>
          </div>

          {typeof alAbrirAdmin === 'function' && (
            <button
              type="button"
              onClick={alAbrirAdmin}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${subCardClass} ${
                esVela ? 'hover:bg-[#3B2C21]' : 'hover:bg-[#E5D7C1]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#C87D4B]" />
              <span>Panel de control</span>
            </button>
          )}
        </div>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`border rounded-3xl p-4 shadow-2xs ${cardClass}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-xs font-bold ${mutedClass}`}>Progreso global</span>
            <Trophy className="w-4 h-4 text-[#C87D4B]" />
          </div>
          <p className={`text-2xl font-black ${titleClass}`}>{resumen.porcentaje}%</p>
          <p className={`text-xs mt-0.5 ${mutedClass}`}>
            {resumen.nivelesSuperados} de {resumen.nivelesTotales} niveles superados
          </p>
        </div>

        <div className={`border rounded-3xl p-4 shadow-2xs ${cardClass}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-xs font-bold ${mutedClass}`}>Racha diaria</span>
            <Flame className="w-4 h-4 text-[#C86D0A]" />
          </div>
          <p className={`text-2xl font-black ${titleClass}`}>
            {resumen.rachaActual} {resumen.rachaActual === 1 ? 'día' : 'días'}
          </p>
          <p className={`text-xs mt-0.5 ${mutedClass}`}>
            Mejor racha: {resumen.mejorRacha || 0} {resumen.mejorRacha === 1 ? 'día' : 'días'}
          </p>
        </div>

        <div className={`border rounded-3xl p-4 shadow-2xs ${cardClass}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-xs font-bold ${mutedClass}`}>Juegos completados</span>
            <CheckCircle2 className="w-4 h-4 text-[#6E9E7B]" />
          </div>
          <p className={`text-2xl font-black ${titleClass}`}>
            {resumen.juegosCompletados} / {resumen.totalActividades}
          </p>
          <p className={`text-xs mt-0.5 ${mutedClass}`}>
            Al 100% ({NIVELES_POR_JUEGO} niveles)
          </p>
        </div>

        <div className={`border rounded-3xl p-4 shadow-2xs ${cardClass}`}>
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-xs font-bold ${mutedClass}`}>Reto del día</span>
            <Sparkles className="w-4 h-4 text-[#C87D4B]" />
          </div>
          <p className={`text-lg font-extrabold ${titleClass}`}>
            {resumen.retoDiarioCompletadoHoy ? 'Completado hoy' : 'Pendiente hoy'}
          </p>
          <p className={`text-xs mt-0.5 truncate ${mutedClass}`}>
            {retoInfo?.fecha || 'Hoy'} · {retoInfo?.juego?.titulo || 'Reto diario'}
          </p>
        </div>
      </div>

      {/* Insignias */}
      <div className={`border rounded-3xl p-5 shadow-2xs space-y-3 ${cardClass}`}>
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#C87D4B]" />
          <h3 className={`text-base font-extrabold ${titleClass}`}>
            Insignias ({insignias.filter((i) => i.desbloqueada).length} / {insignias.length})
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {insignias.map((ins) => (
            <div
              key={ins.id}
              className={`rounded-2xl border p-3.5 transition-opacity ${subCardClass} ${
                ins.desbloqueada ? 'opacity-100' : 'opacity-55'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-sm font-extrabold ${titleClass}`}>{ins.titulo}</span>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    ins.desbloqueada
                      ? 'bg-[#DCE6D5] text-[#2B461F]'
                      : `${mutedClass} border border-current/20`
                  }`}
                >
                  {ins.desbloqueada ? 'Lograda' : 'Bloqueada'}
                </span>
              </div>
              <p className={`text-xs mt-1 ${mutedClass}`}>{ins.descripcion}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Detalle por juego */}
      <div className={`border rounded-3xl p-5 shadow-2xs space-y-4 ${cardClass}`}>
        <h3 className={`text-base font-extrabold ${titleClass}`}>
          Detalle por juego
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {resumen.detalle.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${subCardClass}`}
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-extrabold text-sm truncate ${titleClass}`}>
                    {item.titulo}
                  </span>
                  <span className="text-xs font-extrabold text-[#C87D4B] shrink-0">
                    {item.porcentaje}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[#E3D6C0]/40 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.completado ? 'bg-[#4D7C5B]' : 'bg-[#A84D0B]'
                    }`}
                    style={{ width: `${item.porcentaje}%` }}
                  />
                </div>
                <p className={`text-[11px] font-medium ${mutedClass}`}>
                  {item.superados}/{item.totalNiveles} superados · Sig. nivel: {item.nivelSiguientePendiente} · Partidas: {item.partidas || 0}
                </p>
              </div>

              {typeof alAbrirJuego === 'function' && (
                <button
                  type="button"
                  onClick={() => alAbrirJuego(item.id, { nivel: item.nivelSiguientePendiente || 1 })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold cursor-pointer shrink-0 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Jugar</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}