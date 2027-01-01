import { Suspense, lazy, startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  CircleUserRound, Coffee, LayoutGrid, Lightbulb, CalendarDays,
  Moon, NotebookPen, Settings2, House, Store, Sun, Trophy, X
} from 'lucide-react';
import { JUEGOS, obtenerPista } from './data/juegos';
import Portada from './components/Portada';
import SelectorNiveles from './components/SelectorNiveles';
import Estadisticas from './components/Estadisticas';
import BlocNotas from './components/BlocNotas';
import LimiteErrores from './components/LimiteErrores';
import { GranoCafeIcon } from './components/MuebleArte';
import AvisosLogros from './components/AvisosLogros';
import {
  cargarEstadoProgreso,
  refrescarPerfilActivoDesdeNube,
  calcularResumenUsuario,
  registrarFallo,
  registrarNivelCompletado,
  registrarPartidaJugada,
  registrarRetoDiarioCompletado,
  seleccionarNivelJuego,
  sincronizarHabitacionEnNube,
  obtenerSemillaNivel,
  obtenerRetosRecientes
} from './utils/progreso.jsx';
import { cobrarLogros } from './utils/logros';
import { nivelDeFecha, nivelSiguienteA } from './utils/calendario';
import { cambiarConFundido, useNumeroSuave, usePresencia } from './utils/movimiento';
import {
  GRANOS_NIVEL_DEL_DIA,
  GRANOS_POR_NIVEL,
  GRANOS_RETO_DIARIO,
  cargarEstadoHabitacion,
  sumarGranosHabitacion
} from './utils/tiendaHabitacion';

const CARGADORES = {
  'palabra-secreta': () => import('./games/PalabraSecreta'),
  conexiones: () => import('./games/ConexionPalabras'),
  cifras: () => import('./games/CalculoExpres'),
  sudoku: () => import('./games/Sudoku'),
  panal: () => import('./games/PanalLetras'),
  timeline: () => import('./games/LineaTiempo'),
  sopa: () => import('./games/SopaLetras'),
  autodefinido: () => import('./games/MiniCrucigrama'),
  secuencias: () => import('./games/SecuenciasLogicas'),
  criptograma: () => import('./games/Criptograma'),
  escalera: () => import('./games/EscaleraPalabras'),
  nonograma: () => import('./games/Nonograma'),
  estimacion: () => import('./games/EstimacionRapida'),
  deduccion: () => import('./games/ReglasDeduccion'),
  'codigo-cooperativo': () => import('./games/CodigoCooperativo')
};
const COMPONENTES = Object.fromEntries(Object.entries(CARGADORES).map(([id, cargar]) => [id, lazy(cargar)]));
const cargarSala = () => import('./components/ZonaPersonal');
const cargarRanking = () => import('./components/RankingOnline');
const ZonaPersonal = lazy(cargarSala);
const RankingOnline = lazy(cargarRanking);
const PanelAdmin = lazy(() => import('./components/PanelAdmin'));

const CLAVE_AMBIENTE = 'menteactiva_ambiente_cozy_v1';
const CLAVE_LECTURA = 'menteactiva_lectura_comoda_v1';
const CLAVE_RACHAS_JUEGO = 'menteactiva_rachas_por_juego_v1';
const CADA_NIVELES_DESCANSO = 15;
const DURACION_AVISO_MS = 5000;
const USUARIO_ADMIN = 'Paupito_';
const DUELO = 'codigo-cooperativo';
const INICIO = { pantalla: 'inicio' };

const AMBIENTES = [
  { id: 'cafecito', etiqueta: 'Cafecito', icono: Coffee, barra: '#efe4d2' },
  { id: 'lino', etiqueta: 'Lino', icono: Sun, barra: '#f3ede1' },
  { id: 'vela', etiqueta: 'Vela', icono: Moon, barra: '#281c15' }
];

const SECCIONES = [
  { pantalla: 'inicio', etiqueta: 'Juegos', icono: LayoutGrid },
  { pantalla: 'sala', etiqueta: 'Mi casa', icono: House },
  { pantalla: 'tienda', etiqueta: 'Tienda', icono: Store },
  { pantalla: 'ranking', etiqueta: 'Ranking', icono: Trophy },
  { pantalla: 'perfil', etiqueta: 'Perfil', icono: CircleUserRound }
];

function leer(clave, porDefecto) {
  try {
    return localStorage.getItem(clave) ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento la preferencia dura lo que la visita
  }
}

function leerRachas() {
  try {
    return JSON.parse(leer(CLAVE_RACHAS_JUEGO, '{}')) || {};
  } catch {
    return {};
  }
}

// La pantalla actual vive en el historial, así el gesto de volver del iPad no saca de la web.
function useNavegacion() {
  const [vista, setVista] = useState(INICIO);

  useEffect(() => {
    window.history.replaceState({ vista: INICIO }, '');
    const alVolverAtras = (e) => startTransition(() => setVista(e.state?.vista || INICIO));
    window.addEventListener('popstate', alVolverAtras);
    return () => window.removeEventListener('popstate', alVolverAtras);
  }, []);

  const navegar = useCallback((nueva) => {
    window.history.pushState({ vista: nueva }, '');
    // La pantalla anterior se queda puesta hasta que la nueva está lista
    startTransition(() => setVista(nueva));
    window.scrollTo(0, 0);
  }, []);

  return [vista, navegar];
}

// Marca que se desliza hasta la sección activa del menú
function MarcaActiva({ activa, className }) {
  const marca = useRef(null);
  const [sitio, setSitio] = useState(null);

  useLayoutEffect(() => {
    const menu = marca.current.parentElement;
    const medir = () => {
      const boton = menu.querySelector('[aria-current="page"]');
      setSitio(boton?.offsetWidth ? { x: boton.offsetLeft, ancho: boton.offsetWidth } : null);
    };
    medir();
    const medidor = new ResizeObserver(medir);
    medidor.observe(menu);
    return () => medidor.disconnect();
  }, [activa]);

  return (
    <span ref={marca} aria-hidden="true" className="contents">
      {sitio && (
        <span
          className={`marca-activa ${className}`}
          style={{ width: sitio.ancho, transform: `translateX(${sitio.x}px)` }}
        />
      )}
    </span>
  );
}

function Ajustes({ ambienteId, setAmbienteId, lecturaGrande, setLecturaGrande }) {
  const [abierto, setAbierto] = useState(false);
  const visible = usePresencia(abierto);
  const caja = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const cerrarFuera = (e) => {
      if (!caja.current?.contains(e.target)) setAbierto(false);
    };
    const cerrarConTecla = (e) => {
      if (e.key === 'Escape') setAbierto(false);
    };
    document.addEventListener('pointerdown', cerrarFuera);
    document.addEventListener('keydown', cerrarConTecla);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      document.removeEventListener('keydown', cerrarConTecla);
    };
  }, [abierto]);

  return (
    <div className="relative" ref={caja}>
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-expanded={abierto}
        aria-label="Colores y tamaño de letra"
        className="w-11 h-11 grid place-items-center rounded-xl text-tinta2 hover:bg-papel3 cursor-pointer transition-colors"
      >
        <Settings2 className="w-5 h-5" />
      </button>
      {visible && (
        <div className={`${abierto ? 'despliega' : 'recoge'} absolute right-0 top-full mt-2 w-68 rounded-2xl border border-linea bg-papel p-4 shadow-lg space-y-4 text-tinta`}>
          <div>
            <p className="text-sm font-semibold mb-2">Ambiente</p>
            <div className="grid grid-cols-3 gap-2">
              {AMBIENTES.map(({ id, etiqueta, icono: Icono }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={ambienteId === id}
                  onClick={() => cambiarConFundido(() => setAmbienteId(id))}
                  className={`min-h-15 rounded-xl border text-sm flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                    ambienteId === id ? 'border-realce bg-papel3 font-semibold' : 'border-linea text-tinta2'
                  }`}
                >
                  <Icono className="w-4.5 h-4.5" />
                  {etiqueta}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between min-h-11 cursor-pointer text-sm font-semibold">
            Letra más grande
            <input
              type="checkbox"
              checked={lecturaGrande}
              onChange={(e) => setLecturaGrande(e.target.checked)}
              className="w-5 h-5 accent-acento"
            />
          </label>
        </div>
      )}
    </div>
  );
}

function BarraPartida({ juego, nivel, racha, alVerNiveles }) {
  const [indicePista, setIndicePista] = useState(-1);
  const pista = indicePista >= 0 ? obtenerPista(juego.id, nivel, indicePista) : null;
  const tienePistas = Boolean(obtenerPista(juego.id, nivel, 0));

  return (
    <div className="max-w-2xl mx-auto px-4 pt-3">
      <div className="flex items-center justify-between gap-2 text-sm text-tinta2">
        <button
          type="button"
          onClick={alVerNiveles}
          className="inline-flex items-center gap-1.5 min-h-11 font-semibold hover:text-tinta cursor-pointer"
        >
          <CalendarDays className="w-4 h-4" /> Calendario
        </button>
        {racha > 1 && <span>{racha} seguidos sin fallar</span>}
        {tienePistas && (
          <button
            type="button"
            onClick={() => setIndicePista((i) => i + 1)}
            className="inline-flex items-center gap-1.5 min-h-11 font-semibold hover:text-tinta cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" /> {pista ? 'Otro consejo' : 'Un consejo'}
          </button>
        )}
      </div>
      {pista && (
        <p key={indicePista} className="aparecer mt-1 rounded-xl border border-linea bg-papel px-4 py-3 text-base text-tinta" role="status">
          {pista}
        </p>
      )}
    </div>
  );
}

const cargando = <p className="py-20 text-center text-tinta2">Un momento…</p>;

export default function App() {
  const [ambienteId, setAmbienteId] = useState(() => {
    const guardado = leer(CLAVE_AMBIENTE);
    return AMBIENTES.some((a) => a.id === guardado) ? guardado : 'cafecito';
  });
  const [lecturaGrande, setLecturaGrande] = useState(() => leer(CLAVE_LECTURA) === '1');
  const [rachasPorJuego, setRachasPorJuego] = useState(leerRachas);
  const [vista, navegar] = useNavegacion();
  const [nivelesHoy, setNivelesHoy] = useState(0);
  const [aviso, setAviso] = useState(null);
  const [ultimoAviso, setUltimoAviso] = useState(null);
  if (aviso && aviso !== ultimoAviso) setUltimoAviso(aviso);
  const avisoVisible = usePresencia(Boolean(aviso));
  const [blocAbierto, setBlocAbierto] = useState(false);
  const [estadoProgreso, setEstadoProgreso] = useState(cargarEstadoProgreso);
  const [estadoHabitacion, setEstadoHabitacion] = useState(() =>
    cargarEstadoHabitacion(cargarEstadoProgreso().usuarioActivo)
  );
  const [logrosNuevos, setLogrosNuevos] = useState([]);
  const granosVisibles = useNumeroSuave(estadoHabitacion.granos);
  const partidaPremiada = useRef(false);

  useEffect(() => {
    guardar(CLAVE_AMBIENTE, ambienteId);
    document.documentElement.dataset.ambiente = ambienteId;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', AMBIENTES.find((a) => a.id === ambienteId).barra);
  }, [ambienteId]);

  useEffect(() => {
    guardar(CLAVE_LECTURA, lecturaGrande ? '1' : '0');
    document.documentElement.style.fontSize = lecturaGrande ? '112.5%' : '';
  }, [lecturaGrande]);

  useEffect(() => {
    guardar(CLAVE_RACHAS_JUEGO, JSON.stringify(rachasPorJuego));
  }, [rachasPorJuego]);

  // Progreso y sala van juntos: al cambiar de cuenta cambian los dos.
  const actualizarEstado = useCallback((estado) => {
    setEstadoProgreso(estado);
    setEstadoHabitacion(cargarEstadoHabitacion(estado.usuarioActivo));
  }, []);

  // Paga los logros que se acaben de conseguir, y los que ya estuvieran conseguidos sin pagar
  const revisarLogros = useCallback(() => {
    const pago = cobrarLogros();
    if (!pago) return false;
    actualizarEstado(pago.estado);
    setLogrosNuevos((previos) => [...previos, ...pago.logros]);
    return true;
  }, [actualizarEstado]);

  const cerrarLogros = useCallback(() => setLogrosNuevos([]), []);

  const cambiarCuenta = useCallback(
    (estado) => {
      setLogrosNuevos([]);
      actualizarEstado(estado);
      revisarLogros();
    },
    [actualizarEstado, revisarLogros]
  );

  // Al abrir la web y al volver a ella se recoge lo jugado en otros dispositivos
  useEffect(() => {
    const refrescar = () => {
      if (document.visibilityState === 'visible') {
        refrescarPerfilActivoDesdeNube().then((estado) => {
          actualizarEstado(estado);
          revisarLogros();
        });
      }
    };
    refrescar();
    document.addEventListener('visibilitychange', refrescar);
    return () => document.removeEventListener('visibilitychange', refrescar);
  }, [actualizarEstado, revisarLogros]);

  // Con la portada ya lista se descarga el resto, para que abran al momento y sin conexión
  useEffect(() => {
    const espera = setTimeout(() => {
      [cargarSala, cargarRanking, ...Object.values(CARGADORES)].forEach((cargar) => cargar().catch(() => {}));
    }, 2500);
    return () => clearTimeout(espera);
  }, []);

  useEffect(() => {
    if (!aviso || aviso.fijo) return undefined;
    const espera = setTimeout(() => setAviso(null), DURACION_AVISO_MS);
    return () => clearTimeout(espera);
  }, [aviso]);

  const resumen = useMemo(() => calcularResumenUsuario(estadoProgreso, JUEGOS), [estadoProgreso]);
  const detalle = useMemo(() => Object.fromEntries(resumen.detalle.map((d) => [d.id, d])), [resumen]);
  // Se recalcula al cambiar de pantalla por si ya es otro día
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const retos = useMemo(() => obtenerRetosRecientes(JUEGOS), [vista, estadoProgreso]);

  const irAInicio = useCallback(() => navegar(INICIO), [navegar]);

  const cambiarRacha = useCallback((idJuego, superado) => {
    setRachasPorJuego((prev) => {
      const { racha = 0, mejor = 0 } = prev[idJuego] || {};
      const nueva = superado ? racha + 1 : 0;
      return { ...prev, [idJuego]: { racha: nueva, mejor: Math.max(mejor, nueva) } };
    });
  }, []);

  const jugar = useCallback(
    (idJuego, nivel = null) => {
      const elegido = nivel || detalle[idJuego].nivelSiguientePendiente;
      if (!elegido && idJuego !== DUELO) {
        // Está al día: se enseña el calendario para repetir el que apetezca
        navegar({ pantalla: 'niveles', idJuego });
        return;
      }
      if (idJuego !== DUELO) {
        registrarPartidaJugada(idJuego, JUEGOS);
        setEstadoProgreso(seleccionarNivelJuego(idJuego, elegido, JUEGOS));
      }
      partidaPremiada.current = false;
      setAviso(null);
      navegar({ pantalla: 'juego', idJuego, nivel: elegido, lanzamiento: Date.now() });
    },
    [detalle, navegar]
  );

  const jugarReto = useCallback(
    (reto) => {
      setEstadoProgreso(registrarPartidaJugada(reto.juego.id, JUEGOS));
      partidaPremiada.current = false;
      setAviso(null);
      navegar({
        pantalla: 'juego',
        idJuego: reto.juego.id,
        nivel: reto.nivelDiario,
        reto: { fecha: reto.fecha, semilla: reto.semillaDiaria },
        lanzamiento: Date.now()
      });
    },
    [navegar]
  );

  const verNiveles = useCallback((idJuego) => navegar({ pantalla: 'niveles', idJuego }), [navegar]);

  const alCompletar = useCallback(() => {
    if (partidaPremiada.current) return;
    partidaPremiada.current = true;

    const { idJuego, nivel, reto, lanzamiento } = vista;
    const yaCobrado = Boolean(reto) && resumen.retosCompletados.includes(reto.fecha);
    // El extra del nivel de hoy se cobra una vez. Cuenta el día en que se empezó, por si dan las doce jugando
    const hechos = estadoProgreso.usuarios[resumen.usuario]?.juegos?.[idJuego]?.nivelesCompletados || [];
    const delDia = !reto && idJuego !== DUELO && nivel === nivelDeFecha(new Date(lanzamiento)) && !hechos.includes(nivel);
    const granosNivel = delDia ? GRANOS_NIVEL_DEL_DIA : GRANOS_POR_NIVEL;
    const granos = yaCobrado ? 0 : reto ? GRANOS_RETO_DIARIO : granosNivel;

    // Primero la sala: guardar el progreso sube las dos cosas juntas a la nube
    setEstadoHabitacion(sumarGranosHabitacion(resumen.usuario, granos));
    setEstadoProgreso(
      reto
        ? registrarRetoDiarioCompletado(idJuego, JUEGOS, reto.fecha)
        : registrarNivelCompletado(idJuego, idJuego === DUELO ? null : nivel, JUEGOS, delDia)
    );
    cambiarRacha(idJuego, true);
    revisarLogros();

    const total = nivelesHoy + 1;
    setNivelesHoy(total);
    if (total % CADA_NIVELES_DESCANSO === 0) {
      setAviso({ texto: `Van ${total} niveles. Buen momento para estirar un poco y descansar la vista`, fijo: true });
    } else if (granos > 0) {
      setAviso({ texto: `+${granos} granitos de café`, grano: true });
    }
  }, [vista, resumen, estadoProgreso, nivelesHoy, cambiarRacha, revisarLogros]);

  const alSiguiente = useCallback(() => {
    if (vista.reto) irAInicio();
    else {
      const hechos = estadoProgreso.usuarios[resumen.usuario]?.juegos?.[vista.idJuego]?.nivelesCompletados;
      const nivel = nivelSiguienteA(vista.nivel, hechos);
      if (nivel) jugar(vista.idJuego, nivel);
      else verNiveles(vista.idJuego);
    }
  }, [vista, estadoProgreso, resumen.usuario, irAInicio, jugar, verNiveles]);

  const cambiarSala = useCallback((nuevoEstado) => {
    setEstadoHabitacion(nuevoEstado);
    if (!revisarLogros()) sincronizarHabitacionEnNube();
  }, [revisarLogros]);

  useEffect(() => {
    const alPulsar = (e) => {
      if (e.key !== 'Escape' || vista.pantalla === 'inicio') return;
      if (document.querySelector('[role="dialog"]') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      irAInicio();
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [vista, irAInicio]);

  const juego = JUEGOS.find((j) => j.id === vista.idJuego);
  const seccionActiva = ['juego', 'niveles'].includes(vista.pantalla) ? 'inicio' : vista.pantalla;

  const pintarPantalla = () => {
    switch (vista.pantalla) {
      case 'sala':
      case 'tienda':
        return (
          <ZonaPersonal
            usuario={resumen.usuario}
            estadoHabitacion={estadoHabitacion}
            setEstadoHabitacion={cambiarSala}
            ambienteId={ambienteId}
            pestana={vista.pantalla === 'tienda' ? 'tienda' : 'habitacion'}
            alAvisar={(texto) => setAviso({ texto })}
            setPestana={(p) => navegar({ pantalla: p === 'tienda' ? 'tienda' : 'sala' })}
          />
        );
      case 'ranking':
        return <RankingOnline usuarioActual={resumen.usuario} listaJuegos={JUEGOS} />;
      case 'admin':
        return <PanelAdmin listaJuegos={JUEGOS} alVolver={() => navegar({ pantalla: 'perfil' })} />;
      case 'perfil':
        return (
          <Estadisticas
            estadoProgreso={estadoProgreso}
            estadoHabitacion={estadoHabitacion}
            alCambiarEstado={cambiarCuenta}
            listaJuegos={JUEGOS}
            alAbrirJuego={(id) => jugar(id)}
            alAbrirAdmin={
              resumen.sesionIniciada && resumen.usuario === USUARIO_ADMIN ? () => navegar({ pantalla: 'admin' }) : null
            }
          />
        );
      case 'niveles':
        return (
          <SelectorNiveles
            juego={juego}
            completados={estadoProgreso.usuarios[resumen.usuario]?.juegos?.[juego.id]?.nivelesCompletados || []}
            siguiente={detalle[juego.id].nivelSiguientePendiente}
            racha={rachasPorJuego[juego.id] || { racha: 0, mejor: 0 }}
            alVolver={irAInicio}
            alElegir={(nivel) => jugar(juego.id, nivel)}
          />
        );
      case 'juego': {
        const Juego = COMPONENTES[juego.id];
        return (
          <>
            {!vista.reto && juego.id !== DUELO && (
              <BarraPartida
                key={vista.lanzamiento}
                juego={juego}
                nivel={vista.nivel}
                racha={rachasPorJuego[juego.id]?.racha || 0}
                alVerNiveles={() => verNiveles(juego.id)}
              />
            )}
            <div className="zona-juego">
              <Juego
                key={vista.lanzamiento}
                alVolver={irAInicio}
                nivelActual={vista.nivel}
                semillaNivel={vista.reto ? vista.reto.semilla : obtenerSemillaNivel(juego.id, vista.nivel)}
                esRetoDiario={Boolean(vista.reto)}
                onCompletarNivel={alCompletar}
                onPerder={() => {
                  cambiarRacha(juego.id, false);
                  if (!vista.reto) setEstadoProgreso(registrarFallo());
                }}
                onSiguienteNivel={alSiguiente}
                onRegistrarPartida={() => {
                  // El duelo puede jugar varias rondas sin salir
                  partidaPremiada.current = false;
                  setEstadoProgreso(registrarPartidaJugada(juego.id, JUEGOS));
                }}
              />
            </div>
          </>
        );
      }
      default:
        return (
          <Portada
            resumen={resumen}
            detalle={detalle}
            retos={retos}
            alJugar={jugar}
            alJugarReto={jugarReto}
            alVerNiveles={verNiveles}
            alEntrar={() => navegar({ pantalla: 'perfil' })}
          />
        );
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-fondo text-tinta pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:pb-0">
      <header className="sticky top-0 z-20 border-b border-linea bg-papel2 pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 h-15 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={irAInicio}
            className="min-h-11 text-lg font-bold text-tinta cursor-pointer whitespace-nowrap"
          >
            El hiper foco de Nes
          </button>

          <nav className="relative hidden sm:flex items-center gap-0.5" aria-label="Secciones">
            <MarcaActiva activa={seccionActiva} className="inset-y-0 rounded-xl bg-papel3" />
            {SECCIONES.map(({ pantalla, etiqueta }) => {
              const activa = seccionActiva === pantalla;
              return (
                <button
                  key={pantalla}
                  type="button"
                  onClick={() => navegar({ pantalla })}
                  aria-current={activa ? 'page' : undefined}
                  className={`relative min-h-11 px-3 rounded-xl text-sm cursor-pointer transition-colors ${
                    activa ? 'text-tinta font-bold' : 'text-tinta2 font-semibold hover:text-tinta'
                  }`}
                >
                  {pantalla === 'perfil' && !resumen.sesionIniciada ? 'Entrar' : etiqueta}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center">
            <span
              className="inline-flex items-center gap-1.5 text-sm font-bold text-tinta mr-1"
              title="Granitos de café para la tienda"
            >
              <GranoCafeIcon className="w-4 h-4 text-realce" />
              {granosVisibles}
              <span className="sr-only">granitos de café</span>
            </span>
            <button
              type="button"
              onClick={() => setBlocAbierto(true)}
              aria-label="Abrir notas"
              className="w-11 h-11 grid place-items-center rounded-xl text-tinta2 hover:bg-papel3 cursor-pointer transition-colors"
            >
              <NotebookPen className="w-5 h-5" />
            </button>
            <Ajustes
              ambienteId={ambienteId}
              setAmbienteId={setAmbienteId}
              lecturaGrande={lecturaGrande}
              setLecturaGrande={setLecturaGrande}
            />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Fuera del límite con clave, para que la pantalla anterior siga puesta mientras llega la nueva */}
        <Suspense fallback={cargando}>
          <LimiteErrores
            key={`${vista.pantalla}-${vista.lanzamiento || ''}`}
            {...(vista.pantalla === 'sala' && {
              titulo: 'La casa no se ha podido dibujar',
              texto: 'Este navegador no ha podido abrir la vista en 3D. Tus objetos y granitos siguen guardados.'
            })}
          >
            <div className="pantalla">{pintarPantalla()}</div>
          </LimiteErrores>
        </Suspense>
      </main>

      <nav
        className="sm:hidden fixed inset-x-0 bottom-0 z-20 border-t border-linea bg-papel2 pb-[env(safe-area-inset-bottom)] grid grid-cols-5"
        aria-label="Secciones"
      >
        <MarcaActiva activa={seccionActiva} className="top-0 h-0.5 bg-realce" />
        {SECCIONES.map(({ pantalla, etiqueta, icono: Icono }) => {
          const activa = seccionActiva === pantalla;
          return (
            <button
              key={pantalla}
              type="button"
              onClick={() => navegar({ pantalla })}
              aria-current={activa ? 'page' : undefined}
              className={`h-16 flex flex-col items-center justify-center gap-1 text-xs cursor-pointer transition-colors ${
                activa ? 'text-realce font-bold' : 'text-tinta2 font-semibold'
              }`}
            >
              <Icono className="w-5 h-5" />
              {pantalla === 'perfil' && !resumen.sesionIniciada ? 'Entrar' : etiqueta}
            </button>
          );
        })}
      </nav>

      <div aria-live="polite" className="fixed inset-x-0 top-20 z-30 flex flex-col items-center gap-2 px-4 pointer-events-none">
        <AvisosLogros
          logros={logrosNuevos}
          alCerrar={cerrarLogros}
          alVer={() => {
            cerrarLogros();
            navegar({ pantalla: 'perfil' });
          }}
        />
        {avisoVisible && ultimoAviso && (
          <div
            className={`${aviso ? 'despliega' : 'recoge'} pointer-events-auto flex items-center gap-2 rounded-2xl border border-linea bg-papel pl-4 pr-1 min-h-12 shadow-lg text-sm font-semibold text-tinta`}
          >
            {ultimoAviso.grano && <GranoCafeIcon className="w-4 h-4 text-realce" />}
            <span>{ultimoAviso.texto}</span>
            <button
              type="button"
              onClick={() => setAviso(null)}
              aria-label="Cerrar aviso"
              className="w-11 h-11 grid place-items-center text-tinta2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <BlocNotas abierto={blocAbierto} alCerrar={() => setBlocAbierto(false)} />
    </div>
  );
}
