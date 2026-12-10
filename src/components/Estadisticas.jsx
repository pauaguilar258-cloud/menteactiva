import { useState } from 'react';
import {
  ArrowLeft,
  Lock,
  UserPlus,
  LogIn,
  LogOut,
  BarChart3,
  Trophy,
  Play,
  ShieldCheck,
  UserCheck,
  Compass,
  Flame,
  Zap,
  LayoutGrid,
  Sparkles,
  Award,
  Medal,
  Crown,
  Copy,
  Check
} from 'lucide-react';
import {
  registrarUsuarioConPassword,
  iniciarSesionConPassword,
  cerrarSesionUsuario,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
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

function IconoInsignia({ nombre, className }) {
  const Icono = ICONOS_INSIGNIA[nombre] || Award;
  return <Icono className={className} />;
}

export default function Estadisticas({
  estadoProgreso,
  setEstadoProgreso,
  listaJuegos = [],
  alVolver,
  alAbrirJuego
}) {
  const [modoAuth, setModoAuth] = useState('login'); // 'login' | 'register'
  const [usuarioInput, setUsuarioInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [mensajeOk, setMensajeOk] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [errorCopia, setErrorCopia] = useState('');

  const catalogoBase =
    listaJuegos.length > 0
      ? listaJuegos.map((j, idx) => {
          const fallback = CATALOGO_PROGRESO[idx];
          return {
            id: j.id || fallback?.id || `juego-${idx + 1}`,
            nombre: j.titulo || j.nombre || fallback?.nombre || `Juego ${idx + 1}`,
            totalNiveles: j.totalNiveles || fallback?.totalNiveles || 3
          };
        })
      : CATALOGO_PROGRESO;

  const resumen = calcularResumenUsuario(estadoProgreso, catalogoBase);
  const insignias = calcularInsigniasUsuario(resumen);
  const totalDesbloqueadas = insignias.filter((ins) => ins.desbloqueada).length;
  const retoHoy = obtenerRetoDelDia(catalogoBase);
  const detalleRetoHoy = retoHoy
    ? resumen.detalle.find((item) => item.id === retoHoy.juego?.id)
    : null;

  const construirTextoResultado = () => {
    const lineas = [
      `El hiper foco de Nes — ${resumen.usuario}`,
      `Progreso global: ${resumen.porcentaje}% (${resumen.nivelesSuperados}/${resumen.nivelesTotales} niveles · ${resumen.juegosCompletados}/${resumen.totalActividades} juegos completados)`,
      `Racha actual: ${resumen.rachaActual} ${resumen.rachaActual === 1 ? 'día' : 'días'} (mejor: ${resumen.mejorRacha})`,
      `Insignias: ${totalDesbloqueadas}/${insignias.length} desbloqueadas`
    ];

    if (retoHoy?.juego) {
      const estadoReto = detalleRetoHoy?.jugadoHoy ? 'Completado/jugado hoy' : 'Pendiente hoy';
      lineas.push(`Reto del día (${retoHoy.fecha}): ${retoHoy.juego.nombre} — ${estadoReto}`);
    }

    lineas.push('https://menteactiva-gamma.vercel.app');
    return lineas.join('\n');
  };

  const copiarAlPortapapelesFallback = (texto) => {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    if (!ok) {
      throw new Error('No se pudo copiar');
    }
  };

  const manejarCopiarResultado = async () => {
    setErrorCopia('');
    const texto = construirTextoResultado();

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
      } else {
        copiarAlPortapapelesFallback(texto);
      }
      setCopiado(true);
      window.setTimeout(() => {
        setCopiado(false);
      }, 2200);
    } catch {
      try {
        copiarAlPortapapelesFallback(texto);
        setCopiado(true);
        window.setTimeout(() => {
          setCopiado(false);
        }, 2200);
      } catch {
        setErrorCopia('No se ha podido copiar automáticamente en este navegador.');
      }
    }
  };

  const manejarSubmitAuth = async (e) => {
    e.preventDefault();
    setMensajeError('');
    setMensajeOk('');
    setEnviando(true);

    try {
      if (modoAuth === 'register') {
        const res = await registrarUsuarioConPassword(usuarioInput, passwordInput);
        if (!res.ok) {
          setMensajeError(res.error);
        } else {
          setEstadoProgreso(res.estado);
          setUsuarioInput('');
          setPasswordInput('');
          setMensajeOk('');
        }
      } else {
        const res = await iniciarSesionConPassword(usuarioInput, passwordInput);
        if (!res.ok) {
          setMensajeError(res.error);
        } else {
          setEstadoProgreso(res.estado);
          setUsuarioInput('');
          setPasswordInput('');
          setMensajeOk('');
        }
      }
    } finally {
      setEnviando(false);
    }
  };

  const manejarCerrarSesion = () => {
    const actualizado = cerrarSesionUsuario();
    setEstadoProgreso(actualizado);
    setMensajeError('');
    setMensajeOk('Has cerrado sesión. Estás en modo Invitado.');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200">
        <button
          type="button"
          onClick={alVolver}
          className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-semibold text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a los juegos
        </button>

        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <h2 className="font-extrabold text-xl text-slate-900">
            Progreso y Estadísticas
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border ${
            resumen.sesionIniciada
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {resumen.usuario}
        </span>
      </div>

      {/* Bloque 1: Estado de sesión o formulario de acceso */}
      {resumen.sesionIniciada ? (
        <section className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 mb-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-emerald-950">
                {resumen.usuario}, has iniciado la sesión
              </h3>
              <p className="text-xs text-emerald-800 mt-0.5">
                Todo el progreso que consigas en los juegos se guarda automáticamente en tu cuenta.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={manejarCerrarSesion}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Cerrar sesión
          </button>
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-2xs">
          <div className="mb-4">
            <h3 className="font-bold text-base text-slate-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              Acceso privado con usuario y contraseña
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tu progreso queda protegido por contraseña en este navegador.
            </p>
          </div>

          {/* Pestañas Iniciar sesión / Crear cuenta */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => {
                setModoAuth('login');
                setMensajeError('');
                setMensajeOk('');
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                modoAuth === 'login'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Iniciar sesión
            </button>

            <button
              type="button"
              onClick={() => {
                setModoAuth('register');
                setMensajeError('');
                setMensajeOk('');
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                modoAuth === 'register'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Crear cuenta
            </button>
          </div>

          <form onSubmit={manejarSubmitAuth} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={usuarioInput}
              onChange={(e) => setUsuarioInput(e.target.value)}
              placeholder="Nombre de usuario"
              autoComplete="username"
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Contraseña (mín. 4 caracteres)"
              autoComplete={modoAuth === 'register' ? 'new-password' : 'current-password'}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={enviando}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
            >
              {modoAuth === 'register' ? 'Crear cuenta' : 'Entrar'}
            </button>
          </form>

          {mensajeError && (
            <p className="text-xs font-semibold text-rose-600 mt-3">{mensajeError}</p>
          )}
          {mensajeOk && (
            <p className="text-xs font-semibold text-emerald-700 mt-3">{mensajeOk}</p>
          )}
        </section>
      )}

      {/* Bloque 2: Barra global y métricas */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-2xs">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Progreso de {resumen.usuario}
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              {resumen.juegosCompletados} de {resumen.totalActividades} actividades completadas
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={manejarCopiarResultado}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                copiado
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border-slate-200 hover:border-indigo-200'
              }`}
            >
              {copiado ? (
                <>
                  <Check className="w-3.5 h-3.5" /> ¡Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copiar resultado
                </>
              )}
            </button>

            <span className="text-3xl font-black text-indigo-600">
              {resumen.porcentaje}%
            </span>
          </div>
        </div>

        {errorCopia && (
          <p className="text-xs font-semibold text-rose-600 mb-2">{errorCopia}</p>
        )}

        <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200 mb-5">
          <div
            className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
            style={{ width: `${resumen.porcentaje}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <span className="text-xs text-slate-500 block font-medium">Niveles superados</span>
            <span className="text-xl font-black text-slate-800">
              {resumen.nivelesSuperados} / {resumen.nivelesTotales}
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <span className="text-xs text-slate-500 block font-medium">Retos ganados</span>
            <span className="text-xl font-black text-emerald-700">
              {resumen.victoriasTotales}
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 col-span-2 sm:col-span-1">
            <span className="text-xs text-slate-500 block font-medium">Partidas jugadas</span>
            <span className="text-xl font-black text-indigo-700">
              {resumen.partidasTotales}
            </span>
          </div>
        </div>
      </section>

      {/* Bloque 2.5: Insignias y logros */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="font-bold text-base text-slate-800 flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-600" />
            Insignias y logros
          </h3>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            {totalDesbloqueadas} de {insignias.length} desbloqueadas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {insignias.map((ins) => (
            <div
              key={ins.id}
              className={`p-4 rounded-xl border transition-colors ${
                ins.desbloqueada
                  ? 'bg-indigo-50/40 border-indigo-200'
                  : 'bg-slate-50/70 border-slate-200 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      ins.desbloqueada
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-white text-slate-400 border-slate-200'
                    }`}
                  >
                    <IconoInsignia nombre={ins.icono} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-sm text-slate-900 truncate">
                      {ins.titulo}
                    </h4>
                    <p className="text-xs text-slate-600 leading-snug">
                      {ins.descripcion}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 border ${
                    ins.desbloqueada
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-slate-500 border-slate-200'
                  }`}
                >
                  {ins.desbloqueada ? 'Lograda' : 'Pendiente'}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                <span>{ins.progresoTexto}</span>
                <span>{ins.porcentaje}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    ins.desbloqueada ? 'bg-indigo-600' : 'bg-slate-400'
                  }`}
                  style={{ width: `${ins.porcentaje}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bloque 3: Desglose automático por juego */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-bold text-base text-slate-800 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            Progreso por actividad (se actualiza al jugar)
          </h3>
        </div>

        <div className="space-y-3">
          {resumen.detalle.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-sm text-slate-900 truncate">
                    {item.nombre}
                  </span>
                  <span className="text-xs font-extrabold text-slate-700 shrink-0">
                    Nivel {item.superados}/{item.totalNiveles} ({item.porcentaje}%) · {item.partidas} partidas
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      item.completado ? 'bg-emerald-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${item.porcentaje}%` }}
                  />
                </div>
              </div>

              {alAbrirJuego && (
                <button
                  type="button"
                  onClick={() => alAbrirJuego(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5" /> Jugar
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}