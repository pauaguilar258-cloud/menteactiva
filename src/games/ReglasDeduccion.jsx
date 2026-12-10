import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, CheckCircle2, Trophy, Sparkles, ListChecks } from 'lucide-react';

const PUZLES_DEDUCCION = [
  {
    id: 1,
    titulo: 'Los 4 Proyectos',
    sujetos: ['Ana', 'Bruno', 'Clara', 'David'],
    atributos: ['Botánica', 'Cartografía', 'Astronomía', 'Lingüística'],
    pistas: [
      'Ana no estudia Astronomía ni Lingüística.',
      'El proyecto de Cartografía es de Bruno o de Clara.',
      'David no hace Botánica ni Cartografía.',
      'Clara no estudia Astronomía.'
    ],
    // Solución:
    // Ana -> Botánica
    // Bruno -> Cartografía
    // Clara -> Lingüística
    // David -> Astronomía
    solucion: {
      Ana: 'Botánica',
      Bruno: 'Cartografía',
      Clara: 'Lingüística',
      David: 'Astronomía'
    }
  },
  {
    id: 2,
    titulo: 'Las 4 Expediciones',
    sujetos: ['Norte', 'Sur', 'Este', 'Oeste'],
    atributos: ['Glaciar', 'Volcán', 'Cañón', 'Archipiélago'],
    pistas: [
      'La ruta Norte no va al Glaciar ni al Volcán.',
      'El Archipiélago corresponde al Este o al Oeste.',
      'Sur no visita el Glaciar ni el Archipiélago.',
      'Oeste no va al Archipiélago.'
    ],
    // Solución:
    // Norte -> Cañón
    // Sur -> Volcán
    // Este -> Archipiélago
    // Oeste -> Glaciar
    solucion: {
      Norte: 'Cañón',
      Sur: 'Volcán',
      Este: 'Archipiélago',
      Oeste: 'Glaciar'
    }
  },
  {
    id: 3,
    titulo: 'Los 4 Idiomas',
    sujetos: ['Elena', 'Hugo', 'Inés', 'Jordi'],
    atributos: ['Griego', 'Latín', 'Sánscrito', 'Arameo'],
    pistas: [
      'Elena no traduce Griego ni Sánscrito.',
      'El Latín lo trabaja Hugo o Inés.',
      'Jordi no estudia Latín ni Arameo.',
      'Inés no traduce Latín.'
    ],
    // Solución:
    // Elena -> Arameo
    // Hugo -> Latín
    // Inés -> Sánscrito
    // Jordi -> Griego
    solucion: {
      Elena: 'Arameo',
      Hugo: 'Latín',
      Inés: 'Sánscrito',
      Jordi: 'Griego'
    }
  }
];

export default function ReglasDeduccion({ alVolver }) {
  const [indicePuzle, setIndicePuzle] = useState(0);
  const puzle = PUZLES_DEDUCCION[indicePuzle];

  const [asignaciones, setAsignaciones] = useState({});
  const [comprobado, setComprobado] = useState(false);

  const reiniciar = useCallback((idx = indicePuzle) => {
    setAsignaciones({});
    setComprobado(false);
  }, [indicePuzle]);

  useEffect(() => {
    reiniciar(indicePuzle);
  }, [indicePuzle, reiniciar]);

  const seleccionarAtributo = (sujeto, atributo) => {
    setComprobado(false);
    setAsignaciones(prev => {
      const copia = { ...prev };
      // Si otro sujeto tenía ese atributo, lo liberamos para evitar duplicados
      Object.keys(copia).forEach(k => {
        if (copia[k] === atributo && k !== sujeto) {
          delete copia[k];
        }
      });
      if (copia[sujeto] === atributo) {
        delete copia[sujeto];
      } else {
        copia[sujeto] = atributo;
      }
      return copia;
    });
  };

  const todoCorrecto = puzle.sujetos.every(s => asignaciones[s] === puzle.solucion[s]);
  const completo = Object.keys(asignaciones).length === puzle.sujetos.length;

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
          <h2 className="font-bold text-lg text-slate-800">Reglas y Deducción</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
            {puzle.titulo}
          </span>
        </div>
        <button
          onClick={() => reiniciar(indicePuzle)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Selector de puzle */}
      <div className="w-full flex gap-1 bg-slate-200/80 p-1 rounded-xl mb-5 self-start w-fit">
        {PUZLES_DEDUCCION.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => setIndicePuzle(idx)}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              indicePuzle === idx
                ? 'bg-white text-indigo-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Reto {idx + 1}
          </button>
        ))}
      </div>

      {comprobado && todoCorrecto && (
        <div className="w-full p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Deducción impecable!
          </div>
          <p className="text-xs text-emerald-800 mb-4">
            Has resuelto todas las relaciones cruzando las pistas.
          </p>
          <button
            onClick={() => setIndicePuzle((indicePuzle + 1) % PUZLES_DEDUCCION.length)}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Siguiente deducción
          </button>
        </div>
      )}

      {comprobado && !todoCorrecto && (
        <div className="w-full p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-center mb-5 text-xs sm:text-sm font-bold text-rose-800">
          Hay alguna asignación que contradice las pistas. Revisa las condiciones y ajusta.
        </div>
      )}

      {/* Pistas */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-2xs">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-2.5">
          <ListChecks className="w-4 h-4" /> Pistas lógicas
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc list-inside">
          {puzle.pistas.map((pista, i) => (
            <li key={i}>{pista}</li>
          ))}
        </ul>
      </div>

      {/* Asignación por sujeto */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {puzle.sujetos.map((sujeto) => {
          const elegido = asignaciones[sujeto];
          const esCorrecto = comprobado && elegido === puzle.solucion[sujeto];
          const esError = comprobado && elegido && elegido !== puzle.solucion[sujeto];

          return (
            <div
              key={sujeto}
              className={`bg-white border-2 rounded-2xl p-4 transition-colors ${
                esCorrecto
                  ? 'border-emerald-400'
                  : esError
                    ? 'border-rose-400'
                    : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-base text-slate-900">{sujeto}</h3>
                <span className="text-xs font-bold text-indigo-700">
                  {elegido || 'Sin asignar'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {puzle.atributos.map((attr) => {
                  const seleccionadoAqui = elegido === attr;
                  const usadoEnOtro = Object.entries(asignaciones).some(
                    ([k, v]) => k !== sujeto && v === attr
                  );

                  return (
                    <button
                      key={attr}
                      onClick={() => seleccionarAtributo(sujeto, attr)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        seleccionadoAqui
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : usadoEnOtro
                            ? 'bg-slate-100 text-slate-400 border-slate-200'
                            : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {attr}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => setComprobado(true)}
        disabled={!completo}
        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-colors ${
          completo
            ? 'bg-slate-900 hover:bg-indigo-600 text-white cursor-pointer'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
        }`}
      >
        <CheckCircle2 className="w-4 h-4" /> Comprobar deducción
      </button>
    </div>
  );
}
