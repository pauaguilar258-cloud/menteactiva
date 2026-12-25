import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, HelpCircle, Sparkles } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, BotonReintentar, escribiendoEnCampo } from './comunes';
import { TODAS_LAS_PALABRAS } from '../data/banco';
import { elegirPorNivel } from '../utils/azar';

const PALABRAS = TODAS_LAS_PALABRAS.filter((item) => item.palabra.length === 5);

const FILAS_TECLADO = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
  ['ENVIAR', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BORRAR']
];

export default function PalabraSecreta({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onPerder, onSiguienteNivel }) {
  // Si se pierde, el siguiente intento usa otra palabra para no jugar sobre seguro.
  const [vuelta, setVuelta] = useState(0);
  const objetivo = elegirPorNivel(
    PALABRAS,
    nivelActual + vuelta * 251,
    esRetoDiario,
    semillaNivel + vuelta * 251
  );
  const [intentos, setIntentos] = useState([]);
  const [actual, setActual] = useState('');
  const [estadoJuego, setEstadoJuego] = useState('jugando');
  const [mensaje, setMensaje] = useState('');
  const [mostrarPista, setMostrarPista] = useState(false);

  const reiniciarJuego = () => {
    setVuelta((v) => v + 1);
    setIntentos([]);
    setActual('');
    setEstadoJuego('jugando');
    setMensaje('');
    setMostrarPista(false);
  };

  const mostrarAviso = (texto) => {
    setMensaje(texto);
    setTimeout(() => setMensaje(''), 2000);
  };

  const procesarTecla = useCallback((tecla) => {
    if (estadoJuego !== 'jugando') return;

    if (tecla === 'BORRAR' || tecla === 'BACKSPACE') {
      setActual(prev => prev.slice(0, -1));
      return;
    }

    if (tecla === 'ENVIAR' || tecla === 'ENTER') {
      if (actual.length !== 5) {
        mostrarAviso('La palabra debe tener 5 letras');
        return;
      }

      const nuevosIntentos = [...intentos, actual];
      setIntentos(nuevosIntentos);
      setActual('');

      if (actual === objetivo.palabra) {
        setEstadoJuego('ganado');
        if (typeof onCompletarNivel === 'function') {
          onCompletarNivel();
        }
      } else if (nuevosIntentos.length >= 6) {
        setEstadoJuego('perdido');
        onPerder?.();
      }
      return;
    }

    if (/^[A-ZÑ]$/.test(tecla) && actual.length < 5) {
      setActual(prev => prev + tecla);
    }
  }, [actual, estadoJuego, intentos, objetivo.palabra, onCompletarNivel, onPerder]);

  useEffect(() => {
    const manejarTecladoFisico = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || escribiendoEnCampo(e)) return;
      if (e.key === 'Enter') e.preventDefault();
      procesarTecla(e.key.toUpperCase());
    };
    window.addEventListener('keydown', manejarTecladoFisico);
    return () => window.removeEventListener('keydown', manejarTecladoFisico);
  }, [procesarTecla]);

  const evaluarFila = (palabraIntento) => {
    const resultado = Array(5).fill('ausente');
    const letrasObjetivo = objetivo.palabra.split('');
    const usadas = Array(5).fill(false);

    for (let i = 0; i < 5; i++) {
      if (palabraIntento[i] === letrasObjetivo[i]) {
        resultado[i] = 'correcta';
        usadas[i] = true;
      }
    }

    for (let i = 0; i < 5; i++) {
      if (resultado[i] === 'correcta') continue;
      const idx = letrasObjetivo.findIndex((l, j) => l === palabraIntento[i] && !usadas[j]);
      if (idx !== -1) {
        resultado[i] = 'presente';
        usadas[idx] = true;
      }
    }
    return resultado;
  };

  const estadoTeclas = {};
  intentos.forEach((palabra) => {
    const evalFila = evaluarFila(palabra);
    palabra.split('').forEach((letra, i) => {
      const actualEstado = estadoTeclas[letra];
      if (evalFila[i] === 'correcta') estadoTeclas[letra] = 'correcta';
      else if (evalFila[i] === 'presente' && actualEstado !== 'correcta') estadoTeclas[letra] = 'presente';
      else if (!actualEstado) estadoTeclas[letra] = 'ausente';
    });
  });

  const estilosCelda = {
    correcta: 'bg-emerald-600 border-emerald-600 text-white',
    presente: 'bg-amber-500 border-amber-500 text-white',
    ausente: 'bg-slate-600 border-slate-600 text-white',
    vacia: 'bg-white border-slate-300 text-slate-800',
    activa: 'bg-white border-indigo-500 text-slate-900'
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6 flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Palabra Secreta</h2>
          <EtiquetaNivel nivel={nivelActual} dificultad={null} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => setMostrarPista(!mostrarPista)}
          className="flex items-center gap-1 text-amber-600 hover:text-amber-700 text-sm font-medium cursor-pointer"
        >
          <HelpCircle className="w-5 h-5" /> Pista
        </button>
      </div>

      <p className="mb-4 text-sm text-slate-600">Tema: <strong>{objetivo.categoria}</strong></p>

      {mostrarPista && (
        <div className="w-full mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900">
          <strong>Pista:</strong> {objetivo.pista}
        </div>
      )}

      {mensaje && (
        <div className="mb-3 px-4 py-1.5 bg-slate-800 text-white text-sm font-medium rounded-full shadow">
          {mensaje}
        </div>
      )}

      <div className="grid grid-rows-6 gap-2 mb-6">
        {Array.from({ length: 6 }).map((_, filaIdx) => {
          const esIntentoPasado = filaIdx < intentos.length;
          const esFilaActual = filaIdx === intentos.length && estadoJuego === 'jugando';
          const palabraFila = esIntentoPasado ? intentos[filaIdx] : esFilaActual ? actual : '';
          const evaluacion = esIntentoPasado ? evaluarFila(palabraFila) : null;

          return (
            <div key={filaIdx} className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((__, colIdx) => {
                const letra = palabraFila[colIdx] || '';
                let estilo = estilosCelda.vacia;
                if (esIntentoPasado) estilo = estilosCelda[evaluacion[colIdx]];
                else if (letra) estilo = estilosCelda.activa;

                return (
                  <div
                    key={colIdx}
                    className={`w-13 h-13 sm:w-14 sm:h-14 border-2 rounded-lg flex items-center justify-center text-2xl font-bold transition-colors ${estilo}`}
                  >
                    {letra}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {estadoJuego !== 'jugando' && (
        <div className={`w-full p-4 rounded-2xl mb-6 text-center border ${
          estadoJuego === 'ganado' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
        }`}>
          <div className="flex items-center justify-center gap-2 font-bold text-lg mb-1 text-slate-800">
            <Sparkles className="w-5 h-5 text-amber-500" />
            {estadoJuego === 'ganado' ? 'Excelente trabajo' : `La palabra era: ${objetivo.palabra}`}
          </div>
          <p className="text-sm text-slate-700 mb-4">
            <strong>{objetivo.palabra} ({objetivo.categoria}):</strong> {objetivo.pista}
          </p>
          {estadoJuego === 'ganado' ? <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} /> : <BotonReintentar onClick={reiniciarJuego} texto="Probar otra palabra" />}
        </div>
      )}

      <div className="w-full flex flex-col gap-1.5 select-none">
        {FILAS_TECLADO.map((fila, idx) => (
          <div key={idx} className="flex justify-center gap-1">
            {fila.map((tecla) => {
              const esEspecial = tecla.length > 1;
              const estado = estadoTeclas[tecla];
              let colorTecla = 'bg-slate-200 hover:bg-slate-300 text-slate-800';
              if (estado === 'correcta') colorTecla = 'bg-emerald-600 text-white';
              else if (estado === 'presente') colorTecla = 'bg-amber-500 text-white';
              else if (estado === 'ausente') colorTecla = 'bg-slate-500 text-white';

              return (
                <button
                  key={tecla}
                  onClick={() => procesarTecla(tecla)}
                  className={`${esEspecial ? 'px-2.5 text-xs' : 'flex-1 max-w-9 text-sm'} h-12 rounded-lg font-bold transition-colors cursor-pointer ${colorTecla}`}
                >
                  {tecla === 'BORRAR' ? '⌫' : tecla}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
