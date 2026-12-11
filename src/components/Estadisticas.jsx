import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft, User, Flame, Trophy, Award, Lock, Unlock,
  LogOut, UserPlus, LogIn, Sparkles, CheckCircle2, Play,
  Shield, Compass, Zap, LayoutGrid, Medal, Crown
} from 'lucide-react';
import {
  NIVELES_POR_JUEGO,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  registrarUsuarioConPassword,
  iniciarSesionConPassword,
  cerrarSesionUsuario,
  marcarInsigniasComoNotificadas,
  obtenerRetoDelDia,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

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

export default function Estadisticas({
  estadoProgreso,
  setEstadoProgreso,
  listaJuegos = CATALOGO_PROGRESO,
  alVolver,
  alAbrirJuego,
  alAbrirAdmin
}) {
  const [modoAuth, setModoAuth] = useState('login'); // 'login' | 'register'
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [mensajeAuth, setMensajeAuth] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(false);

  const resumen = useMemo(
    () => calcularResumenUsuario(estadoProgreso, listaJuegos),
    [estadoProgreso, listaJuegos]
  );

  const insignias = useMemo(
    () => calcularInsigniasUsuario(resumen),
    [resumen]
  );

  const insigniasDesbloqueadas = useMemo(
    () => insignias.filter((i) => i.desbloqueada),
    [insignias]
  );

  const insigniasRecientes = useMemo(() => {
    const notificadas = new Set(resumen.insigniasNotificadas || []);
    return insigniasDesbloqueadas.filter((i) => !notificadas.has(i.id));
  }, [insigniasDesbloqueadas, resumen.insigniasNotificadas]);

  const retoDiario = useMemo(
    () => obtenerRetoDelDia(listaJuegos),
    [listaJuegos]
  );

  useEffect(() => {
    if (insigniasRecientes.length > 0) {
      const ids = insigniasRecientes.map((i) => i.id);
      const actualizado = marcarInsigniasComoNotificadas(estadoProgreso, ids);
      setEstadoProgreso(actualizado);
    }
  }, [insigniasRecientes, estadoProgreso, setEstadoProgreso]);

  const manejarAuth = async (e) => {
    e.preventDefault();
    setMensajeAuth(null);
    setCargandoAuth(true);

    try {
      if (modoAuth === 'register') {
        const res = await registrarUsuarioConPassword(nombreUsuario, password);
        if (!res.ok) {
          setMensajeAuth({ tipo: 'error', texto: res.error });
          return;
        }
        setEstadoProgreso(res.estado);
        setNombreUsuario('');
        setPassword('');
        setMensajeAuth({
          tipo: 'ok',
          texto: 'Cuenta creada y sincronizada en la nube.'
        });
      } else {
        const res = await iniciarSesionConPassword(nombreUsuario, password);
        if (!res.ok) {
          setMensajeAuth({ tipo: 'error', texto: res.error });
          return;
        }
        setEstadoProgreso(res.estado);
        setNombreUsuario('');
        setPassword('');
        setMensajeAuth({
          tipo: 'ok',
          texto: 'Sesión iniciada correctamente.'
        });
      }
    } finally {
      setCargandoAuth(false);
    }
  };

  const manejarCerrarSesion = () => {
    const actualizado = cerrarSesionUsuario();
    setEstadoProgreso(actualizado);
    setMensajeAuth(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 text-[#2B1D14]">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F6EFE2] border border-[#D4C2A6] hover:bg-[#EFE4D2] text-xs font-bold text-[#2B1D14] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#2B1D14]">
              Estadísticas y Perfil
            </h2>
            <p className="text-xs text-[#6F5949]">
              Tu progreso global, racha diaria, insignias y rendimiento por juego
            </p>
          </div>
        </div>

        {typeof alAbrirAdmin === 'function' && (
          <button
            type="button"
            onClick={alAbrirAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFE4D2] hover:bg-[#E5D7C1] border border-[#D4C2A6] text-xs font-bold text-[#4A3525] cursor-pointer transition-colors"
          >
            <Shield className="w-4 h-4 text-[#7E492B]" />
            <span>Panel</span>
          </button>
        )}
      </div>

      {/* Aviso de nuevas insignias desbloqueadas */}
      {insigniasRecientes.length > 0 && (
        <div className="bg-[#F2E3C4] border border-[#D4B379] rounded-3xl p-4 flex items-center gap-3 shadow-2xs">
          <Sparkles className="w-5 h-5 text-[#A84D0B] shrink-0" />
          <div className="text-xs sm:text-sm text-[#2B1D14]">
            <span className="font-extrabold">¡Nueva insignia desbloqueada!: </span>
            {insigniasRecientes.map((i) => i.titulo).join(', ')}
          </div>
        </div>
      )}

      {/* Resumen superior + Cuenta */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-5 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#7E492B] text-[#F7F0E2] flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#2B1D14]">
                  {resumen.usuario}
                </h3>
                <p className="text-xs text-[#6F5949]">
                  {resumen.sesionIniciada
                    ? 'Cuenta activa · Progreso sincronizado en la nube'
                    : 'Modo invitado · Guardado en este dispositivo'}
                </p>
              </div>
            </div>

            <span className="text-sm font-black text-[#7E492B]">
              {resumen.porcentaje}% global
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6]">
              <p className="text-[11px] font-bold text-[#6F5949]">Niveles superados</p>
              <p className="text-xl font-black text-[#2B1D14] mt-0.5">
                {resumen.nivelesSuperados}
                <span className="text-xs font-semibold text-[#7A6454]">
                  /{resumen.nivelesTotales}
                </span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6]">
              <p className="text-[11px] font-bold text-[#6F5949]">Racha actual</p>
              <p className="text-xl font-black text-[#8E430E] mt-0.5 flex items-center gap-1">
                <Flame className="w-4 h-4 text-[#C86D0A]" />
                {resumen.rachaActual}d
              </p>
              <p className="text-[10px] text-[#7A6454]">Récord: {resumen.mejorRacha}d</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6]">
              <p className="text-[11px] font-bold text-[#6F5949]">Juegos al 100%</p>
              <p className="text-xl font-black text-[#2B1D14] mt-0.5">
                {resumen.juegosCompletados}/{resumen.totalActividades}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6]">
              <p className="text-[11px] font-bold text-[#6F5949]">Insignias</p>
              <p className="text-xl font-black text-[#2B1D14] mt-0.5">
                {insigniasDesbloqueadas.length}/{insignias.length}
              </p>
            </div>
          </div>

          <div className="w-full h-3 bg-[#E3D6C0] rounded-full overflow-hidden border border-[#D1C0A4]">
            <div
              className="h-full bg-gradient-to-r from-[#A84D0B] to-[#6E8242] transition-all duration-300 rounded-full"
              style={{ width: `${resumen.porcentaje}%` }}
            />
          </div>

          {retoDiario?.juego && (
            <div className="p-4 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#7E492B]">
                  Reto del día ({retoDiario.fecha}) · {retoDiario.juego.nombre || retoDiario.juego.titulo}
                </p>
                <p className="text-xs text-[#634F41] mt-0.5">
                  {resumen.retoDiarioCompletadoHoy
                    ? 'Ya completaste el reto de hoy.'
                    : 'Aún disponible para completar hoy.'}
                </p>
              </div>
              {typeof alAbrirJuego === 'function' && (
                <button
                  type="button"
                  onClick={() => alAbrirJuego(retoDiario.juego.id, { esDiario: true })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{resumen.retoDiarioCompletadoHoy ? 'Repetir reto' : 'Jugar reto'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Tarjeta de Cuenta / Sesión */}
        <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-5 shadow-2xs flex flex-col justify-between">
          {resumen.sesionIniciada ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#3B5E2B]">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="text-base font-extrabold text-[#2B1D14]">
                  Sesión iniciada
                </h3>
              </div>
              <p className="text-xs text-[#634F41] leading-relaxed">
                Estás jugando como <strong>{resumen.usuario}</strong>. Tus niveles, racha e insignias se guardan en este navegador y se sincronizan en la nube para el ranking.
              </p>
              <button
                type="button"
                onClick={manejarCerrarSesion}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#EFE4D2] hover:bg-[#E5D7C1] border border-[#D4C2A6] text-xs font-extrabold text-[#352319] cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión (pasar a Invitado)</span>
              </button>
            </div>
          ) : (
            <form onSubmit={manejarAuth} className="space-y-3.5">
              <div className="flex p-1 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6]">
                <button
                  type="button"
                  onClick={() => {
                    setModoAuth('login');
                    setMensajeAuth(null);
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    modoAuth === 'login'
                      ? 'bg-[#352319] text-[#F7F0E2]'
                      : 'text-[#634F41] hover:text-[#2B1D14]'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Iniciar sesión</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModoAuth('register');
                    setMensajeAuth(null);
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    modoAuth === 'register'
                      ? 'bg-[#352319] text-[#F7F0E2]'
                      : 'text-[#634F41] hover:text-[#2B1D14]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Crear cuenta</span>
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6F5949] mb-1">
                  Usuario
                </label>
                <input
                  type="text"
                  value={nombreUsuario}
                  onChange={(e) => setNombreUsuario(e.target.value)}
                  placeholder="Tu nombre de jugador"
                  className="w-full px-3 py-2 rounded-xl bg-[#EFE4D2] border border-[#D4C2A6] text-xs sm:text-sm font-bold text-[#2B1D14] placeholder:text-[#8E7868] focus:outline-none focus:border-[#8C5230]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6F5949] mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full px-3 py-2 rounded-xl bg-[#EFE4D2] border border-[#D4C2A6] text-xs sm:text-sm font-bold text-[#2B1D14] placeholder:text-[#8E7868] focus:outline-none focus:border-[#8C5230]"
                />
              </div>

              {mensajeAuth && (
                <p
                  className={`text-xs font-bold ${
                    mensajeAuth.tipo === 'ok' ? 'text-[#3B5E2B]' : 'text-[#8C2D19]'
                  }`}
                >
                  {mensajeAuth.texto}
                </p>
              )}

              <button
                type="submit"
                disabled={cargandoAuth}
                className="w-full py-2.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] disabled:opacity-60 text-[#F7F0E2] text-xs font-extrabold cursor-pointer transition-colors"
              >
                {cargandoAuth
                  ? 'Procesando...'
                  : modoAuth === 'register'
                    ? 'Crear cuenta y guardar'
                    : 'Entrar a mi cuenta'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Insignias */}
      <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#A84D0B]" />
            <h3 className="text-base font-extrabold text-[#2B1D14]">
              Insignias ({insigniasDesbloqueadas.length}/{insignias.length})
            </h3>
          </div>
          <span className="text-xs font-bold text-[#6F5949]">
            Constancia, exploración y dominio
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {insignias.map((ins) => {
            const IconoIns = ICONOS_INSIGNIA[ins.icono] || Award;
            return (
              <div
                key={ins.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  ins.desbloqueada
                    ? 'bg-[#EFE4D2] border-[#C8A878]'
                    : 'bg-[#EDE2CE]/70 border-[#D8C8AE] opacity-80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      ins.desbloqueada
                        ? 'bg-[#7E492B] text-[#F7F0E2]'
                        : 'bg-[#DFD2BC] text-[#7A6454]'
                    }`}
                  >
                    <IconoIns className="w-4 h-4" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#634F41]">
                    {ins.desbloqueada ? (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-[#4D7C5B]" />
                        <span className="text-[#3B5E2B]">Lograda</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-[#7A6454]" />
                        <span>{ins.progresoTexto}</span>
                      </>
                    )}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-[#2B1D14]">
                  {ins.titulo}
                </h4>
                <p className="text-xs text-[#634F41] mt-0.5 leading-relaxed">
                  {ins.descripcion}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detalle por juego */}
      <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#7E492B]" />
            <h3 className="text-base font-extrabold text-[#2B1D14]">
              Progreso por juego ({NIVELES_POR_JUEGO} niveles cada uno)
            </h3>
          </div>
          <span className="text-xs font-bold text-[#6F5949]">
            {resumen.partidasTotales} partidas jugadas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {resumen.detalle.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6] flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#2B1D14] truncate">
                    {item.nombre}
                  </h4>
                  <span
                    className={`text-xs font-extrabold shrink-0 ${
                      item.completado ? 'text-[#3B5E2B]' : 'text-[#7E492B]'
                    }`}
                  >
                    {item.porcentaje}%
                  </span>
                </div>

                <div className="w-full h-2 bg-[#DECFA9] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.completado ? 'bg-[#4D7C5B]' : 'bg-[#A84D0B]'
                    }`}
                    style={{ width: `${item.porcentaje}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-[#634F41]">
                  <span>
                    Nivel actual: {item.nivelActual} · {item.superados}/{item.totalNiveles} superados
                  </span>
                  <span>{item.partidas} partidas</span>
                </div>
              </div>

              {typeof alAbrirJuego === 'function' && (
                <button
                  type="button"
                  onClick={() => alAbrirJuego(item.id)}
                  className="px-3 py-2 rounded-xl bg-[#352319] hover:bg-[#7E492B] text-[#F7F0E2] text-xs font-bold cursor-pointer transition-colors shrink-0"
                >
                  Jugar
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}