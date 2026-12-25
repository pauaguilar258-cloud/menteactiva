import { useState, useEffect } from 'react';
import { ArrowLeft, RotateCcw, Flame, Trophy, Scale } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, BotonReintentar } from './comunes';
import { MAGNITUDES } from '../data/magnitudes';
import { dificultadDeNivel } from '../utils/azar';
import { generarEstimaciones } from '../utils/generadores';

const ACIERTOS_MINIMOS = 5;

function formatearValor(valor, unidad) {
  if (unidad === 'año') {
    return valor < 0 ? `${Math.abs(valor)} a. C.` : `Año ${valor}`;
  }
  return `${valor.toLocaleString('es-ES')} ${unidad}`;
}

export default function EstimacionRapida({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onPerder, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const [orden] = useState(() => generarEstimaciones(MAGNITUDES, semillaNivel, dificultad));
  const [indiceRonda, setIndiceRonda] = useState(0);
  const [eleccion, setEleccion] = useState(null); // 'A' | 'B' | null
  const [racha, setRacha] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [mejorRacha, setMejorRacha] = useState(0);
  const [rondaRegistrada, setRondaRegistrada] = useState(false);

  const iniciarPartida = () => {
    setIndiceRonda(0);
    setEleccion(null);
    setRacha(0);
    setAciertos(0);
    setRondaRegistrada(false);
  };

  const terminado = indiceRonda >= orden.length;
  const superado = aciertos >= ACIERTOS_MINIMOS;

  useEffect(() => {
    if (terminado && !rondaRegistrada) {
      setRondaRegistrada(true);
      if (superado) onCompletarNivel?.();
      else onPerder?.();
    }
  }, [terminado, superado, rondaRegistrada, onCompletarNivel, onPerder]);

  const duelo = orden[indiceRonda % orden.length];

  const determinarGanadora = (item) => {
    if (item.menorEsMasAntiguo) {
      return item.opcionA.valor < item.opcionB.valor ? 'A' : 'B';
    }
    return item.opcionA.valor >= item.opcionB.valor ? 'A' : 'B';
  };

  const ganadora = duelo ? determinarGanadora(duelo) : null;

  const elegirOpcion = (lado) => {
    if (eleccion !== null || terminado) return;
    setEleccion(lado);
    if (lado === ganadora) {
      setAciertos((n) => n + 1);
      setRacha(prev => {
        const nueva = prev + 1;
        setMejorRacha(m => Math.max(m, nueva));
        return nueva;
      });
    } else {
      setRacha(0);
    }
  };

  const siguienteRonda = () => {
    setEleccion(null);
    setIndiceRonda(prev => prev + 1);
  };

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
          <h2 className="font-bold text-lg text-slate-800">Estimación Rápida</h2>
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={iniciarPartida}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Marcador de ronda y rachas */}
      <div className="w-full flex items-center justify-between gap-2 mb-6 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-700">
        <span>
          Ronda: {Math.min(indiceRonda + 1, orden.length)} / {orden.length}
        </span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Flame className={`w-4 h-4 ${racha > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
            Racha: {racha}
          </span>
          <span className="text-slate-400">•</span>
          <span>Máxima: {mejorRacha}</span>
        </div>
      </div>

      {terminado ? (
        <div className="w-full p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
          <div className="flex items-center justify-center gap-2 font-extrabold text-xl text-emerald-950 mb-2">
            <Trophy className="w-6 h-6 text-amber-500" /> {superado ? 'Ronda superada' : 'Casi lo tienes'}
          </div>
          <p className="text-sm text-emerald-900 mb-5">
            Has acertado <strong>{aciertos}</strong> de {orden.length}. Hacen falta {ACIERTOS_MINIMOS} para superar el nivel.
          </p>
          {superado ? <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} /> : <BotonReintentar onClick={iniciarPartida} texto="Intentarlo otra vez" />}
        </div>
      ) : (
        <>
          <div className="w-full text-center mb-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-700 mb-1">
              <Scale className="w-4 h-4" /> Compara sin calculadora
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {duelo.pregunta}
            </h3>
          </div>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            {[
              { clave: 'A', data: duelo.opcionA },
              { clave: 'B', data: duelo.opcionB }
            ].map(({ clave, data }) => {
              const revelada = eleccion !== null;
              const esLaGanadora = ganadora === clave;
              const fueElegida = eleccion === clave;

              let estiloTarjeta = 'bg-white border-slate-200 hover:border-lime-500 hover:shadow-sm';
              if (revelada) {
                if (esLaGanadora) {
                  estiloTarjeta = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200';
                } else if (fueElegida) {
                  estiloTarjeta = 'bg-rose-50 border-rose-400';
                } else {
                  estiloTarjeta = 'bg-slate-50 border-slate-200 opacity-75';
                }
              }

              return (
                <button
                  key={clave}
                  onClick={() => elegirOpcion(clave)}
                  disabled={revelada}
                  className={`p-5 rounded-2xl border-2 text-left transition-colors flex flex-col justify-between min-h-36 ${estiloTarjeta} ${
                    revelada ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div>
                    <span className="text-xs font-black text-slate-400">
                      Opción {clave}
                    </span>
                    <h4 className="text-lg font-extrabold text-slate-900 mt-1 leading-snug">
                      {data.nombre}
                    </h4>
                  </div>

                  {revelada && (
                    <div className="mt-4 pt-3 border-t border-slate-200/80">
                      <div className="text-base font-black text-slate-900">
                        {formatearValor(data.valor, duelo.unidad)}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {eleccion !== null && (
            <div className="w-full flex flex-col items-center">
              <p className="text-sm font-bold text-slate-800 mb-3">
                {eleccion === ganadora
                  ? 'Buen cálculo, has acertado.'
                  : `La opción correcta era la ${ganadora} (${duelo[ganadora === 'A' ? 'opcionA' : 'opcionB'].nombre}).`}
              </p>
              <button
                onClick={siguienteRonda}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-lime-600 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Siguiente comparación
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
