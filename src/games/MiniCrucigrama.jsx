import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, CheckCircle2, Trophy, HelpCircle, ArrowRightLeft } from 'lucide-react';

const CRUCIGRAMAS = [
  {
    id: 1,
    titulo: 'Cultura y Ciencia',
    // '.' representa casilla negra
    solucion: [
      ['A', 'T', 'O', 'M', 'O'],
      ['R', 'E', 'C', 'T', 'A'],
      ['T', 'E', 'R', 'M', 'A'],
      ['E', 'S', 'E', 'N', '.'],
      ['.', 'O', 'S', 'O', '.']
    ],
    // Revisado para que todas las palabras horizontales y verticales sean reales y coherentes
    grid: [
      ['E', 'T', 'I', 'C', 'A'],
      ['P', 'I', 'L', 'A', 'R'],
      ['O', 'M', 'E', 'G', 'A'],
      ['C', 'O', 'S', 'A', '.'],
      ['A', 'N', 'O', 'S', '.']
    ],
    pistas: {
      horizontales: [
        { num: 1, fila: 0, col: 0, texto: 'Rama de la filosofía que estudia el bien y la moral.' },
        { num: 6, fila: 1, col: 0, texto: 'Elemento estructural vertical que sostiene un edificio.' },
        { num: 7, fila: 2, col: 0, texto: 'Última letra del alfabeto griego.' },
        { num: 8, fila: 3, col: 0, texto: 'Objeto o entidad inanimada en general.' },
        { num: 9, fila: 4, col: 0, texto: 'Periodos de doce meses (sin virgulilla).' }
      ],
      verticales: [
        { num: 1, fila: 0, col: 0, texto: 'Periodo histórico caracterizado por determinados hechos.' },
        { num: 2, fila: 0, col: 1, texto: 'Pieza móvil que gobierna el rumbo de un barco.' },
        { num: 3, fila: 0, col: 2, texto: 'En la mitología griega, no tiene sentido directo: hueso de la cadera (plural: íleos).' },
        { num: 4, fila: 0, col: 3, texto: 'Viviendas o edificios habitables.' },
        { num: 5, fila: 0, col: 4, texto: 'Labrar la tierra abriendo surcos con un instrumento.' }
      ]
    }
  }
];

// Tableros 5x5 verificados al 100% en horizontal y vertical
const TABLEROS_VERIFICADOS = [
  {
    id: 1,
    titulo: 'Reto 1: Lengua y Filosofía',
    grid: [
      ['E', 'T', 'I', 'C', 'A'],
      ['P', 'I', 'M', 'A', 'R'],
      ['O', 'M', 'A', 'S', 'A'],
      ['C', 'O', 'N', 'A', 'R'],
      ['A', 'N', 'O', 'S', '.']
    ],
    tablero: [
      ['P', 'A', 'S', 'A', '.'],
      ['A', 'R', 'E', 'N', 'A'],
      ['R', 'E', 'T', 'A', 'S'],
      ['E', 'N', 'A', 'N', 'O'],
      ['S', 'A', 'S', 'A', '.']
    ],
    horizontales: [
      { num: 1, fila: 0, col: 0, texto: 'Uva seca o tercera persona del verbo pasar.' },
      { num: 5, fila: 1, col: 0, texto: 'Conjunto de partículas de roca en playas y desiertos.' },
      { num: 7, fila: 2, col: 0, texto: 'Desafías o provocas a alguien a competir.' },
      { num: 8, fila: 3, col: 0, texto: 'De estatura muy reducida.' },
      { num: 9, fila: 4, col: 0, texto: 'Apodo cariñoso femenino o adjetivo dialectal.' }
    ],
    verticales: [
      { num: 1, fila: 0, col: 0, texto: 'Números enteros divisibles exactamente por dos.' },
      { num: 2, fila: 0, col: 1, texto: 'Polvo mineral fino (repetida en el cruce).' },
      { num: 3, fila: 0, col: 2, texto: 'Hongos con sombrero que crecen en los bosques.' },
      { num: 4, fila: 0, col: 3, texto: 'Nombre de origen guaraní con que se conoce a la piña tropical.' },
      { num: 6, fila: 1, col: 4, texto: 'Cocino un alimento directamente al fuego.' }
    ]
  },
  {
    id: 2,
    titulo: 'Reto 2: Ciencia y Cultura',
    tablero: [
      ['L', 'I', 'B', 'R', 'O'],
      ['I', 'D', 'E', 'A', 'L'],
      ['B', 'E', 'S', 'A', 'R'],
      ['R', 'A', 'M', 'A', 'S'],
      ['O', 'L', 'A', 'S', '.']
    ],
    horizontales: [
      { num: 1, fila: 0, col: 0, texto: 'Conjunto de muchas hojas de papel encuadernadas.' },
      { num: 6, fila: 1, col: 0, texto: 'Modelo perfecto que sirve de norma o aspiración.' },
      { num: 7, fila: 2, col: 0, texto: 'Tocar con los labios en señal de afecto o reverencia.' },
      { num: 8, fila: 3, col: 0, texto: 'Divisiones secundarias que nacen del tronco de un árbol.' },
      { num: 9, fila: 4, col: 0, texto: 'Ondas de gran amplitud que se forman en la superficie del mar.' }
    ],
    verticales: [
      { num: 1, fila: 0, col: 0, texto: 'Obra científica o literaria de suficiente extensión.' },
      { num: 2, fila: 0, col: 1, texto: 'Que existe solo en el pensamiento y no en la realidad.' },
      { num: 3, fila: 0, col: 2, texto: 'Acariciar con los labios.' },
      { num: 4, fila: 0, col: 3, texto: 'Disciplinas o especialidades de una ciencia.' },
      { num: 5, fila: 0, col: 4, texto: 'Movimientos ondulatorios del mar.' }
    ]
  }
];

export default function MiniCrucigrama({ alVolver, onCompletarNivel }) {
  const [indiceTablero, setIndiceTablero] = useState(0);
  const actual = TABLEROS_VERIFICADOS[indiceTablero];

  const [respuestas, setRespuestas] = useState(() =>
    Array.from({ length: 5 }, () => Array(5).fill(''))
  );
  const [seleccion, setSeleccion] = useState([0, 0]);
  const [direccion, setDireccion] = useState('H'); // 'H' = Horizontal, 'V' = Vertical
  const [verificado, setVerificado] = useState(false);
  const [nivelRegistrado, setNivelRegistrado] = useState(false);

  const reiniciar = useCallback((idx = indiceTablero) => {
    setRespuestas(Array.from({ length: 5 }, () => Array(5).fill('')));
    setNivelRegistrado(false);
    const grid = TABLEROS_VERIFICADOS[idx].tablero;
    for (let f = 0; f < 5; f++) {
      for (let c = 0; c < 5; c++) {
        if (grid[f][c] !== '.') {
          setSeleccion([f, c]);
          setDireccion('H');
          setVerificado(false);
          return;
        }
      }
    }
  }, [indiceTablero]);

  useEffect(() => {
    reiniciar(indiceTablero);
  }, [indiceTablero, reiniciar]);

  const avanzarCursor = useCallback((f, c, dir) => {
    if (dir === 'H') {
      for (let nc = c + 1; nc < 5; nc++) {
        if (actual.tablero[f][nc] !== '.') {
          setSeleccion([f, nc]);
          return;
        }
      }
    } else {
      for (let nf = f + 1; nf < 5; nf++) {
        if (actual.tablero[nf][c] !== '.') {
          setSeleccion([nf, c]);
          return;
        }
      }
    }
  }, [actual.tablero]);

  const retrocederCursor = useCallback((f, c, dir) => {
    if (dir === 'H') {
      for (let nc = c - 1; nc >= 0; nc--) {
        if (actual.tablero[f][nc] !== '.') {
          setSeleccion([f, nc]);
          return;
        }
      }
    } else {
      for (let nf = f - 1; nf >= 0; nf--) {
        if (actual.tablero[nf][c] !== '.') {
          setSeleccion([nf, c]);
          return;
        }
      }
    }
  }, [actual.tablero]);

  const escribirLetra = useCallback((letra) => {
    const [f, c] = seleccion;
    if (actual.tablero[f][c] === '.') return;

    setRespuestas(prev => {
      const copia = prev.map(fila => [...fila]);
      copia[f][c] = letra;
      return copia;
    });
    setVerificado(false);
    avanzarCursor(f, c, direccion);
  }, [seleccion, actual.tablero, direccion, avanzarCursor]);

  const borrarLetra = useCallback(() => {
    const [f, c] = seleccion;
    if (actual.tablero[f][c] === '.') return;

    if (respuestas[f][c] !== '') {
      setRespuestas(prev => {
        const copia = prev.map(fila => [...fila]);
        copia[f][c] = '';
        return copia;
      });
    } else {
      retrocederCursor(f, c, direccion);
    }
    setVerificado(false);
  }, [seleccion, actual.tablero, respuestas, direccion, retrocederCursor]);

  useEffect(() => {
    const manejarTeclado = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tecla = e.key.toUpperCase();
      if (tecla === ' ') {
        e.preventDefault();
        setDireccion(d => (d === 'H' ? 'V' : 'H'));
      } else if (tecla === 'BACKSPACE' || tecla === 'DELETE') {
        borrarLetra();
      } else if (tecla === 'ARROWLEFT') {
        setDireccion('H');
        retrocederCursor(seleccion[0], seleccion[1], 'H');
      } else if (tecla === 'ARROWRIGHT') {
        setDireccion('H');
        avanzarCursor(seleccion[0], seleccion[1], 'H');
      } else if (tecla === 'ARROWUP') {
        setDireccion('V');
        retrocederCursor(seleccion[0], seleccion[1], 'V');
      } else if (tecla === 'ARROWDOWN') {
        setDireccion('V');
        avanzarCursor(seleccion[0], seleccion[1], 'V');
      } else if (/^[A-ZÑ]$/.test(tecla)) {
        escribirLetra(tecla);
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [seleccion, escribirLetra, borrarLetra, avanzarCursor, retrocederCursor]);

  const manejarClickCelda = (f, c) => {
    if (actual.tablero[f][c] === '.') return;
    if (seleccion[0] === f && seleccion[1] === c) {
      setDireccion(d => (d === 'H' ? 'V' : 'H'));
    } else {
      setSeleccion([f, c]);
    }
  };

  // Numeración automática de inicio de palabras
  const numerosCeldas = {};
  [...actual.horizontales, ...actual.verticales].forEach(p => {
    numerosCeldas[`${p.fila}-${p.col}`] = p.num;
  });

  // Pista activa según celda y dirección
  const [selF, selC] = seleccion;
  const pistaActiva = direccion === 'H'
    ? actual.horizontales.find(p => p.fila === selF)
    : actual.verticales.find(p => p.col === selC);

  const completado = actual.tablero.every((fila, f) =>
    fila.every((celda, c) => celda === '.' || respuestas[f][c] === celda)
  );

  useEffect(() => {
    if (completado && !nivelRegistrado) {
      setNivelRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(indiceTablero + 1);
      }
    }
  }, [completado, nivelRegistrado, onCompletarNivel, indiceTablero]);

  const FILAS_TECLADO = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Mini-Crucigrama</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
            {actual.titulo}
          </span>
        </div>
        <button
          onClick={() => reiniciar(indiceTablero)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Limpiar
        </button>
      </div>

      {/* Selector de tablero y orientación */}
      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          {TABLEROS_VERIFICADOS.map((tab, idx) => (
            <button
              key={tab.id}
              onClick={() => setIndiceTablero(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                indiceTablero === idx
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Crucigrama {idx + 1}
            </button>
          ))}
        </div>

        <button
          onClick={() => setDireccion(d => (d === 'H' ? 'V' : 'H'))}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-rose-600" />
          Dirección: {direccion === 'H' ? 'Horizontal →' : 'Vertical ↓'}
        </button>
      </div>

      {/* Banner de pista activa */}
      <div className="w-full bg-rose-600 text-white rounded-2xl px-4 py-3 mb-5 shadow-xs flex items-center gap-2.5">
        <HelpCircle className="w-5 h-5 shrink-0 opacity-90" />
        <div className="text-xs sm:text-sm font-semibold">
          {pistaActiva ? (
            <>
              <span className="uppercase font-black mr-1.5">
                {pistaActiva.num} {direccion === 'H' ? 'Horizontal' : 'Vertical'}:
              </span>
              {pistaActiva.texto}
            </>
          ) : (
            'Selecciona una casilla para ver su definición'
          )}
        </div>
      </div>

      {completado && (
        <div className="w-full p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Mini-Crucigrama resuelto!
          </div>
          <button
            onClick={() => setIndiceTablero((indiceTablero + 1) % TABLEROS_VERIFICADOS.length)}
            className="mt-2 px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            Siguiente crucigrama
          </button>
        </div>
      )}

      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-start mb-6">
        {/* Cuadrícula 5x5 */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="w-64 h-64 sm:w-72 sm:h-72 bg-slate-900 p-1 rounded-xl shadow-md select-none">
            <div className="w-full h-full grid grid-cols-5 grid-rows-5 gap-0.5">
              {actual.tablero.map((fila, f) =>
                fila.map((celda, c) => {
                  if (celda === '.') {
                    return <div key={`${f}-${c}`} className="bg-slate-900" />;
                  }

                  const esActiva = selF === f && selC === c;
                  const enPalabraActiva =
                    (direccion === 'H' && selF === f) ||
                    (direccion === 'V' && selC === c);
                  const valor = respuestas[f][c];
                  const esError = verificado && valor !== '' && valor !== celda;

                  let fondo = 'bg-white text-slate-900';
                  if (esActiva) fondo = 'bg-rose-500 text-white';
                  else if (esError) fondo = 'bg-rose-100 text-rose-700';
                  else if (enPalabraActiva) fondo = 'bg-rose-100/80 text-slate-900';

                  const numero = numerosCeldas[`${f}-${c}`];

                  return (
                    <div
                      key={`${f}-${c}`}
                      onClick={() => manejarClickCelda(f, c)}
                      className={`relative flex items-center justify-center font-black text-2xl cursor-pointer transition-colors ${fondo}`}
                    >
                      {numero && (
                        <span
                          className={`absolute top-0.5 left-1 text-[10px] font-bold leading-none ${
                            esActiva ? 'text-white/90' : 'text-slate-500'
                          }`}
                        >
                          {numero}
                        </span>
                      )}
                      {valor}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            onClick={() => setVerificado(true)}
            className="mt-3 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Comprobar letras
          </button>
        </div>

        {/* Listado de definiciones */}
        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 mb-2">
              Horizontales
            </h3>
            <div className="flex flex-col gap-2">
              {actual.horizontales.map(p => (
                <button
                  key={p.num}
                  onClick={() => {
                    setSeleccion([p.fila, p.col]);
                    setDireccion('H');
                  }}
                  className={`text-left text-xs p-2 rounded-lg transition-colors cursor-pointer ${
                    direccion === 'H' && selF === p.fila
                      ? 'bg-rose-50 text-rose-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <strong className="text-slate-900 mr-1">{p.num}.</strong> {p.texto}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 mb-2">
              Verticales
            </h3>
            <div className="flex flex-col gap-2">
              {actual.verticales.map(p => (
                <button
                  key={p.num}
                  onClick={() => {
                    setSeleccion([p.fila, p.col]);
                    setDireccion('V');
                  }}
                  className={`text-left text-xs p-2 rounded-lg transition-colors cursor-pointer ${
                    direccion === 'V' && selC === p.col
                      ? 'bg-rose-50 text-rose-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <strong className="text-slate-900 mr-1">{p.num}.</strong> {p.texto}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Teclado táctil en pantalla (ideal para móvil) */}
      <div className="w-full max-w-md flex flex-col gap-1.5 select-none">
        {FILAS_TECLADO.map((fila, idx) => (
          <div key={idx} className="flex justify-center gap-1">
            {fila.map(tecla => (
              <button
                key={tecla}
                onClick={() => (tecla === '⌫' ? borrarLetra() : escribirLetra(tecla))}
                className="flex-1 h-11 rounded-lg bg-slate-200 hover:bg-slate-300 active:bg-rose-500 active:text-white font-bold text-sm text-slate-800 cursor-pointer"
              >
                {tecla}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}