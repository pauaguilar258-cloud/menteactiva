import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, CheckCircle2, Trophy, HelpCircle, ArrowRightLeft } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, escribiendoEnCampo } from './comunes';
import { TODAS_LAS_PALABRAS } from '../data/banco';
import { dificultadDeNivel } from '../utils/azar';
import { generarCrucigrama } from '../utils/generadores';

export default function MiniCrucigrama({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const [actual] = useState(() => generarCrucigrama(TODAS_LAS_PALABRAS, semillaNivel, dificultad));
  const { lado } = actual;
  const vacias = () => Array.from({ length: lado }, () => Array(lado).fill(''));

  const [respuestas, setRespuestas] = useState(vacias);
  const [seleccion, setSeleccion] = useState(() => [actual.horizontales[0].fila, actual.horizontales[0].col]);
  const [direccion, setDireccion] = useState('H'); // 'H' = Horizontal, 'V' = Vertical
  const [verificado, setVerificado] = useState(false);
  const [nivelRegistrado, setNivelRegistrado] = useState(false);

  const reiniciar = () => {
    setRespuestas(vacias());
    setVerificado(false);
  };

  const palabraEn = (f, c, dir) =>
    (dir === 'H' ? actual.horizontales : actual.verticales).find((p) =>
      dir === 'H'
        ? p.fila === f && c >= p.col && c < p.col + p.largo
        : p.col === c && f >= p.fila && f < p.fila + p.largo
    );

  const avanzarCursor = useCallback((f, c, dir) => {
    if (dir === 'H') {
      for (let nc = c + 1; nc < lado; nc++) {
        if (actual.tablero[f][nc] === '.') return;
        setSeleccion([f, nc]);
        return;
      }
    } else {
      for (let nf = f + 1; nf < lado; nf++) {
        if (actual.tablero[nf][c] === '.') return;
        setSeleccion([nf, c]);
        return;
      }
    }
  }, [actual.tablero, lado]);

  const retrocederCursor = useCallback((f, c, dir) => {
    if (dir === 'H') {
      for (let nc = c - 1; nc >= 0; nc--) {
        if (actual.tablero[f][nc] === '.') return;
        setSeleccion([f, nc]);
        return;
      }
    } else {
      for (let nf = f - 1; nf >= 0; nf--) {
        if (actual.tablero[nf][c] === '.') return;
        setSeleccion([nf, c]);
        return;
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
      if (e.ctrlKey || e.metaKey || e.altKey || escribiendoEnCampo(e)) return;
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
      if (!palabraEn(f, c, direccion)) setDireccion(direccion === 'H' ? 'V' : 'H');
    }
  };

  // Numeración automática de inicio de palabras
  const numerosCeldas = {};
  [...actual.horizontales, ...actual.verticales].forEach(p => {
    numerosCeldas[`${p.fila}-${p.col}`] = p.num;
  });

  // Pista activa según celda y dirección
  const [selF, selC] = seleccion;
  const pistaActiva = palabraEn(selF, selC, direccion);

  const completado = actual.tablero.every((fila, f) =>
    fila.every((celda, c) => celda === '.' || respuestas[f][c] === celda)
  );

  useEffect(() => {
    if (completado && !nivelRegistrado) {
      setNivelRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel();
      }
    }
  }, [completado, nivelRegistrado, onCompletarNivel]);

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
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => reiniciar()}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Limpiar
        </button>
      </div>

      {/* Selector de tablero y orientación */}
      <div className="w-full flex items-center justify-between mb-4">
        <span className="text-xs text-slate-600">Toca dos veces una casilla para cambiar de dirección</span>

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
            <Trophy className="w-5 h-5 text-amber-500" /> Mini-Crucigrama resuelto
          </div>
          <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} />
        </div>
      )}

      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-start mb-6">
        {/* Cuadrícula */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="w-80 max-w-full aspect-square bg-slate-950 p-1 rounded-xl shadow-xs select-none">
            <div className="w-full h-full grid gap-0.5" style={{ gridTemplateColumns: `repeat(${lado}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${lado}, minmax(0, 1fr))` }}>
              {actual.tablero.map((fila, f) =>
                fila.map((celda, c) => {
                  if (celda === '.') {
                    return <div key={`${f}-${c}`} className="bg-slate-950" />;
                  }

                  const esActiva = selF === f && selC === c;
                  const enPalabraActiva = Boolean(
                    pistaActiva && palabraEn(f, c, direccion) === pistaActiva
                  );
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
                      className={`relative flex items-center justify-center font-black text-lg sm:text-xl cursor-pointer transition-colors ${fondo}`}
                    >
                      {numero && (
                        <span
                          className={`absolute top-0.5 left-1 text-xs font-bold leading-none ${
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
            <h3 className="text-xs font-extrabold text-rose-600 mb-2">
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
                    pistaActiva === p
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
            <h3 className="text-xs font-extrabold text-rose-600 mb-2">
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
                    pistaActiva === p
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