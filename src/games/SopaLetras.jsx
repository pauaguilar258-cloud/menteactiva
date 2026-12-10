import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Eye, EyeOff, Trophy, CheckCircle2 } from 'lucide-react';

const TEMAS_SOPA = [
  {
    id: 'neurociencia',
    titulo: 'Neurociencia y Cognición',
    items: [
      { palabra: 'SINAPSIS', pista: 'Conexión funcional entre dos neuronas para transmitir impulsos.' },
      { palabra: 'AXON', pista: 'Prolongación neuronal que conduce el impulso nervioso desde el soma.' },
      { palabra: 'DOPAMINA', pista: 'Neurotransmisor clave en la motivación, el placer y el aprendizaje.' },
      { palabra: 'CORTEZA', pista: 'Capa externa de sustancia gris que recubre los hemisferios cerebrales.' },
      { palabra: 'MEMORIA', pista: 'Capacidad cognitiva de codificar, almacenar y recuperar información.' },
      { palabra: 'ATENCION', pista: 'Proceso selectivo que concentra los recursos mentales en un estímulo.' },
      { palabra: 'MIELINA', pista: 'Vaina lipídica que acelera la conducción del impulso nervioso.' },
      { palabra: 'EMPATIA', pista: 'Capacidad de comprender y compartir los estados emocionales ajenos.' }
    ]
  },
  {
    id: 'retorica',
    titulo: 'Retórica y Argumentación',
    items: [
      { palabra: 'FALACIA', pista: 'Razonamiento aparentemente válido pero lógicamente incorrecto.' },
      { palabra: 'AXIOMA', pista: 'Proposición tan clara y evidente que se admite sin demostración.' },
      { palabra: 'PREMISA', pista: 'Cada una de las proposiciones de un silogismo de las que se infiere la conclusión.' },
      { palabra: 'PARADOJA', pista: 'Idea extraña u opuesta a la opinión común que encierra una contradicción aparente.' },
      { palabra: 'SILOGISMO', pista: 'Razonamiento deductivo que consta de dos premisas y una conclusión.' },
      { palabra: 'DIALECTICA', pista: 'Arte de dialogar, argumentar y discutir mediante tesis y antítesis.' },
      { palabra: 'SOFISMA', pista: 'Argumento falso formulado con la intención deliberada de inducir a error.' },
      { palabra: 'RETROICA', pista: 'Disciplina que estudia los procedimientos del discurso persuasivo.' }
    ].map(item => item.palabra === 'RETROICA' ? { ...item, palabra: 'RETORICA' } : item)
  },
  {
    id: 'astronomia',
    titulo: 'Astrofísica y Cosmos',
    items: [
      { palabra: 'NEBULOSA', pista: 'Nube interestelar de polvo, hidrógeno, helio y gases ionizados.' },
      { palabra: 'ECLIPSE', pista: 'Ocultación transitoria de un astro por interposición de otro cuerpo celeste.' },
      { palabra: 'PARSEC', pista: 'Unidad de longitud astronómica equivalente a unos 3,26 años luz.' },
      { palabra: 'QUASAR', pista: 'Núcleo galáctico activo extremadamente luminoso alimentado por un agujero negro.' },
      { palabra: 'SOLSTICIO', pista: 'Momento del año en que el Sol alcanza su máxima declinación norte o sur.' },
      { palabra: 'CENIT', pista: 'Punto de la esfera celeste situado exactamente en la vertical del observador.' },
      { palabra: 'ORBITA', pista: 'Trayectoria curva que describe un cuerpo alrededor de otro bajo la gravedad.' },
      { palabra: 'FOTON', pista: 'Partícula elemental portadora de todas las formas de radiación electromagnética.' }
    ]
  }
];

const DIRECCIONES = [
  [0, 1],   // derecha
  [0, -1],  // izquierda
  [1, 0],   // abajo
  [-1, 0],  // arriba
  [1, 1],   // diagonal abajo-derecha
  [-1, -1], // diagonal arriba-izquierda
  [1, -1],  // diagonal abajo-izquierda
  [-1, 1]   // diagonal arriba-derecha
];

const TAMANO = 12;
const ABECEDARIO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

function generarCuadricula(items) {
  const grid = Array.from({ length: TAMANO }, () => Array(TAMANO).fill(''));
  const colocadas = [];

  const ordenadas = [...items].sort((a, b) => b.palabra.length - a.palabra.length);

  for (const item of ordenadas) {
    const palabra = item.palabra;
    let exito = false;

    for (let intento = 0; intento < 150 && !exito; intento++) {
      const [df, dc] = DIRECCIONES[Math.floor(Math.random() * DIRECCIONES.length)];
      const fInicio = Math.floor(Math.random() * TAMANO);
      const cInicio = Math.floor(Math.random() * TAMANO);

      const fFin = fInicio + df * (palabra.length - 1);
      const cFin = cInicio + dc * (palabra.length - 1);

      if (fFin < 0 || fFin >= TAMANO || cFin < 0 || cFin >= TAMANO) continue;

      let cabe = true;
      const celdas = [];
      for (let i = 0; i < palabra.length; i++) {
        const f = fInicio + df * i;
        const c = cInicio + dc * i;
        if (grid[f][c] !== '' && grid[f][c] !== palabra[i]) {
          cabe = false;
          break;
        }
        celdas.push(`${f}-${c}`);
      }

      if (cabe) {
        for (let i = 0; i < palabra.length; i++) {
          const f = fInicio + df * i;
          const c = cInicio + dc * i;
          grid[f][c] = palabra[i];
        }
        colocadas.push({ ...item, celdas });
        exito = true;
      }
    }
  }

  for (let f = 0; f < TAMANO; f++) {
    for (let c = 0; c < TAMANO; c++) {
      if (grid[f][c] === '') {
        grid[f][c] = ABECEDARIO[Math.floor(Math.random() * ABECEDARIO.length)];
      }
    }
  }

  return { grid, colocadas };
}

function obtenerLineaEntreCeldas(inicio, fin) {
  const [f1, c1] = inicio;
  const [f2, c2] = fin;
  const df = f2 - f1;
  const dc = c2 - c1;

  const pasos = Math.max(Math.abs(df), Math.abs(dc));
  if (pasos === 0) return [`${f1}-${c1}`];

  // Verificar que sea horizontal, vertical o diagonal pura a 45°
  if (df !== 0 && dc !== 0 && Math.abs(df) !== Math.abs(dc)) return [];

  const pasoF = df === 0 ? 0 : df / Math.abs(df);
  const pasoC = dc === 0 ? 0 : dc / Math.abs(dc);

  const linea = [];
  for (let i = 0; i <= pasos; i++) {
    linea.push(`${f1 + pasoF * i}-${c1 + pasoC * i}`);
  }
  return linea;
}

export default function SopaLetras({ alVolver, onCompletarNivel }) {
  const [indiceTema, setIndiceTema] = useState(0);
  const temaActual = TEMAS_SOPA[indiceTema];

  const [tablero, setTablero] = useState(() => generarCuadricula(temaActual.items));
  const [inicioSeleccion, setInicioSeleccion] = useState(null);
  const [celdasActuales, setCeldasActuales] = useState([]);
  const [encontradas, setEncontradas] = useState([]);
  const [modoDefiniciones, setModoDefiniciones] = useState(false);
  const [temaRegistrado, setTemaRegistrado] = useState(false);

  const reiniciar = useCallback((idx = indiceTema) => {
    setTablero(generarCuadricula(TEMAS_SOPA[idx].items));
    setInicioSeleccion(null);
    setCeldasActuales([]);
    setEncontradas([]);
    setTemaRegistrado(false);
  }, [indiceTema]);

  useEffect(() => {
    reiniciar(indiceTema);
  }, [indiceTema, reiniciar]);

  const verificarSeleccion = (celdas) => {
    if (celdas.length < 2) return;
    const claveDirecta = celdas.join(',');
    const claveInversa = [...celdas].reverse().join(',');

    const acierto = tablero.colocadas.find(item => {
      if (encontradas.includes(item.palabra)) return false;
      const objetivo = item.celdas.join(',');
      return objetivo === claveDirecta || objetivo === claveInversa;
    });

    if (acierto) {
      setEncontradas(prev => [...prev, acierto.palabra]);
    }
  };

  // Soporta tanto arrastrar con ratón/dedo como tocar inicio y luego fin (ideal en móvil)
  const manejarClickCelda = (f, c) => {
    if (!inicioSeleccion) {
      setInicioSeleccion([f, c]);
      setCeldasActuales([`${f}-${c}`]);
    } else {
      const linea = obtenerLineaEntreCeldas(inicioSeleccion, [f, c]);
      if (linea.length > 1) {
        verificarSeleccion(linea);
      }
      setInicioSeleccion(null);
      setCeldasActuales([]);
    }
  };

  const manejarHoverCelda = (f, c) => {
    if (!inicioSeleccion) return;
    const linea = obtenerLineaEntreCeldas(inicioSeleccion, [f, c]);
    if (linea.length > 0) {
      setCeldasActuales(linea);
    }
  };

  const celdasEncontradasSet = new Set(
    tablero.colocadas
      .filter(item => encontradas.includes(item.palabra))
      .flatMap(item => item.celdas)
  );

  const completado = encontradas.length === tablero.colocadas.length && tablero.colocadas.length > 0;

  useEffect(() => {
    if (completado && !temaRegistrado) {
      setTemaRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(indiceTema + 1);
      }
    }
  }, [completado, temaRegistrado, onCompletarNivel, indiceTema]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Sopa de Letras</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
            {temaActual.titulo}
          </span>
        </div>
        <button
          onClick={() => reiniciar(indiceTema)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Mezclar
        </button>
      </div>

      {/* Selector de tema y modo dificultad */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          {TEMAS_SOPA.map((tema, idx) => (
            <button
              key={tema.id}
              onClick={() => setIndiceTema(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                indiceTema === idx
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tema {idx + 1}
            </button>
          ))}
        </div>

        <button
          onClick={() => setModoDefiniciones(!modoDefiniciones)}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            modoDefiniciones
              ? 'bg-teal-600 text-white border-teal-600'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          {modoDefiniciones ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {modoDefiniciones ? 'Modo Reto: Solo definiciones' : 'Activar Modo Solo Definiciones'}
        </button>
      </div>

      {completado && (
        <div className="w-full p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Todas las palabras encontradas!
          </div>
          <button
            onClick={() => setIndiceTema((indiceTema + 1) % TEMAS_SOPA.length)}
            className="mt-2 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            Siguiente temática
          </button>
        </div>
      )}

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cuadrícula 12x12 */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <p className="text-xs text-slate-500 mb-2 text-center">
            Toca la <strong>primera letra</strong> y luego la <strong>última letra</strong> de cada palabra (8 direcciones).
          </p>
          <div className="w-full max-w-md aspect-square bg-white border-2 border-slate-300 rounded-2xl p-2 shadow-sm select-none">
            <div className="w-full h-full grid grid-cols-12 grid-rows-12 gap-0.5">
              {tablero.grid.map((fila, f) =>
                fila.map((letra, c) => {
                  const id = `${f}-${c}`;
                  const esEncontrada = celdasEncontradasSet.has(id);
                  const esSeleccionada = celdasActuales.includes(id);

                  let estilo = 'bg-slate-50 hover:bg-teal-50 text-slate-800';
                  if (esSeleccionada) estilo = 'bg-teal-500 text-white scale-105 shadow-xs';
                  else if (esEncontrada) estilo = 'bg-emerald-100 text-emerald-900 font-black';

                  return (
                    <button
                      key={id}
                      onClick={() => manejarClickCelda(f, c)}
                      onMouseEnter={() => manejarHoverCelda(f, c)}
                      className={`rounded-md flex items-center justify-center text-xs sm:text-sm font-bold transition-all cursor-pointer ${estilo}`}
                    >
                      {letra}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Lista de palabras / pistas */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Conceptos ({encontradas.length}/{tablero.colocadas.length})
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {tablero.colocadas.map((item) => {
              const yaEsta = encontradas.includes(item.palabra);
              return (
                <div
                  key={item.palabra}
                  className={`p-2.5 rounded-xl border text-xs transition-all ${
                    yaEsta
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200/80 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold text-sm mb-0.5">
                    <span className={yaEsta ? 'line-through opacity-75' : ''}>
                      {modoDefiniciones && !yaEsta
                        ? `${item.palabra[0]}${' _'.repeat(item.palabra.length - 1)} (${item.palabra.length} letras)`
                        : item.palabra}
                    </span>
                    {yaEsta && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>
                  <p className="text-slate-600 leading-snug">{item.pista}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
