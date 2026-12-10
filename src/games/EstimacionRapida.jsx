import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Flame, Trophy, Sparkles, Scale } from 'lucide-react';

const DUELOS_ESTIMACION = [
  {
    id: 1,
    pregunta: '¿Qué estructura es más alta?',
    unidad: 'metros',
    opcionA: { nombre: 'Torre Eiffel', valor: 330, detalle: 'Con su antena en París.' },
    opcionB: { nombre: 'Gran Pirámide de Guiza', valor: 138, detalle: 'Altura actual aproximada tras siglos de erosión.' }
  },
  {
    id: 2,
    pregunta: '¿Qué planeta tarda más años terrestres en dar una vuelta completa al Sol?',
    unidad: 'años terrestres',
    opcionA: { nombre: 'Saturno', valor: 29.5, detalle: 'Órbita media de unos 29,5 años.' },
    opcionB: { nombre: 'Urano', valor: 84, detalle: 'Completa una órbita cada 84 años terrestres.' }
  },
  {
    id: 3,
    pregunta: '¿Qué océano tiene mayor superficie media?',
    unidad: 'millones de km²',
    opcionA: { nombre: 'Océano Índico', valor: 70.6, detalle: 'Aproximadamente 70,6 millones de km².' },
    opcionB: { nombre: 'Océano Atlántico', valor: 106.5, detalle: 'Aproximadamente 106,5 millones de km².' }
  },
  {
    id: 4,
    pregunta: '¿Qué acontecimiento ocurrió más lejos en el pasado?',
    unidad: 'año (negativo = a. C.)',
    opcionA: { nombre: 'Invención de la escritura cuneiforme', valor: -3200, detalle: 'Hacia el 3200 a. C. en Mesopotamia.' },
    opcionB: { nombre: 'Construcción de Stonehenge (fase principal)', valor: -2500, detalle: 'En torno al 2500 a. C. en el sur de Inglaterra.' },
    menorEsMasAntiguo: true
  },
  {
    id: 5,
    pregunta: '¿Qué montaña tiene mayor altitud sobre el nivel del mar?',
    unidad: 'metros',
    opcionA: { nombre: 'Mont Blanc', valor: 4806, detalle: 'Cima más alta de los Alpes.' },
    opcionB: { nombre: 'Kilimanjaro', valor: 5895, detalle: 'Pico Uhuru en Tanzania, el más alto de África.' }
  },
  {
    id: 6,
    pregunta: '¿Qué distancia es mayor?',
    unidad: 'kilómetros',
    opcionA: { nombre: 'Circunferencia ecuatorial de la Tierra', valor: 40075, detalle: 'Unos 40.075 km alrededor del ecuador.' },
    opcionB: { nombre: 'Distancia media de la Tierra a la Luna', valor: 384400, detalle: 'Unos 384.400 km de distancia media.' }
  },
  {
    id: 7,
    pregunta: '¿Qué obra literaria es anterior?',
    unidad: 'año de publicación',
    opcionA: { nombre: 'Don Quijote de la Mancha (1.ª parte)', valor: 1605, detalle: 'Publicada en 1605 por Miguel de Cervantes.' },
    opcionB: { nombre: 'La Celestina (edición impresa conocida más antigua)', valor: 1499, detalle: 'Impresa en Burgos en 1499.' },
    menorEsMasAntiguo: true
  },
  {
    id: 8,
    pregunta: '¿Qué animal terrestre alcanza mayor peso adulto?',
    unidad: 'toneladas',
    opcionA: { nombre: 'Elefante africano de sabana', valor: 6, detalle: 'Los machos adultos suelen rondar las 5–7 toneladas.' },
    opcionB: { nombre: 'Rinoceronte blanco', valor: 2.3, detalle: 'Suele situarse entre 1,8 y 2,5 toneladas.' }
  }
];

function formatearValor(valor, unidad) {
  if (unidad === 'año (negativo = a. C.)') {
    return valor < 0 ? `${Math.abs(valor)} a. C.` : `${valor} d. C.`;
  }
  return `${valor.toLocaleString('es-ES')} ${unidad}`;
}

export default function EstimacionRapida({ alVolver, onCompletarNivel }) {
  const [orden, setOrden] = useState([]);
  const [indiceRonda, setIndiceRonda] = useState(0);
  const [eleccion, setEleccion] = useState(null); // 'A' | 'B' | null
  const [racha, setRacha] = useState(0);
  const [mejorRacha, setMejorRacha] = useState(0);
  const [rondaRegistrada, setRondaRegistrada] = useState(false);

  const iniciarPartida = useCallback(() => {
    const barajado = [...DUELOS_ESTIMACION].sort(() => Math.random() - 0.5);
    setOrden(barajado);
    setIndiceRonda(0);
    setEleccion(null);
    setRacha(0);
    setRondaRegistrada(false);
  }, []);

  useEffect(() => {
    iniciarPartida();
  }, [iniciarPartida]);

  const terminado = orden.length > 0 && indiceRonda >= orden.length;

  useEffect(() => {
    if (terminado && !rondaRegistrada) {
      setRondaRegistrada(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel();
      }
    }
  }, [terminado, rondaRegistrada, onCompletarNivel]);

  if (orden.length === 0) return null;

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
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-900">
            Sentido Cuantitativo
          </span>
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
            <Trophy className="w-6 h-6 text-amber-500" /> ¡Ronda de estimaciones completada!
          </div>
          <p className="text-sm text-emerald-900 mb-5">
            Tu mejor racha en esta sesión ha sido de <strong>{mejorRacha}</strong> aciertos seguidos.
          </p>
          <button
            onClick={iniciarPartida}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-lime-600 hover:bg-lime-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Jugar de nuevo
          </button>
        </div>
      ) : (
        <>
          <div className="w-full text-center mb-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-700 mb-1">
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
                  className={`p-5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between min-h-36 ${estiloTarjeta} ${
                    revelada ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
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
                      <p className="text-xs text-slate-600 mt-0.5">{data.detalle}</p>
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
                  ? '¡Buen cálculo mental! Has acertado.'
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
