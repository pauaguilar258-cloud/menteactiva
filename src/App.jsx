import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOpen, Grid3X3, Layers, Hexagon, Calculator,
  Search, Clock, FileQuestion, BrainCircuit, TrendingUp,
  KeyRound, GitCommitHorizontal, LayoutGrid, Scale, ListChecks,
  Users, Trophy, BarChart3, User, Play, RotateCcw, X, Flame,
  Sparkles, CheckCircle2, NotebookPen, Coffee, ArrowLeft, Lightbulb,
  Sun, Moon, Type, ArrowRight, HeartHandshake, Home, Store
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
import ZonaPersonal from './components/ZonaPersonal';
import { GranoCafeIcon } from './components/MuebleArte';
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
import {
  GRANOS_POR_NIVEL,
  GRANOS_RETO_DIARIO,
  cargarEstadoHabitacion,
  sumarGranosHabitacion
} from './utils/tiendaHabitacion';

const CLAVE_AMBIENTE = 'menteactiva_ambiente_cozy_v1';
const CLAVE_LECTURA = 'menteactiva_lectura_comoda_v1';
const CLAVE_RACHAS_JUEGO = 'menteactiva_rachas_por_juego_v1';
const CADA_NIVELES_DESCANSO = 15;

const AMBIENTES_COZY = {
  cafecito: {
    id: 'cafecito',
    etiqueta: 'Cafecito',
    icono: Coffee,
    pageBg: 'bg-[#E8DEC8] text-[#2B1D14]',
    headerBg: 'bg-[#F2E9D8]/95 border-[#D4C2A6]',
    cardBg: 'bg-[#F6EFE2] border-[#D4C2A6]',
    subCardBg: 'bg-[#EFE4D2] border-[#D4C2A6]',
    mutedText: 'text-[#634F41]',
    softText: 'text-[#6F5949]',
    titleText: 'text-[#2B1D14]'
  },
  lino: {
    id: 'lino',
    etiqueta: 'Lino suave',
    icono: Sun,
    pageBg: 'bg-[#EFE9DC] text-[#2C2118]',
    headerBg: 'bg-[#F7F3EA]/95 border-[#DDD0BC]',
    cardBg: 'bg-[#FAF6EE] border-[#DDD0BC]',
    subCardBg: 'bg-[#F2ECE0] border-[#DDD0BC]',
    mutedText: 'text-[#665445]',
    softText: 'text-[#776453]',
    titleText: 'text-[#2C2118]'
  },
  vela: {
    id: 'vela',
    etiqueta: 'Vela nocturna',
    icono: Moon,
    pageBg: 'bg-[#211812] text-[#F4E9D8]',
    headerBg: 'bg-[#2B1F17]/95 border-[#473427]',
    cardBg: 'bg-[#31241B] border-[#4C382A]',
    subCardBg: 'bg-[#261B14] border-[#463326]',
    mutedText: 'text-[#D6C2A8]',
    softText: 'text-[#C2AA8C]',
    titleText: 'text-[#F7EFE2]'
  }
};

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

const JUEGOS_CON_PISTAS_DENSAS = new Set([
  'nonograma',
  'criptograma',
  'escalera',
  'deduccion',
  'sudoku',
  'cifras'
]);

const PISTAS_POR_JUEGO = {
  nonograma: [
    'Empieza por las filas o columnas cuya suma de bloques más los espacios mínimos entre ellos se acerque al ancho total: ahí se solapan casillas seguras.',
    'Si una línea tiene un bloque grande cerca de un borde, comprueba hasta dónde puede desplazarse sin salirse ni chocar con el siguiente grupo.',
    'Cuando un bloque ya está completo en una fila o columna, el resto de huecos de esa línea pueden marcarse como vacíos para despejar cruces.'
  ],
  criptograma: [
    'Fíjate en las palabras cortas de 1, 2 o 3 letras y en las letras que se repiten justo al principio o al final de palabras.',
    'Las vocales y las terminaciones frecuentes suelen repetirse en varias palabras distintas del mensaje: contrasta hipótesis en vez de fijar una letra a ciegas.',
    'Si una sustitución hace que en otra palabra aparezca una combinación imposible, descarta esa asignación y prueba la alternativa.'
  ],
  escalera: [
    'Compara letra a letra la palabra actual con la palabra objetivo: prioriza los cambios que acerquen una posición a su letra final sin romper la validez del paso.',
    'Evita cambiar letras en posiciones que ya coinciden con el objetivo, salvo que sea imprescindible para abrir un puente léxico.',
    'Si te ves dando vueltas entre dos palabras parecidas, retrocede un paso y prueba modificar otra vocal o consonante.'
  ],
  deduccion: [
    'Traduce primero cada pista a descartes directos o exclusiones mutuas antes de intentar asignar valores positivos.',
    'Busca el elemento o categoría que tenga menos opciones posibles tras aplicar las restricciones: suele ser la llave para encadenar el resto.',
    'Revisa las pistas negativas o condicionales en pareja: si A no puede ir con X y B tampoco, ¿quién queda?'
  ],
  sudoku: [
    'Busca números que ya aparezcan en dos filas o columnas de una misma franja para ver en qué casilla del bloque restante encajan.',
    'Fíjate en las celdas que tienen muy pocos candidatos posibles por su fila, columna y caja de 3×3.',
    'No fuerces una casilla sin comprobar antes si deja a otra celda del mismo bloque sin opciones válidas.'
  ],
  cifras: [
    'Si el objetivo es alto, aprovéchate de multiplicar números medianos o grandes para acercarte rápido al orden de magnitud.',
    'Si te quedas a pocos puntos del objetivo, mira qué cifra suelta o qué resta/suma pequeña te permite ajustar el último tramo.',
    'Guarda los números cómodos (como 1, 2 o múltiplos sencillos) para rematar el ajuste fino al final.'
  ]
};

function cargarRachasPorJuego() {
  try {
    const raw = localStorage.getItem(CLAVE_RACHAS_JUEGO);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function obtenerPistaSutil(idJuego, nivel = 1, indicePista = 0) {
  const lista = PISTAS_POR_JUEGO[idJuego] || [
    'Divide el problema en partes pequeñas y descarta primero lo que contradiga las pistas actuales.',
    'Observa los patrones que se repiten antes de hacer un movimiento arriesgado.',
    'Si te atascas, revisa desde el último paso seguro y prueba un enfoque distinto.'
  ];
  const baseIdx = ((Number(nivel) || 1) + indicePista) % lista.length;
  return lista[baseIdx];
}

function obtenerSaludoCozy() {
  const hora = new Date().getHours();
  if (hora >= 6 && hora < 13) return 'Buenos días · Cafecito y mente despejada';
  if (hora >= 13 && hora < 20) return 'Buenas tardes · Un ratito tranquilo de puzles';
  return 'Noche tranquila · Ideal para pensar sin prisas';
}

export default function App() {
  const [ambienteId, setAmbienteId] = useState(() => {
    try {
      const guardado = localStorage.getItem(CLAVE_AMBIENTE);
      return guardado && AMBIENTES_COZY[guardado] ? guardado : 'cafecito';
    } catch {
      return 'cafecito';
    }
  });

  const [lecturaGrande, setLecturaGrande] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_LECTURA) === '1';
    } catch {
      return false;
    }
  });

  const [rachasPorJuego, setRachasPorJuego] = useState(() => cargarRachasPorJuego());

  const [juegoActivo, setJuegoActivo] = useState(null);
  const [nivelEnPartida, setNivelEnPartida] = useState(null);
  const [partidaCompletadaEnCurso, setPartidaCompletadaEnCurso] = useState(false);

  const [selectorJuegoId, setSelectorJuegoId] = useState(null);
  const [bloqueNiveles, setBloqueNiveles] = useState(0);
  const [filtroNiveles, setFiltroNiveles] = useState('todos');
  const [indicePista, setIndicePista] = useState(0);
  const [pistaVisible, setPistaVisible] = useState(false);

  const [nivelesSesionHoy, setNivelesSesionHoy] = useState(0);
  const [avisoNivelCompletado, setAvisoNivelCompletado] = useState(null);
  const [avisoDescanso, setAvisoDescanso] = useState(false);

  const [modoDiarioActivo, setModoDiarioActivo] = useState(false);
  const [verEstadisticas, setVerEstadisticas] = useState(false);
  const [verRanking, setVerRanking] = useState(false);
  const [verAdmin, setVerAdmin] = useState(false);
  const [vistaZonaPersonal, setVistaZonaPersonal] = useState(null);
  const [blocAbierto, setBlocAbierto] = useState(false);
  const [estadoProgreso, setEstadoProgreso] = useState(() => cargarEstadoProgreso());
  const [estadoHabitacion, setEstadoHabitacion] = useState(() =>
    cargarEstadoHabitacion(cargarEstadoProgreso().usuarioActivo || 'Invitado')
  );
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const tema = AMBIENTES_COZY[ambienteId] || AMBIENTES_COZY.cafecito;

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_AMBIENTE, ambienteId);
    } catch {
      // Ignorar
    }
  }, [ambienteId]);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_LECTURA, lecturaGrande ? '1' : '0');
    } catch {
      // Ignorar
    }
  }, [lecturaGrande]);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_RACHAS_JUEGO, JSON.stringify(rachasPorJuego));
    } catch {
      // Ignorar
    }
  }, [rachasPorJuego]);

  useEffect(() => {
    setEstadoHabitacion(cargarEstadoHabitacion(estadoProgreso.usuarioActivo || 'Invitado'));
  }, [estadoProgreso.usuarioActivo]);

  const sumarRachaJuego = useCallback((idJuego) => {
    if (!idJuego) return;
    setRachasPorJuego((prev) => {
      const actual = prev[idJuego] || { racha: 0, mejor: 0 };
      const nuevaRacha = (actual.racha || 0) + 1;
      const nuevoMejor = Math.max(actual.mejor || 0, nuevaRacha);
      return {
        ...prev,
        [idJuego]: { racha: nuevaRacha, mejor: nuevoMejor }
      };
    });
  }, []);

  const resetearRachaJuego = useCallback((idJuego) => {
    if (!idJuego) return;
    setRachasPorJuego((prev) => {
      const actual = prev[idJuego] || { racha: 0, mejor: 0 };
      if (!actual.racha) return prev;
      return {
        ...prev,
        [idJuego]: { racha: 0, mejor: actual.mejor || 0 }
      };
    });
  }, []);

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
  }, [verEstadisticas, verRanking, verAdmin, vistaZonaPersonal, juegoActivo, selectorJuegoId]);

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

  const registrarCelebracionNivel = useCallback(
    (idJuego, nivel, esDiario = false) => {
      const meta = listaConNiveles.find((j) => j.id === idJuego);
      const nivelNum = Number(nivel) || mapaDetalle[idJuego]?.nivelActual || 1;
      const siguiente = Math.min(NIVELES_POR_JUEGO, nivelNum + 1);
      const granosGanados = esDiario ? GRANOS_RETO_DIARIO : GRANOS_POR_NIVEL;
      const habActualizada = sumarGranosHabitacion(
        estadoProgreso.usuarioActivo || 'Invitado',
        granosGanados
      );
      setEstadoHabitacion(habActualizada);
      setPartidaCompletadaEnCurso(true);
      sumarRachaJuego(idJuego);
      setNivelesSesionHoy((prev) => {
        const totalHoy = prev + 1;
        if (totalHoy % CADA_NIVELES_DESCANSO === 0) {
          setAvisoDescanso(true);
        }
        return totalHoy;
      });
      setAvisoNivelCompletado({
        idJuego,
        titulo: meta?.titulo || 'Juego',
        nivel: nivelNum,
        siguienteNivel: siguiente,
        esDiario,
        granosGanados
      });
    },
    [listaConNiveles, mapaDetalle, sumarRachaJuego, estadoProgreso.usuarioActivo]
  );

  useEffect(() => {
    const onNivelCompletado = (e) => {
      const { idJuego, nivel } = e.detail || {};
      if (!idJuego) return;
      if (modoDiarioActivo && juegoRetoDia && idJuego === juegoRetoDia.id) {
        const actualizado = registrarRetoDiarioCompletado(idJuego, listaConNiveles);
        setEstadoProgreso(actualizado);
        registrarCelebracionNivel(idJuego, retoInfo?.nivelDiario || 1, true);
        return;
      }
      const actualizado = registrarNivelCompletado(idJuego, nivel, listaConNiveles);
      setEstadoProgreso(actualizado);
      registrarCelebracionNivel(idJuego, nivel, false);
    };

    const onPartidaJugada = (e) => {
      const { idJuego } = e.detail || {};
      if (!idJuego) return;
      const actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
      setEstadoProgreso(actualizado);
    };

    const onPartidaPerdida = (e) => {
      const { idJuego } = e.detail || {};
      const objetivo = idJuego || juegoActivo;
      if (objetivo) resetearRachaJuego(objetivo);
    };

    window.addEventListener('menteactiva:nivel-completado', onNivelCompletado);
    window.addEventListener('menteactiva:partida-jugada', onPartidaJugada);
    window.addEventListener('menteactiva:partida-perdida', onPartidaPerdida);
    return () => {
      window.removeEventListener('menteactiva:nivel-completado', onNivelCompletado);
      window.removeEventListener('menteactiva:partida-jugada', onPartidaJugada);
      window.removeEventListener('menteactiva:partida-perdida', onPartidaPerdida);
    };
  }, [
    modoDiarioActivo,
    juegoRetoDia,
    retoInfo,
    listaConNiveles,
    registrarCelebracionNivel,
    juegoActivo,
    resetearRachaJuego
  ]);

  const cerrarPartidaSinCompletarSiAplica = useCallback(() => {
    if (juegoActivo && !partidaCompletadaEnCurso && juegoActivo !== 'codigo-cooperativo') {
      resetearRachaJuego(juegoActivo);
    }
  }, [juegoActivo, partidaCompletadaEnCurso, resetearRachaJuego]);

  const lanzarPartidaDirecta = useCallback(
    (idJuego, opciones = {}) => {
      cerrarPartidaSinCompletarSiAplica();
      const esDiario = Boolean(opciones.esDiario);
      let actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
      let nivelElegido = mapaDetalle[idJuego]?.nivelSiguientePendiente || mapaDetalle[idJuego]?.nivelActual || 1;
      if (!esDiario && typeof opciones.nivel === 'number' && opciones.nivel >= 1) {
        actualizado = seleccionarNivelJuego(idJuego, opciones.nivel, listaConNiveles);
        nivelElegido = opciones.nivel;
      }
      setEstadoProgreso(actualizado);
      setSelectorJuegoId(null);
      setVerEstadisticas(false);
      setVerRanking(false);
      setVerAdmin(false);
      setVistaZonaPersonal(null);
      setPistaVisible(false);
      setIndicePista(0);
      setAvisoNivelCompletado(null);
      setPartidaCompletadaEnCurso(false);
      setModoDiarioActivo(esDiario);
      setNivelEnPartida(nivelElegido);
      setJuegoActivo(idJuego);
    },
    [cerrarPartidaSinCompletarSiAplica, listaConNiveles, mapaDetalle]
  );

  const abrirSelectorDeJuego = useCallback(
    (idJuego) => {
      cerrarPartidaSinCompletarSiAplica();
      if (idJuego === 'codigo-cooperativo') {
        lanzarPartidaDirecta(idJuego);
        return;
      }
      const detalle = mapaDetalle[idJuego];
      const nivelBase = detalle?.nivelActual || 1;
      const bloqueInicial = Math.floor((Math.max(1, nivelBase) - 1) / 50);

      setJuegoActivo(null);
      setNivelEnPartida(null);
      setPartidaCompletadaEnCurso(false);
      setModoDiarioActivo(false);
      setVerEstadisticas(false);
      setVerRanking(false);
      setVerAdmin(false);
      setVistaZonaPersonal(null);
      setPistaVisible(false);
      setIndicePista(0);
      setFiltroNiveles('todos');
      setBloqueNiveles(Math.min(9, Math.max(0, bloqueInicial)));
      setSelectorJuegoId(idJuego);
    },
    [cerrarPartidaSinCompletarSiAplica, lanzarPartidaDirecta, mapaDetalle]
  );

  const irAPortada = useCallback(() => {
    cerrarPartidaSinCompletarSiAplica();
    setJuegoActivo(null);
    setNivelEnPartida(null);
    setPartidaCompletadaEnCurso(false);
    setSelectorJuegoId(null);
    setModoDiarioActivo(false);
    setVerEstadisticas(false);
    setVerRanking(false);
    setVerAdmin(false);
    setVistaZonaPersonal(null);
    setPistaVisible(false);
  }, [cerrarPartidaSinCompletarSiAplica]);

  const abrirZonaPersonal = (pestana = 'habitacion') => {
    cerrarPartidaSinCompletarSiAplica();
    setJuegoActivo(null);
    setSelectorJuegoId(null);
    setModoDiarioActivo(false);
    setVerEstadisticas(false);
    setVerRanking(false);
    setVerAdmin(false);
    setVistaZonaPersonal(pestana);
  };

  const juegoSelectorMeta = useMemo(
    () => listaConNiveles.find((j) => j.id === selectorJuegoId) || null,
    [listaConNiveles, selectorJuegoId]
  );

  const infoUsuarioSelector = useMemo(() => {
    if (!selectorJuegoId) return null;
    const user = estadoProgreso.usuarioActivo || 'Invitado';
    const datosUser = estadoProgreso.usuarios?.[user] || {};
    const infoJuego = datosUser.juegos?.[selectorJuegoId] || {};
    const setSuperados = new Set(infoJuego.nivelesCompletados || []);
    const detalle = mapaDetalle[selectorJuegoId];
    const rachaData = rachasPorJuego[selectorJuegoId] || { racha: 0, mejor: 0 };
    return {
      setSuperados,
      nivelActual: detalle?.nivelActual || 1,
      nivelSiguientePendiente: detalle?.nivelSiguientePendiente || 1,
      superadosCount: detalle?.superados || 0,
      rachaJuego: rachaData.racha || 0,
      mejorRachaJuego: rachaData.mejor || 0
    };
  }, [selectorJuegoId, estadoProgreso, mapaDetalle, rachasPorJuego]);

  useEffect(() => {
    const manejarTeclado = (e) => {
      if (blocAbierto) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        if (juegoActivo) {
          e.preventDefault();
          if (modoDiarioActivo || juegoActivo === 'codigo-cooperativo') {
            irAPortada();
          } else {
            abrirSelectorDeJuego(juegoActivo);
          }
        } else if (selectorJuegoId || verEstadisticas || verRanking || verAdmin || vistaZonaPersonal) {
          e.preventDefault();
          irAPortada();
        }
      } else if (e.key === 'Enter' && juegoSelectorMeta && infoUsuarioSelector) {
        e.preventDefault();
        lanzarPartidaDirecta(juegoSelectorMeta.id, {
          nivel: infoUsuarioSelector.nivelSiguientePendiente
        });
      }
    };

    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [
    blocAbierto,
    juegoActivo,
    modoDiarioActivo,
    selectorJuegoId,
    verEstadisticas,
    verRanking,
    verAdmin,
    vistaZonaPersonal,
    juegoSelectorMeta,
    infoUsuarioSelector,
    irAPortada,
    abrirSelectorDeJuego,
    lanzarPartidaDirecta
  ]);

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

  const completarNivelJuego = (idJuego, nivel = null) => {
    if (modoDiarioActivo && juegoRetoDia && idJuego === juegoRetoDia.id) {
      const actualizado = registrarRetoDiarioCompletado(idJuego, listaConNiveles);
      setEstadoProgreso(actualizado);
      registrarCelebracionNivel(idJuego, retoInfo?.nivelDiario || 1, true);
      return;
    }
    const actualizado = registrarNivelCompletado(idJuego, nivel, listaConNiveles);
    setEstadoProgreso(actualizado);
    registrarCelebracionNivel(idJuego, nivel, false);
  };

  const registrarPartidaJuego = (idJuego) => {
    const actualizado = registrarPartidaJugada(idJuego, listaConNiveles);
    setEstadoProgreso(actualizado);
  };

  const propsComunesJuego = (idJuego) => {
    const detalleJuego = mapaDetalle[idJuego];
    const nivelActual = modoDiarioActivo && retoInfo?.nivelDiario
      ? retoInfo.nivelDiario
      : nivelEnPartida || detalleJuego?.nivelActual || 1;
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

  const nivelesVisibles = useMemo(() => {
    if (!infoUsuarioSelector) return [];
    const { setSuperados } = infoUsuarioSelector;

    if (filtroNiveles === 'superados') {
      return Array.from(setSuperados)
        .filter((n) => n >= 1 && n <= NIVELES_POR_JUEGO)
        .sort((a, b) => a - b);
    }

    if (filtroNiveles === 'pendientes') {
      const lista = [];
      for (let n = 1; n <= NIVELES_POR_JUEGO; n += 1) {
        if (!setSuperados.has(n)) lista.push(n);
      }
      return lista;
    }

    const inicio = bloqueNiveles * 50 + 1;
    const fin = Math.min(NIVELES_POR_JUEGO, inicio + 49);
    const lista = [];
    for (let n = inicio; n <= fin; n += 1) {
      lista.push(n);
    }
    return lista;
  }, [infoUsuarioSelector, filtroNiveles, bloqueNiveles]);

  const juegoActivoMeta = useMemo(
    () => listaConNiveles.find((j) => j.id === juegoActivo) || null,
    [listaConNiveles, juegoActivo]
  );
  const rachaJuegoActivo = useMemo(() => {
    if (!juegoActivo) return { racha: 0, mejor: 0 };
    return rachasPorJuego[juegoActivo] || { racha: 0, mejor: 0 };
  }, [juegoActivo, rachasPorJuego]);

  const tienePistasSutiles = Boolean(
    juegoActivo && !modoDiarioActivo && JUEGOS_CON_PISTAS_DENSAS.has(juegoActivo)
  );
  const nivelEnCurso = juegoActivo
    ? (nivelEnPartida || mapaDetalle[juegoActivo]?.nivelActual || 1)
    : 1;

  const renderJuegoActivo = () => {
    switch (juegoActivo) {
      case 'palabra-secreta':
        return <PalabraSecreta {...propsComunesJuego('palabra-secreta')} />;
      case 'conexiones':
        return <ConexionPalabras {...propsComunesJuego('conexiones')} />;
      case 'cifras':
        return <CalculoExpres {...propsComunesJuego('cifras')} />;
      case 'sudoku':
        return <Sudoku {...propsComunesJuego('sudoku')} />;
      case 'panal':
        return <PanalLetras {...propsComunesJuego('panal')} />;
      case 'timeline':
        return <LineaTiempo {...propsComunesJuego('timeline')} />;
      case 'sopa':
        return <SopaLetras {...propsComunesJuego('sopa')} />;
      case 'autodefinido':
        return <MiniCrucigrama {...propsComunesJuego('autodefinido')} />;
      case 'secuencias':
        return <SecuenciasLogicas {...propsComunesJuego('secuencias')} />;
      case 'criptograma':
        return <Criptograma {...propsComunesJuego('criptograma')} />;
      case 'escalera':
        return <EscaleraPalabras {...propsComunesJuego('escalera')} />;
      case 'nonograma':
        return <Nonograma {...propsComunesJuego('nonograma')} />;
      case 'estimacion':
        return <EstimacionRapida {...propsComunesJuego('estimacion')} />;
      case 'deduccion':
        return <ReglasDeduccion {...propsComunesJuego('deduccion')} />;
      case 'codigo-cooperativo':
        return <CodigoCooperativo {...propsComunesJuego('codigo-cooperativo')} />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip transition-colors duration-200 ${tema.pageBg}`}
      style={{ fontSize: lecturaGrande ? '107%' : '100%' }}
    >
      <header className={`w-full backdrop-blur-xs border-b sticky top-0 z-10 ${tema.headerBg}`}>
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={irAPortada}
            className="flex items-center gap-2 cursor-pointer min-w-0 group"
          >
            <div className="bg-[#7E492B] group-hover:bg-[#65381F] transition-colors p-2 rounded-2xl text-[#F7F0E2] shadow-2xs shrink-0">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div className="text-left min-w-0">
              <h1 className={`font-extrabold text-sm sm:text-lg tracking-tight leading-tight truncate ${tema.titleText}`}>
                El hiper foco de Nes
              </h1>
              <span className={`block text-[11px] font-medium truncate ${tema.softText}`}>
                Rincón diario de puzles y calma
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className={`inline-flex p-0.5 rounded-xl border ${tema.subCardBg}`}>
              {Object.values(AMBIENTES_COZY).map((amb) => {
                const IconAmb = amb.icono;
                const activo = ambienteId === amb.id;
                return (
                  <button
                    key={amb.id}
                    type="button"
                    onClick={() => setAmbienteId(amb.id)}
                    title={`Ambiente ${amb.etiqueta}`}
                    className={`inline-flex items-center gap-1 px-1.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      activo
                        ? 'bg-[#7E492B] text-[#F7F0E2]'
                        : `${tema.mutedText} hover:opacity-100 opacity-80`
                    }`}
                  >
                    <IconAmb className="w-3 h-3" />
                    <span className="hidden lg:inline">{amb.etiqueta}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setLecturaGrande((prev) => !prev)}
              title="Alternar tamaño de texto cómodo"
              className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                lecturaGrande
                  ? 'bg-[#7E492B] text-[#F7F0E2] border-[#65381F]'
                  : `${tema.subCardBg} ${tema.mutedText}`
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>{lecturaGrande ? 'A+' : 'A'}</span>
            </button>

            <button
              type="button"
              onClick={() => abrirZonaPersonal('habitacion')}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[#DCE6D5] text-[#2B461F] hover:bg-[#CEE0C3] border border-[#B7C9AB] transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-[#355427]" />
              <span>Mi sala</span>
            </button>

            <button
              type="button"
              onClick={() => abrirZonaPersonal('tienda')}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[#F2DFB3] text-[#6E3914] hover:bg-[#EAD19A] border border-[#D8B872] transition-colors cursor-pointer"
            >
              <Store className="w-3.5 h-3.5 text-[#A84D0B]" />
              <span>Tienda</span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#7E492B] text-[#F7F0E2] text-[10px] font-extrabold">
                <GranoCafeIcon className="w-2.5 h-2.5 text-[#F5C95A]" />
                {estadoHabitacion.granos}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBlocAbierto(true)}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[#E5D6BE] text-[#5F371F] hover:bg-[#DAC7A9] border border-[#CBB596] transition-colors cursor-pointer"
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span>Notas</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setJuegoActivo(null);
                setSelectorJuegoId(null);
                setModoDiarioActivo(false);
                setVerEstadisticas(false);
                setVerAdmin(false);
                setVistaZonaPersonal(null);
                setVerRanking(true);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[#EFE1C6] text-[#7D4412] hover:bg-[#E5D3B0] border border-[#D4BE98] transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-[#A84D0B]" />
              <span>Ranking</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setJuegoActivo(null);
                setSelectorJuegoId(null);
                setModoDiarioActivo(false);
                setVerRanking(false);
                setVerAdmin(false);
                setVistaZonaPersonal(null);
                setVerEstadisticas(true);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[#DFD2BC] text-[#352319] hover:bg-[#D4C4AA] border border-[#C5B296] transition-colors cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#7E492B]" />
              <span>Estadísticas</span>
            </button>
          </div>
        </div>
      </header>

      {avisoDescanso && (
        <div className="max-w-5xl mx-auto px-4 pt-4">
          <div className="bg-[#F5E7CE] border border-[#D4B47C] text-[#4A2E14] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <HeartHandshake className="w-5 h-5 text-[#9C521A] shrink-0" />
              <span>
                ¡Lleváis {nivelesSesionHoy} niveles superados hoy! Buen momento para estirar, tomar un sorbo o descansar la vista un ratito.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAvisoDescanso(false)}
              className="px-3 py-1 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold cursor-pointer transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {avisoNivelCompletado && (
        <div className="max-w-5xl mx-auto px-4 pt-4">
          <div className="bg-[#DCE6D5] border border-[#9BB68D] text-[#243B1B] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <CheckCircle2 className="w-5 h-5 text-[#3B6347] shrink-0" />
              <span>
                {avisoNivelCompletado.esDiario
                  ? `¡Reto diario de ${avisoNivelCompletado.titulo} completado!`
                  : `¡Nivel ${avisoNivelCompletado.nivel} de ${avisoNivelCompletado.titulo} superado!`}{' '}
                <span className="font-semibold opacity-85">
                  (+{avisoNivelCompletado.granosGanados} granitos de café · Racha en juego: {(rachasPorJuego[avisoNivelCompletado.idJuego]?.racha || 0)} · {nivelesSesionHoy} {nivelesSesionHoy === 1 ? 'nivel hoy' : 'niveles hoy'})
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!avisoNivelCompletado.esDiario && (
                <button
                  type="button"
                  onClick={() =>
                    lanzarPartidaDirecta(avisoNivelCompletado.idJuego, {
                      nivel: avisoNivelCompletado.siguienteNivel
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#355427] hover:bg-[#27401C] text-[#F7F0E2] text-xs font-extrabold cursor-pointer transition-colors"
                >
                  <span>Nivel {avisoNivelCompletado.siguienteNivel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setAvisoNivelCompletado(null)}
                aria-label="Cerrar aviso"
                className="p-1 rounded-lg hover:bg-[#C6D6BC] text-[#243B1B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        {vistaZonaPersonal ? (
          <ZonaPersonal
            usuario={resumen.usuario}
            estadoHabitacion={estadoHabitacion}
            setEstadoHabitacion={setEstadoHabitacion}
            ambienteId={ambienteId}
            pestanaInicial={vistaZonaPersonal}
            alVolver={irAPortada}
          />
        ) : verAdmin ? (
          <PanelAdmin
            listaJuegos={listaConNiveles}
            ambienteId={ambienteId}
            alVolver={() => setVerAdmin(false)}
          />
        ) : verRanking ? (
          <RankingOnline
            usuarioActual={resumen.usuario}
            listaJuegos={listaConNiveles}
            ambienteId={ambienteId}
            alVolver={() => setVerRanking(false)}
          />
        ) : verEstadisticas ? (
          <Estadisticas
            estadoProgreso={estadoProgreso}
            setEstadoProgreso={setEstadoProgreso}
            listaJuegos={listaConNiveles}
            ambienteId={ambienteId}
            alVolver={() => setVerEstadisticas(false)}
            alAbrirJuego={(id, opts) => lanzarPartidaDirecta(id, opts)}
            alAbrirAdmin={() => {
              setVerEstadisticas(false);
              setVerAdmin(true);
            }}
          />
        ) : juegoSelectorMeta && infoUsuarioSelector ? (
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={irAPortada}
                  title="Volver a juegos (Esc)"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${tema.cardBg}`}
                >
                  <ArrowLeft className="w-4 h-4" /> Volver a juegos
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={`text-xl sm:text-2xl font-extrabold ${tema.titleText}`}>
                      {juegoSelectorMeta.titulo} · Selector de niveles
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F1DFC0] text-[#8E430E] border border-[#DEC396]">
                      <Flame className="w-3.5 h-3.5 text-[#C86D0A]" />
                      Racha seguidas: {infoUsuarioSelector.rachaJuego}
                      {infoUsuarioSelector.mejorRachaJuego > 0 ? ` · Récord: ${infoUsuarioSelector.mejorRachaJuego}` : ''}
                    </span>
                  </div>
                  <p className={`text-xs ${tema.softText}`}>
                    {infoUsuarioSelector.superadosCount} de {NIVELES_POR_JUEGO} niveles superados · Pulsa Enter para continuar o Esc para volver
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  lanzarPartidaDirecta(juegoSelectorMeta.id, {
                    nivel: infoUsuarioSelector.nivelSiguientePendiente
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-extrabold cursor-pointer transition-colors shadow-2xs"
              >
                <Play className="w-4 h-4" />
                <span>Continuar nivel {infoUsuarioSelector.nivelSiguientePendiente}</span>
              </button>
            </div>

            <div className={`border rounded-3xl p-4 sm:p-5 space-y-4 shadow-2xs ${tema.cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className={`inline-flex p-1 rounded-2xl border ${tema.subCardBg}`}>
                  {[
                    { id: 'todos', label: 'Por bloques (1–500)' },
                    { id: 'pendientes', label: 'Pendientes' },
                    { id: 'superados', label: `Superados (${infoUsuarioSelector.superadosCount})` }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFiltroNiveles(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        filtroNiveles === tab.id
                          ? 'bg-[#7E492B] text-[#F7F0E2]'
                          : `${tema.mutedText}`
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className={`flex flex-wrap items-center gap-3 text-[11px] font-bold ${tema.mutedText}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#DCE6D5] border border-[#8CAE7C] inline-block" />
                    Superado
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#7E492B] inline-block" />
                    Siguiente
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className={`w-3 h-3 rounded-sm border inline-block ${tema.subCardBg}`} />
                    Pendiente
                  </span>
                </div>
              </div>

              {filtroNiveles === 'todos' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Array.from({ length: 10 }, (_, idx) => {
                    const desde = idx * 50 + 1;
                    const hasta = desde + 49;
                    const activo = bloqueNiveles === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setBloqueNiveles(idx)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                          activo
                            ? 'bg-[#7E492B] text-[#F7F0E2]'
                            : `${tema.subCardBg} ${tema.mutedText}`
                        }`}
                      >
                        {desde}–{hasta}
                      </button>
                    );
                  })}
                </div>
              )}

              {nivelesVisibles.length === 0 ? (
                <p className={`text-sm text-center py-8 ${tema.softText}`}>
                  No hay niveles en esta vista todavía.
                </p>
              ) : (
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 pt-1">
                  {nivelesVisibles.map((num) => {
                    const esSuperado = infoUsuarioSelector.setSuperados.has(num);
                    const esSiguiente = num === infoUsuarioSelector.nivelSiguientePendiente;

                    let estiloCasilla = `${tema.subCardBg} ${tema.titleText} hover:border-[#8C5230]`;
                    if (esSiguiente && !esSuperado) {
                      estiloCasilla =
                        'bg-[#7E492B] text-[#F7F0E2] border-[#65381F] ring-2 ring-[#C58C5E]/50';
                    } else if (esSuperado) {
                      estiloCasilla =
                        'bg-[#DCE6D5] text-[#2B461F] border-[#9BB68D] hover:bg-[#CEE0C3]';
                    }

                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() =>
                          lanzarPartidaDirecta(juegoSelectorMeta.id, { nivel: num })
                        }
                        className={`h-11 rounded-2xl border font-extrabold text-xs sm:text-sm flex items-center justify-center transition-all cursor-pointer shadow-2xs ${estiloCasilla}`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : juegoActivoMeta ? (
          <div className="space-y-2">
            <div className="max-w-5xl mx-auto px-4 pt-4 space-y-2">
              <div className={`border rounded-2xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 shadow-2xs ${tema.cardBg}`}>
                <span className={`text-xs font-bold ${tema.mutedText}`}>
                  {juegoActivoMeta.titulo} · Nivel {nivelEnCurso}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F1DFC0] text-[#8E430E] border border-[#DEC396]">
                  <Flame className="w-3.5 h-3.5 text-[#C86D0A]" />
                  Racha sin perder: {rachaJuegoActivo.racha}
                  {rachaJuegoActivo.mejor > 0 ? ` · Récord: ${rachaJuegoActivo.mejor}` : ''}
                </span>
              </div>

              {tienePistasSutiles && (
                <div>
                  <div className={`border rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-2xs ${tema.cardBg}`}>
                    <div className={`flex items-center gap-2 text-xs ${tema.mutedText}`}>
                      <Lightbulb className="w-4 h-4 text-[#B45309] shrink-0" />
                      <span className="font-bold">
                        Pista sutil de razonamiento ({juegoActivoMeta.titulo} · Nv. {nivelEnCurso})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {pistaVisible && (
                        <button
                          type="button"
                          onClick={() => setIndicePista((prev) => prev + 1)}
                          className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer ${tema.subCardBg} ${tema.mutedText}`}
                        >
                          Otra pista sutil
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPistaVisible((prev) => !prev)}
                        className={`px-3 py-1 rounded-xl border text-xs font-extrabold cursor-pointer ${tema.subCardBg} text-[#C87D4B]`}
                      >
                        {pistaVisible ? 'Ocultar pista' : 'Ver pista sutil'}
                      </button>
                    </div>
                  </div>

                  {pistaVisible && (
                    <div className={`mt-2 bg-[#F2E3C4] border border-[#D4B379] rounded-2xl px-4 py-3 text-[#2B1D14] leading-relaxed ${
                      lecturaGrande ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                    }`}>
                      {obtenerPistaSutil(juegoActivo, nivelEnCurso, indicePista)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {renderJuegoActivo()}
          </div>
        ) : (
          <div className="max-w-5xl mx-auto px-4 py-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-bold mb-3 shadow-2xs ${tema.cardBg} ${tema.mutedText}`}>
                <Coffee className="w-3.5 h-3.5 text-[#C87D4B]" />
                <span>{saludoCozy}</span>
              </div>
              <h2 className={`text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight ${tema.titleText}`}>
                Entrena tu mente a tu ritmo
              </h2>
              <p className={`${lecturaGrande ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'} ${tema.mutedText}`}>
                500 niveles por juego y un reto diario independiente para disfrutar cada día con calma.
              </p>
            </div>

            <div className={`border rounded-3xl p-4 sm:p-5 mb-5 shadow-2xs ${tema.cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                <div className={`flex flex-wrap items-center gap-2 text-sm font-bold ${tema.titleText}`}>
                  <User className="w-4 h-4 text-[#C87D4B]" />
                  <span>{resumen.usuario}</span>
                  <span className="opacity-50">·</span>
                  <span className={`font-semibold ${tema.mutedText}`}>
                    {resumen.juegosCompletados} de {resumen.totalActividades} juegos al 100%
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F1DFC0] text-[#8E430E] border border-[#DEC396]">
                    <Flame className="w-3.5 h-3.5 text-[#C86D0A]" />
                    Racha: {resumen.rachaActual} {resumen.rachaActual === 1 ? 'día' : 'días'}
                    {resumen.mejorRacha > 0 ? ` · Récord: ${resumen.mejorRacha}d` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F2DFB3] text-[#6E3914] border border-[#D8B872]">
                    <GranoCafeIcon className="w-3.5 h-3.5 text-[#7E492B]" />
                    {estadoHabitacion.granos} granitos
                  </span>
                  {nivelesSesionHoy > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#DCE6D5] text-[#355427] border border-[#B7C9AB]">
                      Hoy: +{nivelesSesionHoy} {nivelesSesionHoy === 1 ? 'nivel' : 'niveles'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-extrabold text-[#C87D4B]">
                    {resumen.porcentaje}% ({resumen.nivelesSuperados}/{resumen.nivelesTotales} niveles)
                  </span>

                  {siguienteJuegoPendiente && (
                    <button
                      type="button"
                      onClick={() =>
                        lanzarPartidaDirecta(siguienteJuegoPendiente.id, {
                          nivel: mapaDetalle[siguienteJuegoPendiente.id]?.nivelSiguientePendiente || 1
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        Continuar: {siguienteJuegoPendiente.titulo} (Nv.{' '}
                        {mapaDetalle[siguienteJuegoPendiente.id]?.nivelSiguientePendiente || 1})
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
                    <p className={`${lecturaGrande ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'} text-[#E2CBB0]`}>
                      {juegoRetoDia.descripcion}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => lanzarPartidaDirecta(juegoRetoDia.id, { esDiario: true })}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F5ECE0] text-[#543422] hover:bg-[#EADCC9] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  <Play className="w-4 h-4" />
                  <span>{retoCompletadoHoy ? 'Jugar diario de nuevo' : 'Jugar diario'}</span>
                </button>
              </div>
            )}

            <div className="mb-7 space-y-3">
              <div className="relative max-w-md">
                <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${tema.softText}`} />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar juego por nombre o tema..."
                  className={`w-full pl-9 pr-9 py-2.5 rounded-2xl border text-sm focus:outline-none focus:border-[#8C5230] shadow-2xs ${tema.cardBg} ${tema.titleText}`}
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => setBusqueda('')}
                    aria-label="Limpiar búsqueda"
                    className={`absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer ${tema.softText}`}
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
                          ? 'bg-[#7E492B] text-[#F7F0E2] shadow-2xs'
                          : `${tema.cardBg} ${tema.mutedText} hover:border-[#B9A180]`
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {juegosFiltrados.length === 0 ? (
              <div className={`border rounded-3xl p-8 text-center ${tema.cardBg}`}>
                <p className={`font-bold mb-2 ${tema.titleText}`}>
                  No hay juegos que coincidan con ese filtro.
                </p>
                <p className={`text-sm mb-4 ${tema.mutedText}`}>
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
                    totalNiveles: NIVELES_POR_JUEGO,
                    porcentaje: 0,
                    completado: false
                  };
                  const rachaCard = rachasPorJuego[juego.id]?.racha || 0;

                  return (
                    <div
                      key={juego.id}
                      onClick={() => abrirSelectorDeJuego(juego.id)}
                      className={`rounded-3xl border hover:border-[#A87A54] hover:shadow-md p-5 flex flex-col justify-between transition-all cursor-pointer shadow-2xs ${tema.cardBg}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <div className={`${juego.color} p-3 rounded-2xl text-[#F7F0E2] shadow-2xs`}>
                            <Icono className="w-6 h-6" />
                          </div>
                          <div className="flex items-center gap-1.5">
                            {rachaCard > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold px-2 py-1 rounded-full bg-[#F1DFC0] text-[#8E430E] border border-[#DEC396]">
                                <Flame className="w-3 h-3 text-[#C86D0A]" />
                                {rachaCard}
                              </span>
                            )}
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${tema.subCardBg} ${tema.mutedText}`}>
                              {juego.categoria}
                            </span>
                          </div>
                        </div>

                        <h3 className={`font-bold text-lg mb-1.5 ${tema.titleText}`}>
                          {juego.titulo}
                        </h3>
                        <p className={`${lecturaGrande ? 'text-base' : 'text-sm'} leading-relaxed mb-4 ${tema.mutedText}`}>
                          {juego.descripcion}
                        </p>
                      </div>

                      <div>
                        <div className={`flex items-center justify-between text-[11px] font-bold mb-1 ${tema.softText}`}>
                          <span>
                            {prog.completado
                              ? '500/500 completados'
                              : `${prog.superados}/${prog.totalNiveles} superados · Sig. Nv. ${prog.nivelSiguientePendiente}`}
                          </span>
                          <span className={prog.completado ? 'text-[#6E9E7B]' : 'text-[#C87D4B]'}>
                            {prog.porcentaje}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E3D6C0] rounded-full overflow-hidden mb-4">
                          <div
                            className={`h-full transition-all duration-300 rounded-full ${
                              prog.completado ? 'bg-[#4D7C5B]' : 'bg-[#A84D0B]'
                            }`}
                            style={{ width: `${prog.porcentaje}%` }}
                          />
                        </div>

                        <button
                          type="button"
                          className="w-full py-2.5 bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                          {juego.id === 'codigo-cooperativo'
                            ? 'Jugar duelo 2J'
                            : 'Elegir nivel (1–500)'}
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

      <footer className={`max-w-5xl mx-auto px-4 py-6 text-center text-xs ${tema.softText}`}>
        El hiper foco de Nes · Espacio tranquilo para jugar y aprender cada día · Atajos: Esc volver · Enter jugar
      </footer>

      <BlocNotas abierto={blocAbierto} alCerrar={() => setBlocAbierto(false)} />
    </div>
  );
}