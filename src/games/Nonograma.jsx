import { useState, useEffect } from 'react';
import { ArrowLeft, RotateCcw, Trophy, X as XIcon, Square } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente } from './comunes';
import { dificultadDeNivel } from '../utils/azar';
import { calcularPistasLinea, generarNonograma, tamanoNonograma } from '../utils/generadores';

export default function Nonograma({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const tamano = tamanoNonograma(nivelActual, esRetoDiario);
  const [solucion] = useState(() => generarNonograma(semillaNivel, tamano));

  // estados: 0 = vacío, 1 = rellena, 2 = marcada con X
  const [tablero, setTablero] = useState(() =>
    Array.from({ length: tamano }, () => Array(tamano).fill(0))
  );
  const [modoHerramienta, setModoHerramienta] = useState('rellenar'); // 'rellenar' | 'marcar'
  const [puzleRegistrado, setPuzleRegistrado] = useState(false);

  const reiniciar = () =>
    setTablero(Array.from({ length: tamano }, () => Array(tamano).fill(0)));

  const pistasFilas = solucion.map(fila => calcularPistasLinea(fila));
  const pistasColumnas = Array.from({ length: tamano }, (_, c) =>
    calcularPistasLinea(solucion.map(fila => fila[c]))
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

  // Basta con que las pistas cuadren: así cualquier solución válida cuenta.
  const cuadra = (linea, pistas) =>
    calcularPistasLinea(linea.map((v) => (v === 1 ? 1 : 0))).join() === pistas.join();
  const filasListas = tablero.map((fila, f) => cuadra(fila, pistasFilas[f]));
  const columnasListas = pistasColumnas.map((pista, c) => cuadra(tablero.map((fila) => fila[c]), pista));
  const resuelto = filasListas.every(Boolean) && columnasListas.every(Boolean);

  useEffect(() => {
    if (resuelto && !puzleRegistrado) {
      setPuzleRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel();
      }
    }
  }, [resuelto, puzleRegistrado, onCompletarNivel]);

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
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => reiniciar()}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Limpiar
        </button>
      </div>

      {/* Selector de puzle y herramienta */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5">
        <span className="text-xs font-semibold text-slate-600">{tamano}×{tamano}</span>

        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => setModoHerramienta('rellenar')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              modoHerramienta === 'rellenar'
                ? 'bg-fuchsia-600 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Square className="w-3.5 h-3.5 fill-current" /> Rellenar
          </button>
          <button
            onClick={() => setModoHerramienta('marcar')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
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
            <Trophy className="w-5 h-5 text-amber-500" /> Figura completada
          </div>
          <p className="text-xs text-emerald-800 mb-4">
            Todas las filas y columnas cuadran con sus pistas.
          </p>
          <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} />
        </div>
      )}

      {/* Tablero con pistas superiores y laterales */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-5 shadow-2xs w-full flex justify-center">
        <div className="grid w-full" style={{ maxWidth: `${tamano * 2.75 + 4}rem`, gridTemplateColumns: `auto repeat(${tamano}, minmax(0, 2.75rem))` }}>
          {/* Esquina superior izquierda vacía */}
          <div />

          {/* Pistas de columnas */}
          {pistasColumnas.map((pistaCol, c) => (
            <div
              key={c}
              className={`flex flex-col items-center justify-end pb-1.5 px-0.5 text-xs font-extrabold leading-tight ${columnasListas[c] ? 'text-slate-400' : 'text-slate-800'}`}
            >
              {pistaCol.map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>
          ))}

          {/* Filas con su pista izquierda + celdas */}
          {tablero.map((fila, f) => (
            <div key={f} className="contents">
              <div className={`flex items-center justify-end pr-2 gap-1.5 text-xs font-extrabold ${filasListas[f] ? 'text-slate-400' : 'text-slate-800'}`}>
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
                    className={`w-full aspect-square border border-slate-300 flex items-center justify-center transition-colors cursor-pointer select-none ${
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

      <p className="text-xs text-slate-400 mt-3 text-center">
        Usa «Marcar ×» para apuntar las casillas que seguro van vacías.
      </p>
    </div>
  );
}
