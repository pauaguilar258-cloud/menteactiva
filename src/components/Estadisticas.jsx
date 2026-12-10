import { useState, useMemo } from 'react';
import {
  ArrowLeft, UserPlus, LogIn, LogOut, Trophy, Flame, CheckCircle2,
  Play, ShieldCheck, KeyRound, Lock, Eye, EyeOff, Award,
  Compass, Zap, LayoutGrid, Sparkles, Medal, Crown
} from 'lucide-react';
import {
  registrarUsuarioConPassword,
  iniciarSesionConPassword,
  cerrarSesionUsuario,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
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

function IconoInsignia({ nombre, className }) {
  const Icono = ICONOS_INSIGNIA[nombre] || Award;
  return <Icono className={className} />;
}

export default function Estadisticas({
  estadoProgreso,
  setEstadoProgreso,
  listaJuegos = CATALOGO_PROGRESO,
  alVolver,
  alAbrirJuego,
  alAbrirAdmin
}) {
  const [modoAuth, setModoAuth] = useState('login');
  const [nombreInput, setNombreInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mensajeAuth, setMensajeAuth] = useState(null);
  const [enviandoAuth, setEnviandoAuth] = useState(false);

  const resumen = useMemo(
    () => calcularResumenUsuario(estadoProgreso, listaJuegos),
    [estadoProgreso, listaJuegos]
  );

  const insignias = useMemo(
    () => calcularInsigniasUsuario(resumen),
    [resumen]
  );

  const insigniasDesbloqueadas = useMemo(
    () => insignias.filter((i) => i.desbloqueada).length,
    [insignias]
  );

  const handleSubmitAuth = async (e) => {
    e.preventDefault();
    setEnviandoAuth(true);
    setMensajeAuth(null);

    try {
      const resultado =
        modoAuth === 'register'
          ? await registrarUsuarioConPassword(nombreInput, passwordInput)
          : await iniciarSesionConPassword(nombreInput, passwordInput);

      if (!resultado.ok) {
        setMensajeAuth({ tipo: 'error', texto: resultado.error });
        return;
      }

      setEstadoProgreso(resultado.estado);
      setNombreInput('');
      setPasswordInput('');
      setMensajeAuth({
        tipo: 'ok',
        texto:
          modoAuth === 'register'
            ? `Cuenta "${resultado.estado.usuarioActivo}" creada y sincronizada.`
            : `Sesión iniciada como "${resultado.estado.usuarioActivo}".`
      });
    } finally {
      setEnviandoAuth(false);
    }
  };

  const handleCerrarSesion = () => {
    const actualizado = cerrarSesionUsuario();
    setEstadoProgreso(actualizado);
    setMensajeAuth({ tipo: 'ok', texto: 'Has vuelto al modo Invitado.' });
  };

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
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Estadísticas y Perfil
            </h2>
            <p className="text-xs text-slate-500">
              Tu avance en El hiper foco de Nes, rachas e insignias
            </p>
          </div>
        </div>

        {alAbrirAdmin && (
          <button
            type="button"
            onClick={alAbrirAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>Panel Admin</span>
          </button>
        )}
      </div>

      {/* Tarjetas de resumen del usuario */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Trophy className="w-4 h-4 text-indigo-600" />
            <span>Progreso global</span>
          </div>
          <p className="text-2xl font-black text-slate-900">{resumen.porcentaje}%</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {resumen.nivelesSuperados}/{resumen.nivelesTotales} niveles
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Juegos completados</span>
          </div>
          <p className="text-2xl font-black text-slate-900">
            {resumen.juegosCompletados}/{resumen.totalActividades}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {resumen.partidasTotales} partidas jugadas
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Racha diaria</span>
          </div>
          <p className="text-2xl font-black text-slate-900">
            {resumen.rachaActual} {resumen.rachaActual === 1 ? 'día' : 'días'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Récord: {resumen.mejorRacha} {resumen.mejorRacha === 1 ? 'día' : 'días'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
            <Award className="w-4 h-4 text-violet-600" />
            <span>Insignias</span>
          </div>
          <p className="text-2xl font-black text-slate-900">
            {insigniasDesbloqueadas}/{insignias.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Logros desbloqueados
          </p>
        </div>
      </div>

      {/* Cuenta / inicio de sesión */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Perfil actual: {resumen.usuario}
            </h3>
            <p className="text-xs text-slate-500">
              {resumen.sesionIniciada
                ? 'Sesión iniciada: tu progreso se guarda en este dispositivo y se sincroniza en la nube.'
                : 'Modo Invitado: inicia sesión o crea una cuenta con contraseña para sincronizar tu avance en otros dispositivos.'}
            </p>
          </div>

          {resumen.sesionIniciada && (
            <button
              type="button"
              onClick={handleCerrarSesion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Cerrar sesión
            </button>
          )}
        </div>

        {!resumen.sesionIniciada && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  setModoAuth('login');
                  setMensajeAuth(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  modoAuth === 'login'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" /> Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setModoAuth('register');
                  setMensajeAuth(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  modoAuth === 'register'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> Crear cuenta
              </button>
            </div>

            <form onSubmit={handleSubmitAuth} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={nombreInput}
                  onChange={(e) => setNombreInput(e.target.value)}
                  placeholder="Nombre de usuario"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Contraseña (mín. 4 caracteres)"
                  className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword((prev) => !prev)}
                  aria-label="Mostrar u ocultar contraseña"
                  className="text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  {mostrarPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={enviandoAuth}
                className="py-2 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                {enviandoAuth
                  ? 'Guardando...'
                  : modoAuth === 'register'
                    ? 'Crear cuenta'
                    : 'Entrar'}
              </button>
            </form>
          </div>
        )}

        {mensajeAuth && (
          <p
            className={`mt-3 text-xs font-bold ${
              mensajeAuth.tipo === 'error' ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {mensajeAuth.texto}
          </p>
        )}
      </div>

      {/* Insignias */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-slate-900">
            Insignias ({insigniasDesbloqueadas}/{insignias.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {insignias.map((ins) => (
            <div
              key={ins.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                ins.desbloqueada
                  ? 'bg-amber-50/60 border-amber-200'
                  : 'bg-slate-50 border-slate-200 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <IconoInsignia
                    nombre={ins.icono}
                    className={`w-4 h-4 shrink-0 ${
                      ins.desbloqueada ? 'text-amber-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="font-bold text-sm text-slate-900 truncate">
                    {ins.titulo}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-500 shrink-0">
                  {ins.progresoTexto}
                </span>
              </div>
              <p className="text-xs text-slate-600 mb-2.5">{ins.descripcion}</p>
              <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    ins.desbloqueada ? 'bg-amber-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${ins.porcentaje}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detalle por juego */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h3 className="text-base font-extrabold text-slate-900 mb-4">
          Avance por juego
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {resumen.detalle.map((det) => (
            <div
              key={det.id}
              className="p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-900 truncate">{det.nombre}</p>
                <p className="text-xs text-slate-500">
                  Nivel {det.superados}/{det.totalNiveles} · {det.partidas} partidas
                </p>
              </div>
              {alAbrirJuego && (
                <button
                  type="button"
                  onClick={() => alAbrirJuego(det.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold shrink-0 cursor-pointer"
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