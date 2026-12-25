import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, RotateCcw, Eye, EyeOff, Trophy, CheckCircle2 } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente } from './comunes';
import { TEMAS_BANCO } from '../data/banco';
import { dificultadDeNivel, elegirPorNivel } from '../utils/azar';
import { generarSopa } from '../utils/generadores';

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

export default function SopaLetras({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const [temaActual] = useState(() => elegirPorNivel(TEMAS_BANCO, nivelActual, esRetoDiario, semillaNivel));
  const [tablero] = useState(() => generarSopa(temaActual.items, semillaNivel, dificultad));
  const arrastre = useRef(null);
  const [inicioSeleccion, setInicioSeleccion] = useState(null);
  const [celdasActuales, setCeldasActuales] = useState([]);
  const [encontradas, setEncontradas] = useState([]);
  const [modoDefiniciones, setModoDefiniciones] = useState(false);
  const [temaRegistrado, setTemaRegistrado] = useState(false);

  const reiniciar = () => {
    setInicioSeleccion(null);
    setCeldasActuales([]);
    setEncontradas([]);
    setTemaRegistrado(false);
  };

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
    // El clic que llega justo después de arrastrar no cuenta
    if (arrastre.current?.linea.length > 1) {
      arrastre.current = null;
      return;
    }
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

  // Arrastrar con el dedo o el ratón de la primera a la última letra
  const celdaBajoPuntero = (e) => {
    const celda = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-celda]');
    return celda ? celda.dataset.celda.split('-').map(Number) : null;
  };

  const empezarArrastre = (e) => {
    arrastre.current = { inicio: celdaBajoPuntero(e), linea: [] };
  };

  const moverArrastre = (e) => {
    if (!arrastre.current?.inicio) return;
    const fin = celdaBajoPuntero(e);
    if (!fin) return;
    const linea = obtenerLineaEntreCeldas(arrastre.current.inicio, fin);
    if (linea.length > 1) {
      arrastre.current.linea = linea;
      setInicioSeleccion(null);
      setCeldasActuales(linea);
    }
  };

  const soltarArrastre = () => {
    const linea = arrastre.current?.linea || [];
    if (linea.length > 1) {
      verificarSeleccion(linea);
      setCeldasActuales([]);
    } else {
      arrastre.current = null;
    }
  };

  const cancelarArrastre = () => {
    arrastre.current = null;
    setCeldasActuales([]);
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
        onCompletarNivel();
      }
    }
  }, [completado, temaRegistrado, onCompletarNivel]);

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
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => reiniciar()}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Selector de tema y modo dificultad */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5">
        <span className="text-sm font-semibold text-slate-700">Tema: {temaActual.titulo}</span>

        <button
          onClick={() => setModoDefiniciones(!modoDefiniciones)}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            modoDefiniciones
              ? 'bg-teal-600 text-white border-teal-600'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          {modoDefiniciones ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {modoDefiniciones ? 'Mostrar palabras' : 'Solo definiciones'}
        </button>
      </div>

      {completado && (
        <div className="w-full p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> Todas las palabras encontradas
          </div>
          <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} />
        </div>
      )}

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cuadrícula 12x12 */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <p className="text-xs text-slate-500 mb-2 text-center">
            Arrastra sobre la palabra, o toca su primera y su última letra.
          </p>
          <div className="w-full max-w-md aspect-square bg-white border-2 border-slate-300 rounded-2xl p-2 shadow-sm select-none">
            <div
              className="w-full h-full grid grid-cols-12 grid-rows-12 gap-0.5"
              style={{ touchAction: 'none' }}
              onPointerDown={empezarArrastre}
              onPointerMove={moverArrastre}
              onPointerUp={soltarArrastre}
              onPointerCancel={cancelarArrastre}
            >
              {tablero.grid.map((fila, f) =>
                fila.map((letra, c) => {
                  const id = `${f}-${c}`;
                  const esEncontrada = celdasEncontradasSet.has(id);
                  const esSeleccionada = celdasActuales.includes(id);

                  let estilo = 'bg-slate-50 hover:bg-teal-50 text-slate-800';
                  if (esSeleccionada) estilo = 'bg-teal-500 text-white shadow-xs';
                  else if (esEncontrada) estilo = 'bg-emerald-100 text-emerald-900 font-black';

                  return (
                    <button
                      key={id}
                      data-celda={id}
                      onClick={() => manejarClickCelda(f, c)}
                      onMouseEnter={() => manejarHoverCelda(f, c)}
                      className={`rounded-md flex items-center justify-center text-xs sm:text-sm font-bold transition-colors cursor-pointer ${estilo}`}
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
            <span className="text-xs font-extrabold text-slate-500">
              Conceptos ({encontradas.length}/{tablero.colocadas.length})
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {tablero.colocadas.map((item) => {
              const yaEsta = encontradas.includes(item.palabra);
              return (
                <div
                  key={item.palabra}
                  className={`p-2.5 rounded-xl border text-xs transition-colors ${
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
