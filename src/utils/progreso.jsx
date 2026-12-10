import { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Grid3X3, Layers, Hexagon, Calculator,
  Search, Clock, FileQuestion, BrainCircuit, TrendingUp,
  KeyRound, GitCommitHorizontal, LayoutGrid, Scale, ListChecks,
  BarChart3, User, Play, RotateCcw, X, Flame, Sparkles, CheckCircle2,
  Compass, Zap, Award, Medal, Crown
} from 'lucide-react';
import PalabraSecreta from './games/PalabraSecreta';
import ConexionPalabras from './games/ConexionPalabras';
import CalculoExpres from './games/CalculoExpres';
import Sudoku from './games/Sudoku';
import PanalLetras from './games/PanalLetras';
import LineaTiempo from './games/LineaTiempo';
import SopaLetras from './games/SopaLetras';
import MiniCrucigrama from './games/MiniCrucigrama';
import SecuenciasLogicas from './games/SecuenciasLogicas';
import Criptograma from './games/Criptograma';
import EscaleraPalabras from './games/EscaleraPalabras';
import Nonograma from './games/Nonograma';
import EstimacionRapida from './games/EstimacionRapida';
import ReglasDeduccion from './games/ReglasDeduccion';
import Estadisticas from './components/Estadisticas';
import {
  cargarEstadoProgreso,
  calcularResumenUsuario,
  calcularInsigniasUsuario,
  marcarInsigniasComoNotificadas,
  registrarNivelCompletado,
  registrarPartidaJugada,
  obtenerRetoDelDia,
  CATALOGO_PROGRESO
} from './utils/progreso.jsx';

const ICONOS_TROFEO = {
  Compass,
  Flame,
  Zap,
  LayoutGrid,
  Sparkles,
  Award,
  Medal,
  Crown
};

function IconoTrofeo({ nombre, className }) {
  const Icono = ICONOS_TROFEO[nombre] || Award;
  return <Icono className={className} />;
}

const CATALOGO_JUEGOS = [
  {
    id: 'palabra-secreta',
    titulo: 'Palabra Secreta',
    descripcion: 'Adivina el concepto oculto de 5 letras en 6 intentos usando pistas temáticas.',
    categoria: 'Vocabulario',
    icono: BookOpen,
    color: 'bg-emerald-500'
  },
  {
    id: 'conexiones',
    titulo: 'Conexión de Palabras',
    descripcion: 'Agrupa 16 conceptos en 4 categorías temáticas ocultas antes de quedarte sin fallos.',
    categoria: 'Asociación',
    icono: Layers,
    color: 'bg-indigo-500'
  },
  {
    id: 'cifras',
    titulo: 'Cálculo Exprés',
    descripcion: 'Alcanza el número objetivo combinando 6 cifras con operaciones matemáticas.',
    categoria: 'Matemáticas',
    icono: Calculator,
    color: 'bg-sky-500'
  },
  {
    id: 'sudoku',
    titulo: 'Sudoku Lógico',
    descripcion: 'Completa la cuadrícula del 1 al 9 sin repetir números en filas, columnas ni bloques.',
    categoria: 'Lógica',
    icono: Grid3X3,
    color: 'bg-purple-500'
  },
  {
    id: 'panal',
    titulo: 'El Panal de Letras',
    descripcion: 'Forma todas las palabras posibles combinando 7 letras alrededor de una letra central.',
    categoria: 'Morfología',
    icono: Hexagon,
    color: 'bg-amber-500'
  },
  {
    id: 'timeline',
    titulo: 'Línea del Tiempo',
    descripcion: 'Ordena cronológicamente inventos, obras literarias y sucesos históricos.',
    categoria: 'Historia y Cultura',
    icono: Clock,
    color: 'bg-orange-500'
  },
  {
    id: 'sopa',
    titulo: 'Sopa de Letras',
    descripcion: 'Encuentra términos clave ocultos en la cuadrícula en todas las direcciones.',
    categoria: 'Atención',
    icono: Search,
    color: 'bg-teal-500'
  },
  {
    id: 'autodefinido',
    titulo: 'Mini-Crucigrama',
    descripcion: 'Resuelve el tablero cruzando definiciones rápidas de cultura general.',
    categoria: 'Léxico',
    icono: FileQuestion,
    color: 'bg-rose-500'
  },
  {
    id: 'secuencias',
    titulo: 'Secuencias Lógicas',
    descripcion: 'Deduce patrones numéricos, potencias y series intercaladas para hallar el siguiente término.',
    categoria: 'Razonamiento',
    icono: TrendingUp,
    color: 'bg-violet-500'
  },
  {
    id: 'criptograma',
    titulo: 'Criptograma',
    descripcion: 'Descifra citas y mensajes ocultos deduciendo la clave de sustitución de cada letra.',
    categoria: 'Deducción',
    icono: KeyRound,
    color: 'bg-yellow-600'
  },
  {
    id: 'escalera',
    titulo: 'Escalera de Palabras',
    descripcion: 'Conecta la palabra inicial con la objetivo cambiando una sola letra en cada paso.',
    categoria: 'Ingeniería Léxica',
    icono: GitCommitHorizontal,
    color: 'bg-cyan-600'
  },
  {
    id: 'nonograma',
    titulo: 'Nonograma',
    descripcion: 'Reconstruye figuras en la cuadrícula a partir de las pistas numéricas de filas y columnas.',
    categoria: 'Deducción Espacial',
    icono: LayoutGrid,
    color: 'bg-fuchsia-600'
  },
  {
    id: 'estimacion',
    titulo: 'Estimación Rápida',
    descripcion: 'Compara magnitudes, fechas y datos reales sin calculadora para encadenar rachas.',
    categoria: 'Sentido Cuantitativo',
    icono: Scale,
    color: 'bg-lime-600'
  },
  {
    id: 'deduccion',
    titulo: 'Reglas y Deducción',
    descripcion: 'Cruza pistas y condiciones lógicas para asignar el atributo exacto a cada elemento.',
    categoria: 'Lógica Proposicional',
    icono: ListChecks,
    color: 'bg-indigo-600'
  }
];

export default function App() {
  const [juegoActivo, setJuegoActivo] = useState(null);
  const [verEstadisticas, setVerEstadisticas] = useState(false);
  const [estadoProgreso, setEstadoProgreso] = useState(() => cargarEstadoProgreso());
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [avisoTrofeo, setAvisoTrofeo] = useState(null);
  const [visibleTrofeo, setVisibleTrofeo] = useState(false);

  useEffect(() => {
    setEstadoProgreso(cargarEstadoProgreso());
  }, [verEstadisticas, juegoActivo]);

  useEffect(() => {
    const onNivelCompletado = (e) => {
      const { idJuego, nivel } = e.detail || {};
      if (!idJuego) return;
      const actualizado = registrarNivelCompletado(idJuego, nivel, CATALOGO_PROGRESO);
      setEstadoProgreso(actualizado);
    };

    const onPartidaJugada = (e) => {
      const { idJuego } = e.detail || {};
      if (!idJuego) return;
      const actualizado = registrarPartidaJugada(idJuego, CATALOGO_PROGRESO);
      setEstadoProgreso(actualizado);
    };

    window.addEventListener('menteactiva:nivel-completado', onNivelCompletado);
    window.addEventListener('menteactiva:partida-jugada', onPartidaJugada);
    return () => {
      window.removeEventListener('menteactiva:nivel-completado', onNivelCompletado);
      window.removeEventListener('menteactiva:partida-jugada', onPartidaJugada);
    };
  }, []);

  const listaConNiveles = CATALOGO_JUEGOS.map((j) => {
    const meta = CATALOGO_PROGRESO.find((item) => item.id === j.id);
    return {
      ...j,
      totalNiveles: meta?.totalNiveles || 3
    };
  });

  const resumen = calcularResumenUsuario(estadoProgreso, listaConNiveles);
  const mapaDetalle = Object.fromEntries(resumen.detalle.map((d) => [d.id, d]));

  useEffect(() => {
    const insigniasActuales = calcularInsigniasUsuario(resumen);
    const yaNotificadas = new Set(resumen.insigniasNotificadas || []);
    const nuevas = insigniasActuales.filter(
      (ins) => ins.desbloqueada && !yaNotificadas.has(ins.id)
    );

    if (nuevas.length === 0) return;

    const actualizado = marcarInsigniasComoNotificadas(
      estadoProgreso,
      nuevas.map((ins) => ins.id)
    );
    setEstadoProgreso(actualizado);

    setAvisoTrofeo(nuevas[0]);
    setVisibleTrofeo(false);
    const rafId = window.requestAnimationFrame(() => {
      setVisibleTrofeo(true);
    });

    const timerOcultar = window.setTimeout(() => {
      setVisibleTrofeo(false);
    }, 3800);

    const timerLimpiar = window.setTimeout(() => {
      setAvisoTrofeo(null);
    }, 4300);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerOcultar);
      window.clearTimeout(timerLimpiar);
    };
  }, [resumen.usuario, resumen.nivelesSuperados, resumen.juegosCompletados, resumen.rachaActual, resumen.juegosIniciados]);

  const retoInfo = useMemo(() => obtenerRetoDelDia(listaConNiveles), [listaConNiveles]);
  const juegoRetoDia = useMemo(() => {
    if (!retoInfo?.juego) return null;
    return listaConNiveles.find((j) => j.id === retoInfo.juego.id) || retoInfo.juego;
  }, [retoInfo, listaConNiveles]);
  const retoCompletadoHoy = Boolean(juegoRetoDia && mapaDetalle[juegoRetoDia.id]?.jugadoHoy);

  const categoriasDisponibles = useMemo(() => {
    const unicas = Array.from(new Set(listaConNiveles.map((j) => j.categoria)));
    return ['Todos', 'Pendientes', ...unicas];
  }, [listaConNiveles]);

  const siguienteJuegoPendiente = useMemo(() => {
    const enProgreso = listaConNiveles.find((j) => {
      const d = mapaDetalle[j.id];
      return d && !d.completado && (d.superados > 0 || d.partidas > 0);
    });
    if (enProgreso) return enProgreso;
    return listaConNiveles.find((j) => !mapaDetalle[j.id]?.completado) || null;
  }, [listaConNiveles, mapaDetalle]);

  const juegosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return listaConNiveles.filter((juego) => {
      const d = mapaDetalle[juego.id];
      const cumpleFiltro =
        filtroCategoria === 'Todos' ||
        (filtroCategoria === 'Pendientes' && !d?.completado) ||
        juego.categoria === filtroCategoria;

      if (!cumpleFiltro) return false;
      if (!texto) return true;

      return (
        juego.titulo.toLowerCase().includes(texto) ||
        juego.categoria.toLowerCase().includes(texto) ||
        juego.descripcion.toLowerCase().includes(texto)
      );
    });
  }, [listaConNiveles, mapaDetalle, filtroCategoria, busqueda]);

  const abrirJuego = (idJuego) => {
    const actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
    setEstadoProgreso(actualizado);
    setVerEstadisticas(false);
    setJuegoActivo(idJuego);
  };

  const completarNivelJuego = (idJuego, nivel = null) => {
    const actualizado = registrarNivelCompletado(idJuego, nivel, listaConNiveles);
    setEstadoProgreso(actualizado);
  };

  const registrarPartidaJuego = (idJuego) => {
    const actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
    setEstadoProgreso(actualizado);
  };

  const irAPortada = () => {
    setJuegoActivo(null);
    setVerEstadisticas(false);
  };

  const propsComunesJuego = (idJuego) => ({
    alVolver: irAPortada,
    onCompletarNivel: (nivel) => completarNivelJuego(idJuego, nivel),
    onRegistrarPartida: () => registrarPartidaJuego(idJuego)
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Pestaña flotante tipo trofeo PS4 arriba a la derecha */}
      {avisoTrofeo && (
        <div
          onClick={() => setVisibleTrofeo(false)}
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-50 max-w-xs sm:max-w-sm w-[calc(100vw-2rem)] bg-slate-900 text-white border border-slate-700/90 rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3.5 cursor-pointer transition-all duration-300 ease-out ${
            visibleTrofeo
              ? 'opacity-100 translate-x-0'
              : 'opacity-0 translate-x-10 pointer-events-none'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
            <IconoTrofeo nombre={avisoTrofeo.icono} className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                Trofeo desbloqueado
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                Insignia
              </span>
            </div>
            <p className="font-extrabold text-sm text-white truncate">
              {avisoTrofeo.titulo}
            </p>
            <p className="text-xs text-slate-300 truncate">
              {avisoTrofeo.descripcion}
            </p>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={irAPortada}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h1 className="font-extrabold text-xl tracking-tight text-slate-900 leading-none">
                El hiper foco de Nes
              </h1>
              <span className="text-xs text-slate-500 font-medium">Juegos diarios para aprender</span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setJuegoActivo(null);
                setVerEstadisticas(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Estadísticas</span>
            </button>

            <span className="hidden sm:inline-block text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              14 Juegos activos
            </span>
          </div>
        </div>
      </header>

      <main>
        {verEstadisticas ? (
          <Estadisticas
            estadoProgreso={estadoProgreso}
            setEstadoProgreso={setEstadoProgreso}
            listaJuegos={listaConNiveles}
            alVolver={() => setVerEstadisticas(false)}
            alAbrirJuego={abrirJuego}
          />
        ) : juegoActivo === 'palabra-secreta' ? (
          <PalabraSecreta {...propsComunesJuego('palabra-secreta')} />
        ) : juegoActivo === 'conexiones' ? (
          <ConexionPalabras {...propsComunesJuego('conexiones')} />
        ) : juegoActivo === 'cifras' ? (
          <CalculoExpres {...propsComunesJuego('cifras')} />
        ) : juegoActivo === 'sudoku' ? (
          <Sudoku {...propsComunesJuego('sudoku')} />
        ) : juegoActivo === 'panal' ? (
          <PanalLetras {...propsComunesJuego('panal')} />
        ) : juegoActivo === 'timeline' ? (
          <LineaTiempo {...propsComunesJuego('timeline')} />
        ) : juegoActivo === 'sopa' ? (
          <SopaLetras {...propsComunesJuego('sopa')} />
        ) : juegoActivo === 'autodefinido' ? (
          <MiniCrucigrama {...propsComunesJuego('autodefinido')} />
        ) : juegoActivo === 'secuencias' ? (
          <SecuenciasLogicas {...propsComunesJuego('secuencias')} />
        ) : juegoActivo === 'criptograma' ? (
          <Criptograma {...propsComunesJuego('criptograma')} />
        ) : juegoActivo === 'escalera' ? (
          <EscaleraPalabras {...propsComunesJuego('escalera')} />
        ) : juegoActivo === 'nonograma' ? (
          <Nonograma {...propsComunesJuego('nonograma')} />
        ) : juegoActivo === 'estimacion' ? (
          <EstimacionRapida {...propsComunesJuego('estimacion')} />
        ) : juegoActivo === 'deduccion' ? (
          <ReglasDeduccion {...propsComunesJuego('deduccion')} />
        ) : (
          <div className="max-w-5xl mx-auto px-4 py-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
                Entrena tu mente jugando
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                Retos breves de vocabulario, lógica, matemáticas y cultura general diseñados para aprender cada día.
              </p>
            </div>

            {/* Barra de progreso global, racha y acceso rápido a continuar */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-800">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>{resumen.usuario}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600 font-semibold">
                    {resumen.juegosCompletados} de {resumen.totalActividades} juegos completados
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    Racha: {resumen.rachaActual} {resumen.rachaActual === 1 ? 'día' : 'días'}
                    {resumen.mejorRacha > 0 ? ` · Récord: ${resumen.mejorRacha}d` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-indigo-600">
                    {resumen.porcentaje}% ({resumen.nivelesSuperados}/{resumen.nivelesTotales} niveles)
                  </span>

                  {siguienteJuegoPendiente && (
                    <button
                      type="button"
                      onClick={() => abrirJuego(siguienteJuegoPendiente.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Continuar: {siguienteJuegoPendiente.titulo}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
                  style={{ width: `${resumen.porcentaje}%` }}
                />
              </div>
            </div>

            {/* Tarjeta de Reto del Día */}
            {juegoRetoDia && (
              <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl p-4 sm:p-5 mb-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-100 mb-0.5">
                      <span>Reto del día · {retoInfo.fecha}</span>
                      {retoCompletadoHoy && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 normal-case tracking-normal">
                          <CheckCircle2 className="w-3 h-3" /> Jugado hoy
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold leading-snug">
                      {juegoRetoDia.titulo}
                    </h3>
                    <p className="text-xs sm:text-sm text-indigo-100">
                      {juegoRetoDia.descripcion}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => abrirJuego(juegoRetoDia.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer shrink-0"
                >
                  <Play className="w-4 h-4" />
                  <span>{retoCompletadoHoy ? 'Jugar de nuevo' : 'Jugar reto'}</span>
                </button>
              </div>
            )}

            {/* Buscador y filtros por categoría */}
            <div className="mb-7 space-y-3">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar juego por nombre o tema..."
                  className="w-full pl-9 pr-9 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => setBusqueda('')}
                    aria-label="Limpiar búsqueda"
                    className="text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {categoriasDisponibles.map((cat) => {
                  const activa = filtroCategoria === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFiltroCategoria(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        activa
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {juegosFiltrados.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
                <p className="text-slate-700 font-bold mb-2">
                  No hay juegos que coincidan con ese filtro.
                </p>
                <p className="text-sm text-slate-500 mb-4">
                  Prueba a limpiar el buscador o volver a mostrar todas las categorías.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFiltroCategoria('Todos');
                    setBusqueda('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {juegosFiltrados.map((juego) => {
                  const Icono = juego.icono;
                  const prog = mapaDetalle[juego.id] || {
                    superados: 0,
                    totalNiveles: juego.totalNiveles,
                    porcentaje: 0,
                    completado: false
                  };

                  return (
                    <div
                      key={juego.id}
                      onClick={() => abrirJuego(juego.id)}
                      className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md p-5 flex flex-col justify-between transition-all cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className={`${juego.color} p-3 rounded-xl text-white shadow-sm`}>
                            <Icono className="w-6 h-6" />
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                            {juego.categoria}
                          </span>
                        </div>

                        <h3 className="font-bold text-lg text-slate-900 mb-1.5">
                          {juego.titulo}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-4">
                          {juego.descripcion}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                          <span>
                            {prog.completado
                              ? 'Completado'
                              : `Nivel ${prog.superados}/${prog.totalNiveles}`}
                          </span>
                          <span className={prog.completado ? 'text-emerald-600' : 'text-indigo-600'}>
                            {prog.porcentaje}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                          <div
                            className={`h-full transition-all duration-300 rounded-full ${
                              prog.completado ? 'bg-emerald-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${prog.porcentaje}%` }}
                          />
                        </div>

                        <button
                          type="button"
                          className="w-full py-2.5 bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                          Jugar ahora
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
