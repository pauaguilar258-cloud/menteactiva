import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Pencil, Eraser, Trophy, AlertCircle } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, BotonReintentar, escribiendoEnCampo } from './comunes';
import { dificultadDeNivel, semillaDeIntento } from '../utils/azar';
import { generarSudoku } from '../utils/generadores';

export default function Sudoku({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onPerder, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const [intento, setIntento] = useState(0);
  const [datos, setDatos] = useState(() => generarSudoku(semillaNivel, dificultad));
  const [tablero, setTablero] = useState(() => datos.puzzle.map(f => [...f]));
  const [notas, setNotas] = useState(() =>
    Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []))
  );
  const [seleccion, setSeleccion] = useState([0, 0]);
  const [modoNotas, setModoNotas] = useState(false);
  const [errores, setErrores] = useState(0);
  const [completado, setCompletado] = useState(false);

  const iniciarPartida = (nuevo) => {
    setDatos(nuevo);
    setTablero(nuevo.puzzle.map(f => [...f]));
    setNotas(Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])));
    setSeleccion([0, 0]);
    setErrores(0);
    setCompletado(false);
  };

  const reintentar = () => {
    iniciarPartida(generarSudoku(semillaDeIntento(semillaNivel, intento + 1), dificultad));
    setIntento(intento + 1);
  };

  const introducirNumero = useCallback((num) => {
    if (completado || errores >= 3) return;
    const [r, c] = seleccion;
    if (datos.puzzle[r][c] !== 0) return; // Es celda fija inicial

    if (modoNotas) {
      if (tablero[r][c] !== 0) return;
      setNotas(prev => {
        const copia = prev.map(fila => fila.map(celda => [...celda]));
        const actuales = copia[r][c];
        copia[r][c] = actuales.includes(num)
          ? actuales.filter(n => n !== num)
          : [...actuales, num].sort();
        return copia;
      });
      return;
    }

    if (tablero[r][c] === num) return;

    // Modo normal: comprobar contra la solución única
    const nuevoTablero = tablero.map(f => [...f]);
    nuevoTablero[r][c] = num;
    setTablero(nuevoTablero);

    if (num !== datos.solucion[r][c]) {
      setErrores(errores + 1);
      if (errores + 1 >= 3) onPerder?.();
    } else {
      // Limpiar nota de ese número en fila, columna y bloque 3x3
      setNotas(prev => {
        const copia = prev.map(fila => fila.map(celda => [...celda]));
        copia[r][c] = [];
        const inicioF = Math.floor(r / 3) * 3;
        const inicioC = Math.floor(c / 3) * 3;
        for (let i = 0; i < 9; i++) {
          copia[r][i] = copia[r][i].filter(n => n !== num);
          copia[i][c] = copia[i][c].filter(n => n !== num);
        }
        for (let dr = 0; dr < 3; dr++) {
          for (let dc = 0; dc < 3; dc++) {
            copia[inicioF + dr][inicioC + dc] = copia[inicioF + dr][inicioC + dc].filter(n => n !== num);
          }
        }
        return copia;
      });

      // Comprobar si todo el tablero está resuelto
      const terminado = nuevoTablero.every((fila, fr) =>
        fila.every((val, fc) => val === datos.solucion[fr][fc])
      );
      if (terminado) {
        setCompletado(true);
        if (typeof onCompletarNivel === 'function') {
          onCompletarNivel();
        }
      }
    }
  }, [completado, errores, seleccion, datos, modoNotas, tablero, onCompletarNivel, onPerder]);

  const borrarCelda = useCallback(() => {
    if (completado || errores >= 3) return;
    const [r, c] = seleccion;
    if (datos.puzzle[r][c] !== 0) return;

    const nuevoTablero = tablero.map(f => [...f]);
    nuevoTablero[r][c] = 0;
    setTablero(nuevoTablero);

    setNotas(prev => {
      const copia = prev.map(fila => fila.map(celda => [...celda]));
      copia[r][c] = [];
      return copia;
    });
  }, [completado, errores, seleccion, datos, tablero]);

  // Soporte para teclado físico (números 1-9, flechas, borrar, tecla N para notas)
  useEffect(() => {
    const manejarTeclado = (e) => {
      if (escribiendoEnCampo(e)) return;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      if (e.key >= '1' && e.key <= '9') {
        introducirNumero(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        borrarCelda();
      } else if (e.key.toLowerCase() === 'n') {
        setModoNotas(prev => !prev);
      } else if (e.key === 'ArrowUp') {
        setSeleccion(([r, c]) => [(r + 8) % 9, c]);
      } else if (e.key === 'ArrowDown') {
        setSeleccion(([r, c]) => [(r + 1) % 9, c]);
      } else if (e.key === 'ArrowLeft') {
        setSeleccion(([r, c]) => [r, (c + 8) % 9]);
      } else if (e.key === 'ArrowRight') {
        setSeleccion(([r, c]) => [r, (c + 1) % 9]);
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [introducirNumero, borrarCelda]);

  const [selR, selC] = seleccion;
  const valorSeleccionado = tablero[selR][selC];

  return (
    <div className="max-w-lg mx-auto px-3 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Sudoku Lógico</h2>
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => iniciarPartida(datos)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Controles superiores: Dificultad y Errores */}
      <div className="w-full flex items-center justify-between mb-4">
        <span className="text-xs text-slate-600">Una sola solución</span>

        <div className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
          Errores: <span className={errores > 0 ? 'text-rose-600' : 'text-slate-800'}>{errores}/3</span>
        </div>
      </div>

      {/* Tablero 9x9 */}
      <div className="w-full max-w-96 aspect-square bg-slate-800 p-1 rounded-xl shadow-xs mb-5 select-none">
        <div className="w-full h-full grid grid-cols-9 grid-rows-9 bg-slate-300 gap-px">
          {tablero.map((fila, r) =>
            fila.map((valor, c) => {
              const esFija = datos.puzzle[r][c] !== 0;
              const esSeleccionada = selR === r && selC === c;
              const mismoBloque =
                Math.floor(selR / 3) === Math.floor(r / 3) &&
                Math.floor(selC / 3) === Math.floor(c / 3);
              const mismaFilaCol = selR === r || selC === c;
              const mismoNumero = valor !== 0 && valor === valorSeleccionado;
              const esError = !esFija && valor !== 0 && valor !== datos.solucion[r][c];

              let fondo = 'bg-white';
              if (esSeleccionada) fondo = 'bg-purple-600 text-white';
              else if (esError) fondo = 'bg-rose-100 text-rose-600';
              else if (mismoNumero) fondo = 'bg-purple-200';
              else if (mismaFilaCol || mismoBloque) fondo = 'bg-slate-100';

              const bordeDerecho = c === 2 || c === 5 ? 'border-r-2 border-r-slate-800' : '';
              const bordeInferior = r === 2 || r === 5 ? 'border-b-2 border-b-slate-800' : '';

              return (
                <div
                  key={`${r}-${c}`}
                  onClick={() => setSeleccion([r, c])}
                  className={`flex items-center justify-center cursor-pointer transition-colors relative ${fondo} ${bordeDerecho} ${bordeInferior}`}
                >
                  {valor !== 0 ? (
                    <span
                      className={`text-lg sm:text-xl ${
                        esSeleccionada
                          ? 'text-white font-bold'
                          : esFija
                            ? 'text-slate-900 font-extrabold'
                            : esError
                              ? 'text-rose-600 font-bold'
                              : 'text-purple-700 font-semibold'
                      }`}
                    >
                      {valor}
                    </span>
                  ) : (
                    notas[r][c].length > 0 && (
                      <div className="grid grid-cols-3 w-full h-full p-0.5 text-[8px] sm:text-[9px] leading-none text-slate-500 font-semibold">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                          <span key={n} className="flex items-center justify-center">
                            {notas[r][c].includes(n) ? n : ''}
                          </span>
                        ))}
                      </div>
                    )
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mensajes de fin de partida */}
      {completado && (
        <div className="w-full p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-4">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> Sudoku resuelto
          </div>
          <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} />
        </div>
      )}

      {errores >= 3 && !completado && (
        <div className="w-full p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center mb-4">
          <div className="flex items-center justify-center gap-2 font-bold text-base text-rose-900 mb-1">
            <AlertCircle className="w-5 h-5 text-rose-600" /> Has alcanzado los 3 fallos
          </div>
          <BotonReintentar onClick={reintentar} texto="Probar otro sudoku" />
        </div>
      )}

      {/* Herramientas: Modo Notas y Borrar */}
      <div className="flex gap-3 mb-4">
        <button
          onClick={() => setModoNotas(!modoNotas)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            modoNotas
              ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <Pencil className="w-3.5 h-3.5" /> Notas: {modoNotas ? 'ON' : 'OFF'}
        </button>

        <button
          onClick={borrarCelda}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 cursor-pointer"
        >
          <Eraser className="w-3.5 h-3.5" /> Borrar
        </button>
      </div>

      {/* Teclado numérico 1-9 */}
      <div className="w-full max-w-96 grid grid-cols-9 gap-1.5 select-none">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => {
          const completadosNum = tablero.flat().filter(v => v === num).length >= 9;
          return (
            <button
              key={num}
              onClick={() => introducirNumero(num)}
              disabled={completadosNum}
              className={`h-12 rounded-xl font-extrabold text-lg transition-colors cursor-pointer border ${
                completadosNum
                  ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-default'
                  : 'bg-white hover:bg-purple-50 text-purple-800 border-slate-300 shadow-xs'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
