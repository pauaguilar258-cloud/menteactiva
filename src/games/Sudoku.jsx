import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Pencil, Eraser, Trophy, AlertCircle } from 'lucide-react';

// --- Generador matemático de Sudokus con solución única ---
function esValido(tablero, fila, col, num) {
  for (let i = 0; i < 9; i++) {
    if (tablero[fila][i] === num) return false;
    if (tablero[i][col] === num) return false;
  }
  const inicioFila = Math.floor(fila / 3) * 3;
  const inicioCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (tablero[inicioFila + r][inicioCol + c] === num) return false;
    }
  }
  return true;
}

function llenarTablero(tablero) {
  for (let fila = 0; fila < 9; fila++) {
    for (let col = 0; col < 9; col++) {
      if (tablero[fila][col] === 0) {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
        for (const num of nums) {
          if (esValido(tablero, fila, col, num)) {
            tablero[fila][col] = num;
            if (llenarTablero(tablero)) return true;
            tablero[fila][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function contarSoluciones(tablero, limite = 2) {
  for (let fila = 0; fila < 9; fila++) {
    for (let col = 0; col < 9; col++) {
      if (tablero[fila][col] === 0) {
        let total = 0;
        for (let num = 1; num <= 9; num++) {
          if (esValido(tablero, fila, col, num)) {
            tablero[fila][col] = num;
            total += contarSoluciones(tablero, limite);
            tablero[fila][col] = 0;
            if (total >= limite) return total;
          }
        }
        return total;
      }
    }
  }
  return 1;
}

function generarSudoku(dificultad) {
  const solucion = Array.from({ length: 9 }, () => Array(9).fill(0));
  llenarTablero(solucion);

  const puzzle = solucion.map(fila => [...fila]);
  const celdasAEliminar = dificultad === 'medio' ? 40 : dificultad === 'dificil' ? 50 : 56;

  const posiciones = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      posiciones.push([r, c]);
    }
  }
  posiciones.sort(() => Math.random() - 0.5);

  let eliminadas = 0;
  for (const [r, c] of posiciones) {
    if (eliminadas >= celdasAEliminar) break;
    const respaldo = puzzle[r][c];
    puzzle[r][c] = 0;

    const copia = puzzle.map(fila => [...fila]);
    if (contarSoluciones(copia, 2) !== 1) {
      puzzle[r][c] = respaldo;
    } else {
      eliminadas++;
    }
  }

  return { puzzle, solucion };
}

export default function Sudoku({ alVolver, onCompletarNivel }) {
  const [dificultad, setDificultad] = useState('dificil');
  const [datos, setDatos] = useState(() => generarSudoku('dificil'));
  const [tablero, setTablero] = useState(() => datos.puzzle.map(f => [...f]));
  const [notas, setNotas] = useState(() =>
    Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []))
  );
  const [seleccion, setSeleccion] = useState([0, 0]);
  const [modoNotas, setModoNotas] = useState(false);
  const [errores, setErrores] = useState(0);
  const [completado, setCompletado] = useState(false);

  const iniciarPartida = useCallback((nivel = dificultad) => {
    const nuevo = generarSudoku(nivel);
    setDatos(nuevo);
    setTablero(nuevo.puzzle.map(f => [...f]));
    setNotas(Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [])));
    setSeleccion([0, 0]);
    setErrores(0);
    setCompletado(false);
  }, [dificultad]);

  useEffect(() => {
    iniciarPartida(dificultad);
  }, [dificultad, iniciarPartida]);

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

    // Modo normal: comprobar contra la solución única
    const nuevoTablero = tablero.map(f => [...f]);
    nuevoTablero[r][c] = num;
    setTablero(nuevoTablero);

    if (num !== datos.solucion[r][c]) {
      setErrores(prev => prev + 1);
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
        const mapaNivel = { medio: 1, dificil: 2, experto: 3 };
        if (typeof onCompletarNivel === 'function') {
          onCompletarNivel(mapaNivel[dificultad] || 2);
        }
      }
    }
  }, [completado, errores, seleccion, datos, modoNotas, tablero, dificultad, onCompletarNivel]);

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
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700">
            Solución Única
          </span>
        </div>
        <button
          onClick={() => iniciarPartida(dificultad)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Nuevo
        </button>
      </div>

      {/* Controles superiores: Dificultad y Errores */}
      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          {[
            { id: 'medio', label: 'Medio' },
            { id: 'dificil', label: 'Difícil' },
            { id: 'experto', label: 'Experto' }
          ].map(nivel => (
            <button
              key={nivel.id}
              onClick={() => setDificultad(nivel.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                dificultad === nivel.id
                  ? 'bg-white text-purple-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {nivel.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
          Errores: <span className={errores > 0 ? 'text-rose-600' : 'text-slate-800'}>{errores}/3</span>
        </div>
      </div>

      {/* Tablero 9x9 */}
      <div className="w-full max-w-96 aspect-square bg-slate-800 p-1 rounded-xl shadow-md mb-5 select-none">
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
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Sudoku resuelto!
          </div>
          <button
            onClick={() => iniciarPartida(dificultad)}
            className="mt-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            Jugar otro Sudoku
          </button>
        </div>
      )}

      {errores >= 3 && !completado && (
        <div className="w-full p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center mb-4">
          <div className="flex items-center justify-center gap-2 font-bold text-base text-rose-900 mb-1">
            <AlertCircle className="w-5 h-5 text-rose-600" /> Has alcanzado los 3 fallos
          </div>
          <button
            onClick={() => iniciarPartida(dificultad)}
            className="mt-2 px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            Intentar nuevo tablero
          </button>
        </div>
      )}

      {/* Herramientas: Modo Notas y Borrar */}
      <div className="flex gap-3 mb-4">
        <button
          onClick={() => setModoNotas(!modoNotas)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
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
              className={`h-12 rounded-xl font-extrabold text-lg transition-all cursor-pointer border ${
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
