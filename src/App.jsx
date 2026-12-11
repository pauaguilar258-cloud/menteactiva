import { useState, useEffect, useMemo } from 'react';
import {
  BookOpen, Grid3X3, Layers, Hexagon, Calculator,
  Search, Clock, FileQuestion, BrainCircuit, TrendingUp,
  KeyRound, GitCommitHorizontal, LayoutGrid, Scale, ListChecks,
  Users, Trophy, BarChart3, User, Play, RotateCcw, X, Flame,
  Sparkles, CheckCircle2, NotebookPen, Coffee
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
import CodigoCooperativo from './games/CodigoCooperativo';
import Estadisticas from './components/Estadisticas';
import PanelAdmin from './components/PanelAdmin';
import RankingOnline from './components/RankingOnline';
import BlocNotas from './components/BlocNotas';
import {
  NIVELES_POR_JUEGO,
  cargarEstadoProgreso,
  refrescarPerfilActivoDesdeNube,
  calcularResumenUsuario,
  registrarNivelCompletado,
  registrarPartidaJugada,
  registrarRetoDiarioCompletado,
  seleccionarNivelJuego,
  obtenerSemillaNivel,
  obtenerRetoDelDia,
  CATALOGO_PROGRESO
} from './utils/progreso.jsx';

const CATALOGO_JUEGOS = [
  {
    id: 'palabra-secreta',
    titulo: 'Palabra Secreta',
    descripcion: 'Adivina el concepto oculto de 5 letras en 6 intentos usando pistas temáticas.',
    categoria: 'Vocabulario',
    icono: BookOpen,
    color: 'bg-[#4D7C5B]'
  },
  {
    id: 'conexiones',
    titulo: 'Conexión de Palabras',
    descripcion: 'Agrupa 16 conceptos en 4 categorías temáticas ocultas antes de quedarte sin fallos.',
    categoria: 'Asociación',
    icono: Layers,
    color: 'bg-[#8C5A3C]'
  },
  {
    id: 'cifras',
    titulo: 'Cálculo Exprés',
    descripcion: 'Alcanza el número objetivo combinando 6 cifras con operaciones matemáticas.',
    categoria: 'Matemáticas',
    icono: Calculator,
    color: 'bg-[#5B7B8C]'
  },
  {
    id: 'sudoku',
    titulo: 'Sudoku Lógico',
    descripcion: 'Completa la cuadrícula del 1 al 9 sin repetir números en filas, columnas ni bloques.',
    categoria: 'Lógica',
    icono: Grid3X3,
    color: 'bg-[#7A5C7E]'
  },
  {
    id: 'panal',
    titulo: 'El Panal de Letras',
    descripcion: 'Forma todas las palabras posibles combinando 7 letras alrededor de una letra central.',
    categoria: 'Morfología',
    icono: Hexagon,
    color: 'bg-[#C2782D]'
  },
  {
    id: 'timeline',
    titulo: 'Línea del Tiempo',
    descripcion: 'Ordena cronológicamente inventos, obras literarias y sucesos históricos.',
    categoria: 'Historia y Cultura',
    icono: Clock,
    color: 'bg-[#B85D3B]'
  },
  {
    id: 'sopa',
    titulo: 'Sopa de Letras',
    descripcion: 'Encuentra términos clave ocultos en la cuadrícula en todas las direcciones.',
    categoria: 'Atención',
    icono: Search,
    color: 'bg-[#4A7C76]'
  },
  {
    id: 'autodefinido',
    titulo: 'Mini-Crucigrama',
    descripcion: 'Resuelve el tablero cruzando definiciones rápidas de cultura general.',
    categoria: 'Léxico',
    icono: FileQuestion,
    color: 'bg-[#A64B56]'
  },
  {
    id: 'secuencias',
    titulo: 'Secuencias Lógicas',
    descripcion: 'Deduce patrones numéricos, potencias y series intercaladas para hallar el siguiente término.',
    categoria: 'Razonamiento',
    icono: TrendingUp,
    color: 'bg-[#6E5D8C]'
  },
  {
    id: 'criptograma',
    titulo: 'Criptograma',
    descripcion: 'Descifra citas y mensajes ocultos deduciendo la clave de sustitución de cada letra.',
    categoria: 'Deducción',
    icono: KeyRound,
    color: 'bg-[#A8792B]'
  },
  {
    id: 'escalera',
    titulo: 'Escalera de Palabras',
    descripcion: 'Conecta la palabra inicial con la objetivo cambiando una sola letra en cada paso.',
    categoria: 'Ingeniería Léxica',
    icono: GitCommitHorizontal,
    color: 'bg-[#467588]'
  },
  {
    id: 'nonograma',
    titulo: 'Nonograma',
    descripcion: 'Reconstruye figuras en la cuadrícula a partir de las pistas numéricas de filas y columnas.',
    categoria: 'Deducción Espacial',
    icono: LayoutGrid,
    color: 'bg-[#8F4F6E]'
  },
  {
    id: 'estimacion',
    titulo: 'Estimación Rápida',
    descripcion: 'Compara magnitudes, fechas y datos reales sin calculadora para encadenar rachas.',
    categoria: 'Sentido Cuantitativo',
    icono: Scale,
    color: 'bg-[#6A7D3B]'
  },
  {
    id: 'deduccion',
    titulo: 'Reglas y Deducción',
    descripcion: 'Cruza pistas y condiciones lógicas para asignar el atributo exacto a cada elemento.',
    categoria: 'Lógica Proposicional',
    icono: ListChecks,
    color: 'bg-[#7A583B]'
  },
  {
    id: 'codigo-cooperativo',
    titulo: 'Código Cooperativo',
    descripcion: 'Modo 2 jugadores (offline y online): cada uno elige 4 cifras (1-9) y gana quien adivine antes los 4 dígitos en verde.',
    categoria: 'Cooperativo 2J',
    icono: Users,
    color: 'bg-[#9E4747]'
  }
];

function obtenerSaludoCozy() {
  const hora = new Date().getHours();
  if (hora >= 6 && hora < 13) return 'Buenos días · Cafecito y mente despejada';
  if (hora >= 13 && hora < 20) return 'Buenas tardes · Un ratito tranquilo de puzles';
  return 'Noche tranquila · Ideal para pensar sin prisas';
}

export default function App() {
  const [juegoActivo, setJuegoActivo] = useState(null);
  const [modoDiarioActivo, setModoDiarioActivo] = useState(false);
  const [verEstadisticas, setVerEstadisticas] = useState(false);
  const [verRanking, setVerRanking] = useState(false);
  const [verAdmin, setVerAdmin] = useState(false);
  const [blocAbierto, setBlocAbierto] = useState(false);
  const [estadoProgreso, setEstadoProgreso] = useState(() => cargarEstadoProgreso());
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    let activo = true;
    refrescarPerfilActivoDesdeNube().then((actualizado) => {
      if (activo && actualizado) {
        setEstadoProgreso(actualizado);
      }
    });
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    setEstadoProgreso(cargarEstadoProgreso());
  }, [verEstadisticas, verRanking, verAdmin, juegoActivo]);

  const listaConNiveles = useMemo(
    () =>
      CATALOGO_JUEGOS.map((j) => ({
        ...j,
        totalNiveles: NIVELES_POR_JUEGO
      })),
    []
  );

  const resumen = calcularResumenUsuario(estadoProgreso, listaConNiveles);
  const mapaDetalle = Object.fromEntries(resumen.detalle.map((d) => [d.id, d]));

  const retoInfo = useMemo(() => obtenerRetoDelDia(listaConNiveles), [listaConNiveles]);
  const juegoRetoDia = useMemo(() => {
    if (!retoInfo?.juego) return null;
    return listaConNiveles.find((j) => j.id === retoInfo.juego.id) || retoInfo.juego;
  }, [retoInfo, listaConNiveles]);
  const retoCompletadoHoy = Boolean(resumen.retoDiarioCompletadoHoy);
  const saludoCozy = useMemo(() => obtenerSaludoCozy(), []);

  useEffect(() => {
    const onNivelCompletado = (e) => {
      const { idJuego, nivel } = e.detail || {};
      if (!idJuego) return;
      if (modoDiarioActivo && juegoRetoDia && idJuego === juegoRetoDia.id) {
        const actualizado = registrarRetoDiarioCompletado(idJuego, listaConNiveles);
        setEstadoProgreso(actualizado);
        return;
      }
      const actualizado = registrarNivelCompletado(idJuego, nivel, listaConNiveles);
      setEstadoProgreso(actualizado);
    };

    const onPartidaJugada = (e) => {
      const { idJuego } = e.detail || {};
      if (!idJuego) return;
      const actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
      setEstadoProgreso(actualizado);
    };

    window.addEventListener('menteactiva:nivel-completado', onNivelCompletado);
    window.addEventListener('menteactiva:partida-jugada', onPartidaJugada);
    return () => {
      window.removeEventListener('menteactiva:nivel-completado', onNivelCompletado);
      window.removeEventListener('menteactiva:partida-jugada', onPartidaJugada);
    };
  }, [modoDiarioActivo, juegoRetoDia, listaConNiveles]);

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

  const abrirJuego = (idJuego, opciones = {}) => {
    const esDiario = Boolean(opciones.esDiario);
    let actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
    if (!esDiario && typeof opciones.nivel === 'number' && opciones.nivel >= 1) {
      actualizado = seleccionarNivelJuego(idJuego, opciones.nivel, listaConNiveles);
    }
    setEstadoProgreso(actualizado);
    setVerEstadisticas(false);
    setVerRanking(false);
    setVerAdmin(false);
    setModoDiarioActivo(esDiario);
    setJuegoActivo(idJuego);
  };

  const cambiarNivelEnTarjeta = (idJuego, valorNivel) => {
    const num = Number(valorNivel);
    if (!Number.isFinite(num) || num < 1) return;
    const nivelClamp = Math.min(NIVELES_POR_JUEGO, Math.max(1, Math.floor(num)));
    const actualizado = seleccionarNivelJuego(idJuego, nivelClamp, listaConNiveles);
    setEstadoProgreso(actualizado);
  };

  const completarNivelJuego = (idJuego, nivel = null) => {
    if (modoDiarioActivo && juegoRetoDia && idJuego === juegoRetoDia.id) {
      const actualizado = registrarRetoDiarioCompletado(idJuego, listaConNiveles);
      setEstadoProgreso(actualizado);
      return;
    }
    const actualizado = registrarNivelCompletado(idJuego, nivel, listaConNiveles);
    setEstadoProgreso(actualizado);
  };

  const registrarPartidaJuego = (idJuego) => {
    const actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
    setEstadoProgreso(actualizado);
  };

  const irAPortada = () => {
    setJuegoActivo(null);
    setModoDiarioActivo(false);
    setVerEstadisticas(false);
    setVerRanking(false);
    setVerAdmin(false);
  };

  const propsComunesJuego = (idJuego) => {
    const detalleJuego = mapaDetalle[idJuego];
    const nivelActual = modoDiarioActivo && retoInfo?.nivelDiario
      ? retoInfo.nivelDiario
      : detalleJuego?.nivelActual || 1;
    const semillaNivel = modoDiarioActivo && retoInfo?.semillaDiaria
      ? retoInfo.semillaDiaria
      : obtenerSemillaNivel(idJuego, nivelActual);

    return {
      alVolver: irAPortada,
      nivelActual,
      totalNiveles: NIVELES_POR_JUEGO,
      semillaNivel,
      esRetoDiario: modoDiarioActivo,
      fechaRetoDiario: modoDiarioActivo ? retoInfo?.fecha : null,
      onCompletarNivel: (nivel) => completarNivelJuego(idJuego, nivel),
      onRegistrarPartida: () => registrarPartidaJuego(idJuego)
    };
  };

  return (
    <div className="min-h-screen bg-[#E8DEC8] text-[#2B1D14]">
      <header className="bg-[#F2E9D8]/95 backdrop-blur-xs border-b border-[#D4C2A6] sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 min-h-16 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={irAPortada}
            className="flex items-center gap-2.5 cursor-pointer min-w-0 group"
          >
            <div className="bg-[#7E492B] group-hover:bg-[#65381F] transition-colors p-2 rounded-2xl text-[#F7F0E2] shadow-2xs shrink-0">
              <BrainCircuit className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="text-left min-w-0">
              <h1 className="font-extrabold text-base sm:text-xl tracking-tight text-[#2B1D14] leading-tight">
                El hiper foco de Nes
              </h1>
              <span className="block text-[11px] sm:text-xs text-[#6F5949] font-medium whitespace-nowrap">
                Rincón diario de puzles y calma
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setBlocAbierto(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#E5D6BE] text-[#5F371F] hover:bg-[#DAC7A9] border border-[#CBB596] transition-colors cursor-pointer"
            >
              <NotebookPen className="w-4 h-4" />
              <span>Notas</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setJuegoActivo(null);
                setModoDiarioActivo(false);
                setVerEstadisticas(false);
                setVerAdmin(false);
                setVerRanking(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#EFE1C6] text-[#7D4412] hover:bg-[#E5D3B0] border border-[#D4BE98] transition-colors cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-[#A84D0B]" />
              <span>Ranking</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setJuegoActivo(null);
                setModoDiarioActivo(false);
                setVerRanking(false);
                setVerAdmin(false);
                setVerEstadisticas(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#DFD2BC] text-[#352319] hover:bg-[#D4C4AA] border border-[#C5B296] transition-colors cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-[#7E492B]" />
              <span>Estadísticas</span>
            </button>

            <span className="hidden sm:inline-block text-xs font-bold px-3 py-1 rounded-full bg-[#DCE6D5] text-[#355427] border border-[#C1D1B7]">
              {listaConNiveles.length} Juegos · {NIVELES_POR_JUEGO} niveles
            </span>
          </div>
        </div>
      </header>

      <main>
        {verAdmin ? (
          <PanelAdmin
            listaJuegos={listaConNiveles}
            alVolver={() => setVerAdmin(false)}
          />
        ) : verRanking ? (
          <RankingOnline
            usuarioActual={resumen.usuario}
            listaJuegos={listaConNiveles}
            alVolver={() => setVerRanking(false)}
          />
        ) : verEstadisticas ? (
          <Estadisticas
            estadoProgreso={estadoProgreso}
            setEstadoProgreso={setEstadoProgreso}
            listaJuegos={listaConNiveles}
            alVolver={() => setVerEstadisticas(false)}
            alAbrirJuego={abrirJuego}
            alAbrirAdmin={() => {
              setVerEstadisticas(false);
              setVerAdmin(true);
            }}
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
        ) : juegoActivo === 'codigo-cooperativo' ? (
          <CodigoCooperativo {...propsComunesJuego('codigo-cooperativo')} />
        ) : (
          <div className="max-w-5xl mx-auto px-4 py-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F4ECE0] border border-[#D4C2A6] text-xs font-bold text-[#6E4E34] mb-3 shadow-2xs">
                <Coffee className="w-3.5 h-3.5 text-[#A84D0B]" />
                <span>{saludoCozy}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#2B1D14] mb-3 tracking-tight">
                Entrena tu mente a tu ritmo
              </h2>
              <p className="text-[#634F41] text-base sm:text-lg">
                500 niveles por juego y un reto diario independiente para disfrutar cada día con calma.
              </p>
            </div>

            {/* Barra de progreso global, racha y acceso rápido a continuar */}
            <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-4 sm:p-5 mb-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#2B1D14]">
                  <User className="w-4 h-4 text-[#7E492B]" />
                  <span>{resumen.usuario}</span>
                  <span className="text-[#B8A286]">·</span>
                  <span className="text-[#634F41] font-semibold">
                    {resumen.juegosCompletados} de {resumen.totalActividades} juegos al 100%
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F1DFC0] text-[#8E430E] border border-[#DEC396]">
                    <Flame className="w-3.5 h-3.5 text-[#C86D0A]" />
                    Racha: {resumen.rachaActual} {resumen.rachaActual === 1 ? 'día' : 'días'}
                    {resumen.mejorRacha > 0 ? ` · Récord: ${resumen.mejorRacha}d` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-[#7E492B]">
                    {resumen.porcentaje}% ({resumen.nivelesSuperados}/{resumen.nivelesTotales} niveles)
                  </span>

                  {siguienteJuegoPendiente && (
                    <button
                      type="button"
                      onClick={() => abrirJuego(siguienteJuegoPendiente.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        Continuar: {siguienteJuegoPendiente.titulo} (Nv.{' '}
                        {mapaDetalle[siguienteJuegoPendiente.id]?.nivelActual || 1})
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full h-3 bg-[#E3D6C0] rounded-full overflow-hidden border border-[#D1C0A4]">
                <div
                  className="h-full bg-gradient-to-r from-[#A84D0B] to-[#6E8242] transition-all duration-300 rounded-full"
                  style={{ width: `${resumen.porcentaje}%` }}
                />
              </div>
            </div>

            {/* Tarjeta de Reto del Día en tono tostado cálido */}
            {juegoRetoDia && (
              <div className="bg-gradient-to-r from-[#723F22] to-[#543422] text-[#F7F0E2] rounded-3xl p-4 sm:p-5 mb-6 shadow-sm border border-[#5D331B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F7F0E2]/15 flex items-center justify-center shrink-0 border border-[#F7F0E2]/20">
                    <Sparkles className="w-6 h-6 text-[#F5C95A]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EAD4B5] mb-0.5">
                      <span>Reto del día · {retoInfo.fecha} · Desafío #{retoInfo.nivelDiario}</span>
                      {retoCompletadoHoy && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4D7C5B]/45 text-[#E5F2E7] border border-[#A7D7B4]/40 normal-case tracking-normal">
                          <CheckCircle2 className="w-3 h-3" /> Completado hoy
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold leading-snug text-[#F7F0E2]">
                      {juegoRetoDia.titulo}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#E2CBB0]">
                      {juegoRetoDia.descripcion}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => abrirJuego(juegoRetoDia.id, { esDiario: true })}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5ECE0] text-[#543422] hover:bg-[#EADCC9] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  <Play className="w-4 h-4" />
                  <span>{retoCompletadoHoy ? 'Jugar diario de nuevo' : 'Jugar diario'}</span>
                </button>
              </div>
            )}

            {/* Buscador y filtros por categoría */}
            <div className="mb-7 space-y-3">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-[#7D6655] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar juego por nombre o tema..."
                  className="w-full pl-9 pr-9 py-2.5 rounded-2xl bg-[#F6EFE2] border border-[#D4C2A6] text-sm text-[#2B1D14] placeholder:text-[#8E7868] focus:outline-none focus:border-[#8C5230] shadow-2xs"
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => setBusqueda('')}
                    aria-label="Limpiar búsqueda"
                    className="text-[#7D6655] hover:text-[#2B1D14] absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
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
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        activa
                          ? 'bg-[#352319] text-[#F7F0E2] shadow-2xs'
                          : 'bg-[#F6EFE2] text-[#634F41] border border-[#D4C2A6] hover:border-[#B9A180] hover:text-[#2B1D14]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {juegosFiltrados.length === 0 ? (
              <div className="bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl p-8 text-center">
                <p className="text-[#2B1D14] font-bold mb-2">
                  No hay juegos que coincidan con ese filtro.
                </p>
                <p className="text-sm text-[#634F41] mb-4">
                  Prueba a limpiar el buscador o volver a mostrar todas las categorías.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFiltroCategoria('Todos');
                    setBusqueda('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold cursor-pointer"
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
                    nivelActual: 1,
                    nivelSiguientePendiente: 1,
                    nivelSeleccionado: null,
                    totalNiveles: NIVELES_POR_JUEGO,
                    porcentaje: 0,
                    completado: false
                  };

                  return (
                    <div
                      key={juego.id}
                      onClick={() => abrirJuego(juego.id)}
                      className="bg-[#F6EFE2] rounded-3xl border border-[#D4C2A6] hover:border-[#A87A54] hover:shadow-md p-5 flex flex-col justify-between transition-all cursor-pointer shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className={`${juego.color} p-3 rounded-2xl text-[#F7F0E2] shadow-2xs`}>
                            <Icono className="w-6 h-6" />
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EAE0CE] text-[#634F41] border border-[#D6C4A8]">
                            {juego.categoria}
                          </span>
                        </div>

                        <h3 className="font-bold text-lg text-[#2B1D14] mb-1.5">
                          {juego.titulo}
                        </h3>
                        <p className="text-sm text-[#634F41] leading-relaxed mb-4">
                          {juego.descripcion}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#6F5949] mb-1">
                          <span>
                            {prog.completado
                              ? '500/500 completados'
                              : `Nivel ${prog.nivelActual}/${prog.totalNiveles} (${prog.superados} sup.)`}
                          </span>
                          <span className={prog.completado ? 'text-[#4D7C5B]' : 'text-[#8C5230]'}>
                            {prog.porcentaje}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E3D6C0] rounded-full overflow-hidden mb-3">
                          <div
                            className={`h-full transition-all duration-300 rounded-full ${
                              prog.completado ? 'bg-[#4D7C5B]' : 'bg-[#A84D0B]'
                            }`}
                            style={{ width: `${prog.porcentaje}%` }}
                          />
                        </div>

                        {/* Selector rápido de nivel (1-500) */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center justify-between gap-2 mb-3 text-[11px] font-bold text-[#634F41]"
                        >
                          <label htmlFor={`nivel-${juego.id}`} className="shrink-0">
                            Ir a nivel:
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              id={`nivel-${juego.id}`}
                              type="number"
                              min={1}
                              max={prog.totalNiveles}
                              value={prog.nivelActual}
                              onChange={(e) => cambiarNivelEnTarjeta(juego.id, e.target.value)}
                              className="w-16 px-2 py-1 rounded-lg bg-[#EFE4D2] border border-[#D4C2A6] text-xs font-extrabold text-center text-[#2B1D14] focus:outline-none focus:border-[#8C5230]"
                            />
                            {prog.nivelSeleccionado &&
                              prog.nivelSeleccionado !== prog.nivelSiguientePendiente && (
                                <button
                                  type="button"
                                  onClick={() => cambiarNivelEnTarjeta(juego.id, prog.nivelSiguientePendiente)}
                                  title="Volver al siguiente nivel pendiente"
                                  className="px-1.5 py-1 rounded-lg bg-[#E5D7C1] hover:bg-[#D8C6AA] text-[10px] font-extrabold text-[#4A3525] cursor-pointer"
                                >
                                  Sig.
                                </button>
                              )}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="w-full py-2.5 bg-[#352319] hover:bg-[#7E492B] text-[#F7F0E2] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                          Jugar nivel {prog.nivelActual}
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

      <footer className="max-w-5xl mx-auto px-4 py-6 text-center text-xs text-[#7D6655]">
        El hiper foco de Nes · Espacio tranquilo para jugar y aprender cada día
      </footer>

      <BlocNotas abierto={blocAbierto} alCerrar={() => setBlocAbierto(false)} />
    </div>
  );
}