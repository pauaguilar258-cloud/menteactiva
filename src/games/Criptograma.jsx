import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Lightbulb, Trophy, Sparkles, ChevronRight } from 'lucide-react';

const FRASES_CRIPTOGRAMA = [
  {
    id: 1,
    categoria: 'Filosofía',
    texto: 'EL CONOCIMIENTO ES PODER',
    autor: 'Francis Bacon',
    pista: 'La palabra más corta de dos letras al principio es EL.'
  },
  {
    id: 2,
    categoria: 'Ciencia',
    texto: 'LA IMAGINACION ES MAS IMPORTANTE QUE EL SABER',
    autor: 'Albert Einstein',
    pista: 'La palabra de dos letras al comienzo es LA y la de tres es MAS.'
  },
  {
    id: 3,
    categoria: 'Literatura',
    texto: 'SOLO SE QUE NO SE NADA',
    autor: 'Tradición socrática',
    pista: 'Observa la repetición de SE y NADA; la palabra de tres letras con vocales repetidas es SOLO.'
  },
  {
    id: 4,
    categoria: 'Lógica y Lenguaje',
    texto: 'DUDAR DE TODO ES UNA FORMA DE PENSAR',
    autor: 'Reflexión filosófica',
    pista: 'La palabra de dos letras seguida de TODO es DE.'
  }
];

const LETRAS_ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

function cifrarFrase(textoLimpio) {
  // Generamos una permutación desordenada del abecedario
  const barajada = [...LETRAS_ABC].sort(() => Math.random() - 0.5);
  const mapaCifrado = {}; // real -> cifrada

  LETRAS_ABC.forEach((letra, idx) => {
    let sustituta = barajada[idx];
    // Evitamos que una letra se cifre igual que ella misma
    if (sustituta === letra) {
      sustituta = barajada[(idx + 1) % barajada.length];
    }
    mapaCifrado[letra] = sustituta;
  });

  const textoCifrado = [...textoLimpio].map(ch => (mapaCifrado[ch] ? mapaCifrado[ch] : ch)).join('');
  return { textoCifrado, mapaCifrado };
}

export default function Criptograma({ alVolver, onCompletarNivel }) {
  const [indiceFrase, setIndiceFrase] = useState(0);
  const fraseActual = FRASES_CRIPTOGRAMA[indiceFrase];

  const [cifradoData, setCifradoData] = useState(() => cifrarFrase(fraseActual.texto));
  // asignaciones[letraCifrada] = letraRealPropuesta
  const [asignaciones, setAsignaciones] = useState({});
  const [letraCifradaActiva, setLetraCifradaActiva] = useState(null);
  const [mostrarPista, setMostrarPista] = useState(false);
  const [retoRegistrado, setRetoRegistrado] = useState(false);

  const iniciarReto = useCallback((idx = indiceFrase) => {
    const nueva = cifrarFrase(FRASES_CRIPTOGRAMA[idx].texto);
    setCifradoData(nueva);
    setAsignaciones({});
    setMostrarPista(false);
    setRetoRegistrado(false);

    // Seleccionar automáticamente la primera letra cifrada disponible
    const primera = [...nueva.textoCifrado].find(ch => /[A-ZÑ]/.test(ch)) || null;
    setLetraCifradaActiva(primera);
  }, [indiceFrase]);

  useEffect(() => {
    iniciarReto(indiceFrase);
  }, [indiceFrase, iniciarReto]);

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
      if (e.ctrlKey || e.metaKey || e.altKey) return;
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

  const resuelto = textoDescifrado === fraseActual.texto;

  useEffect(() => {
    if (resuelto && !retoRegistrado) {
      setRetoRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(indiceFrase + 1);
      }
    }
  }, [resuelto, retoRegistrado, onCompletarNivel, indiceFrase]);

  // Dividimos el texto cifrado en palabras para que no se rompan mal en líneas
  const palabrasCifradas = cifradoData.textoCifrado.split(' ');

  let cursorGlobal = 0;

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
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
            {fraseActual.categoria} • Sustitución
          </span>
        </div>
        <button
          onClick={() => iniciarReto(indiceFrase)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Selector de frase */}
      <div className="w-full flex items-center justify-between gap-2 mb-5">
        <div className="flex flex-wrap gap-1 bg-slate-200/80 p-1 rounded-xl">
          {FRASES_CRIPTOGRAMA.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setIndiceFrase(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                indiceFrase === idx
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reto {idx + 1}
            </button>
          ))}
        </div>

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
          <strong>Pista:</strong> {fraseActual.pista}
        </div>
      )}

      {resuelto && (
        <div className="w-full p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Mensaje descifrado!
          </div>
          <p className="text-sm text-emerald-900 font-semibold mb-1">
            «{fraseActual.texto}»
          </p>
          <p className="text-xs text-emerald-700 mb-4">— {fraseActual.autor}</p>
          <button
            onClick={() => setIndiceFrase((indiceFrase + 1) % FRASES_CRIPTOGRAMA.length)}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Siguiente criptograma <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tablero cifrado */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-2xs">
        <p className="text-xs text-slate-500 mb-4 text-center">
          Toca una letra cifrada y luego elige en el teclado inferior qué letra real representa. Las letras iguales comparten clave.
        </p>

        <div className="flex flex-wrap justify-center gap-x-5 gap-y-4">
          {palabrasCifradas.map((palabra, pIdx) => {
            const inicioPalabra = cursorGlobal;
            cursorGlobal += palabra.length + 1; // +1 por el espacio

            return (
              <div key={`${pIdx}-${inicioPalabra}`} className="flex gap-1">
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
                      className={`w-8 sm:w-9 h-12 rounded-lg border-2 flex flex-col items-center justify-between py-1 transition-all cursor-pointer select-none ${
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
                      <span className="text-[10px] font-bold text-slate-400 leading-none border-t border-slate-200 w-full pt-0.5 text-center">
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
                  className={`w-9 h-10 rounded-lg font-extrabold text-sm border transition-all cursor-pointer ${
                    esActual
                      ? 'bg-amber-500 text-slate-950 border-amber-600'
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
