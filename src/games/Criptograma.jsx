import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Lightbulb, Trophy } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, escribiendoEnCampo } from './comunes';
import { REFRANES } from '../data/frases';
import { EVENTOS } from '../data/timeline';
import { elegirPorNivel, quitarTildes } from '../utils/azar';
import { cifrarTexto } from '../utils/generadores';

const sinCifras = (texto) => !/\d/.test(texto);
const largoComodo = (texto) => texto.length >= 14 && texto.length <= 75;

const FRASES = [
  ...REFRANES.map((texto) => ({ texto, categoria: 'Refrán', autor: 'Refranero popular' })),
  ...EVENTOS.flatMap((evento) => {
    const fecha = evento.anio < 0 ? `${-evento.anio} a. C.` : evento.anio;
    return [
      { texto: evento.titulo, categoria: 'Historia', autor: `Año ${fecha}` },
      { texto: evento.detalle.replace(/\.$/, ''), categoria: 'Curiosidad', autor: `${evento.titulo} (${fecha})` }
    ];
  })
].filter(({ texto }) => sinCifras(texto) && largoComodo(texto));

const LETRAS_ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export default function Criptograma({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onSiguienteNivel }) {
  const [fraseActual] = useState(() => {
    const frase = elegirPorNivel(FRASES, nivelActual, esRetoDiario, semillaNivel);
    return { ...frase, claro: quitarTildes(frase.texto) };
  });
  const [cifradoData] = useState(() => cifrarTexto(fraseActual.claro, semillaNivel));
  // asignaciones[letraCifrada] = letraRealPropuesta
  const [asignaciones, setAsignaciones] = useState({});
  const [letraCifradaActiva, setLetraCifradaActiva] = useState(
    () => [...cifradoData.textoCifrado].find((ch) => /[A-ZÑ]/.test(ch)) || null
  );
  const [mostrarPista, setMostrarPista] = useState(false);
  const [retoRegistrado, setRetoRegistrado] = useState(false);

  const asignarLetraReal = useCallback((letraReal) => {
    if (!letraCifradaActiva) return;
    setAsignaciones(prev => {
      const copia = { ...prev };
      // Si otra letra cifrada ya tenía asignada esta letraReal, la limpiamos para mantener biyección
      Object.keys(copia).forEach(k => {
        if (copia[k] === letraReal && k !== letraCifradaActiva) {
          delete copia[k];
        }
      });
      if (letraReal === '') {
        delete copia[letraCifradaActiva];
      } else {
        copia[letraCifradaActiva] = letraReal;
      }
      return copia;
    });
  }, [letraCifradaActiva]);

  useEffect(() => {
    const manejarTeclado = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || escribiendoEnCampo(e)) return;
      const tecla = e.key.toUpperCase();
      if (tecla === 'BACKSPACE' || tecla === 'DELETE') {
        asignarLetraReal('');
      } else if (/^[A-ZÑ]$/.test(tecla)) {
        asignarLetraReal(tecla);
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [asignarLetraReal]);

  const textoDescifrado = [...cifradoData.textoCifrado]
    .map(ch => (/[A-ZÑ]/.test(ch) ? (asignaciones[ch] || '') : ch))
    .join('');

  const resuelto = textoDescifrado === fraseActual.claro;

  useEffect(() => {
    if (resuelto && !retoRegistrado) {
      setRetoRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel();
      }
    }
  }, [resuelto, retoRegistrado, onCompletarNivel]);

  // Dividimos el texto cifrado en palabras para que no se rompan mal en líneas
  const palabrasCifradas = cifradoData.textoCifrado.split(' ');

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
          <h2 className="font-bold text-lg text-slate-800">Criptograma</h2>
          <EtiquetaNivel nivel={nivelActual} dificultad={null} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => setAsignaciones({})}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Selector de frase */}
      <div className="w-full flex items-center justify-between gap-2 mb-5">
        <span className="text-xs font-semibold text-slate-600">{fraseActual.categoria}</span>

        <button
          onClick={() => setMostrarPista(!mostrarPista)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          {mostrarPista ? 'Ocultar pista' : 'Pista'}
        </button>
      </div>

      {mostrarPista && (
        <div className="w-full mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 font-medium">
          <strong>Pista:</strong> {cifradoData.pista}.
        </div>
      )}

      {resuelto && (
        <div className="w-full p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> Mensaje descifrado
          </div>
          <p className="text-sm text-emerald-900 font-semibold mb-1">
            «{fraseActual.texto}»
          </p>
          <p className="text-xs text-emerald-700 mb-4">— {fraseActual.autor}</p>
          <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} />
        </div>
      )}

      {/* Tablero cifrado */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-2xs">
        <p className="text-xs text-slate-500 mb-4 text-center">
          Toca una letra cifrada y luego elige en el teclado inferior qué letra real representa. Las letras iguales comparten clave.
        </p>

        <div className="flex flex-wrap justify-center gap-x-5 gap-y-4">
          {palabrasCifradas.map((palabra, pIdx) => {
            return (
              <div key={pIdx} className="flex flex-wrap justify-center gap-1">
                {[...palabra].map((chCifrado, lIdx) => {
                  const esLetra = /[A-ZÑ]/.test(chCifrado);
                  if (!esLetra) {
                    return (
                      <span key={lIdx} className="self-end font-bold text-slate-500 px-0.5">
                        {chCifrado}
                      </span>
                    );
                  }

                  const estaActiva = letraCifradaActiva === chCifrado;
                  const letraPropuesta = asignaciones[chCifrado] || '';

                  return (
                    <button
                      key={lIdx}
                      onClick={() => setLetraCifradaActiva(chCifrado)}
                      className={`w-8 sm:w-9 h-12 rounded-lg border-2 flex flex-col items-center justify-between py-1 transition-colors cursor-pointer select-none ${
                        estaActiva
                          ? 'border-amber-500 bg-amber-50 shadow-xs'
                          : letraPropuesta
                            ? 'border-slate-300 bg-slate-50'
                            : 'border-slate-200 bg-white hover:border-slate-400'
                      }`}
                    >
                      <span className="font-black text-sm sm:text-base text-slate-900 leading-none">
                        {letraPropuesta || '·'}
                      </span>
                      <span className="text-xs font-bold text-slate-400 leading-none border-t border-slate-200 w-full pt-0.5 text-center">
                        {chCifrado}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Teclado para asignar letra real */}
      {!resuelto && (
        <div className="w-full max-w-xl flex flex-col items-center gap-2 select-none">
          <div className="text-xs font-semibold text-slate-600">
            Asignando a la clave <strong className="text-amber-700">{letraCifradaActiva || '-'}</strong>:
          </div>

          <div className="flex flex-wrap justify-center gap-1.5">
            {LETRAS_ABC.map(letra => {
              const yaUsada = Object.values(asignaciones).includes(letra);
              const esActual = asignaciones[letraCifradaActiva] === letra;
              return (
                <button
                  key={letra}
                  onClick={() => asignarLetraReal(letra)}
                  className={`w-9 h-10 rounded-lg font-extrabold text-sm border transition-colors cursor-pointer ${
                    esActual
                      ? 'bg-amber-500 text-[#2b1d14] border-amber-600'
                      : yaUsada
                        ? 'bg-slate-200 text-slate-500 border-slate-300'
                        : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-300'
                  }`}
                >
                  {letra}
                </button>
              );
            })}
            <button
              onClick={() => asignarLetraReal('')}
              className="px-3 h-10 rounded-lg font-bold text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer"
            >
              Borrar clave
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
