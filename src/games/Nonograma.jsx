import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Trophy, Sparkles, X as XIcon, Square } from 'lucide-react';

const PUZLES_NONOGRAMA = [
  {
    id: 1,
    titulo: 'Corazón Geométrico',
    // 1 = rellena, 0 = vacía
    solucion: [
      [0, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]
  },
  {
    id: 2,
    titulo: 'Reloj de Arena',
    solucion: [
      [1, 1, 1, 1, 1, 1],
      [0, 1, 0, 0, 1, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 1, 0, 0, 1, 0],
      [1, 1, 1, 1, 1, 1]
    ]
  },
  {
    id: 3,
    titulo: 'Escalera Ascendente',
    solucion: [
      [0, 0, 0, 0, 0, 1],
      [0, 0, 0, 0, 1, 1],
      [0, 0, 0, 1, 1, 1],
      [0, 0, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1]
    ]
  }
];

function calcularPistasLinea(linea) {
  const pistas = [];
  let conteo = 0;
  for (const val of linea) {
    if (val === 1) {
      conteo += 1;
    } else if (conteo > 0) {
      pistas.push(conteo);
      conteo = 0;
    }
  }
  if (conteo > 0) pistas.push(conteo);
  return pistas.length > 0 ? pistas : [0];
}

export default function Nonograma({ alVolver, onCompletarNivel }) {
  const [indicePuzle, setIndicePuzle] = useState(0);
  const puzle = PUZLES_NONOGRAMA[indicePuzle];
  const tamano = puzle.solucion.length;

  // estados: 0 = vacío, 1 = rellena, 2 = marcada con X
  const [tablero, setTablero] = useState(() =>
    Array.from({ length: tamano }, () => Array(tamano).fill(0))
  );
  const [modoHerramienta, setModoHerramienta] = useState('rellenar'); // 'rellenar' | 'marcar'
  const [puzleRegistrado, setPuzleRegistrado] = useState(false);

  const reiniciar = useCallback((idx = indicePuzle) => {
    const n = PUZLES_NONOGRAMA[idx].solucion.length;
    setTablero(Array.from({ length: n }, () => Array(n).fill(0)));
    setPuzleRegistrado(false);
  }, [indicePuzle]);

  useEffect(() => {
    reiniciar(indicePuzle);
  }, [indicePuzle, reiniciar]);

  const pistasFilas = puzle.solucion.map(fila => calcularPistasLinea(fila));
  const pistasColumnas = Array.from({ length: tamano }, (_, c) =>
    calcularPistasLinea(puzle.solucion.map(fila => fila[c]))
  );

  const manejarClickCelda = (f, c) => {
    setTablero(prev => {
      const copia = prev.map(fila => [...fila]);
      const actual = copia[f][c];

      if (modoHerramienta === 'rellenar') {
        copia[f][c] = actual === 1 ? 0 : 1;
      } else {
        copia[f][c] = actual === 2 ? 0 : 2;
      }
      return copia;
    });
  };

  const manejarContextMenu = (e, f, c) => {
    e.preventDefault();
    setTablero(prev => {
      const copia = prev.map(fila => [...fila]);
      copia[f][c] = copia[f][c] === 2 ? 0 : 2;
      return copia;
    });
  };

  const resuelto = puzle.solucion.every((fila, f) =>
    fila.every((esperado, c) => (esperado === 1 ? tablero[f][c] === 1 : tablero[f][c] !== 1))
  );

  useEffect(() => {
    if (resuelto && !puzleRegistrado) {
      setPuzleRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(indicePuzle + 1);
      }
    }
  }, [resuelto, puzleRegistrado, onCompletarNivel, indicePuzle]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Nonograma</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-800">
            {puzle.titulo} • {tamano}×{tamano}
          </span>
        </div>
        <button
          onClick={() => reiniciar(indicePuzle)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Limpiar
        </button>
      </div>

      {/* Selector de puzle y herramienta */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          {PUZLES_NONOGRAMA.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setIndicePuzle(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                indicePuzle === idx
                  ? 'bg-white text-fuchsia-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Puzle {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => setModoHerramienta('rellenar')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              modoHerramienta === 'rellenar'
                ? 'bg-fuchsia-600 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Square className="w-3.5 h-3.5 fill-current" /> Rellenar
          </button>
          <button
            onClick={() => setModoHerramienta('marcar')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              modoHerramienta === 'marcar'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <XIcon className="w-3.5 h-3.5" /> Marcar ×
          </button>
        </div>
      </div>

      {resuelto && (
        <div className="w-full p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Figura completada!
          </div>
          <p className="text-xs text-emerald-800 mb-4">
            Has resuelto «{puzle.titulo}» aplicando lógica de bloques.
          </p>
          <button
            onClick={() => setIndicePuzle((indicePuzle + 1) % PUZLES_NONOGRAMA.length)}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Siguiente nonograma
          </button>
        </div>
      )}

      {/* Tablero con pistas superiores y laterales */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-5 shadow-2xs overflow-x-auto max-w-full">
        <div className="inline-grid" style={{ gridTemplateColumns: `auto repeat(${tamano}, minmax(2.25rem, 2.75rem))` }}>
          {/* Esquina superior izquierda vacía */}
          <div />

          {/* Pistas de columnas */}
          {pistasColumnas.map((pistaCol, c) => (
            <div
              key={c}
              className="flex flex-col items-center justify-end pb-1.5 px-0.5 text-xs font-extrabold text-slate-700 leading-tight"
            >
              {pistaCol.map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>
          ))}

          {/* Filas con su pista izquierda + celdas */}
          {tablero.map((fila, f) => (
            <div key={f} className="contents">
              <div className="flex items-center justify-end pr-2 gap-1.5 text-xs font-extrabold text-slate-700">
                {pistasFilas[f].map((n, i) => (
                  <span key={i}>{n}</span>
                ))}
              </div>

              {fila.map((estadoCelda, c) => {
                const estaRellena = estadoCelda === 1;
                const tieneX = estadoCelda === 2;

                return (
                  <button
                    key={`${f}-${c}`}
                    onClick={() => manejarClickCelda(f, c)}
                    onContextMenu={(e) => manejarContextMenu(e, f, c)}
                    className={`w-9 h-9 sm:w-11 sm:h-11 border border-slate-300 flex items-center justify-center transition-colors cursor-pointer select-none ${
                      estaRellena
                        ? 'bg-fuchsia-600 text-white'
                        : 'bg-slate-50 hover:bg-fuchsia-50 text-slate-400'
                    }`}
                  >
                    {tieneX && <XIcon className="w-4 h-4 stroke-2" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-slate-400 mt-3 text-center">
        Consejo: en ratón también puedes usar clic derecho para poner o quitar × rápidamente.
      </p>
    </div>
  );
}
