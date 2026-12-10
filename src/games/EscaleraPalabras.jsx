import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, CornerDownLeft, Delete, Trophy, Sparkles, Lightbulb } from 'lucide-react';

const RETOS_ESCALERA = [
  {
    id: 1,
    titulo: 'De la casa a la roca',
    inicio: 'CASA',
    meta: 'ROCA',
    minPasos: 3,
    diccionario: [
      'CASA', 'COSA', 'ROSA', 'ROCA',
      'MASA', 'PASO', 'POSA', 'ROSO', 'LOCA', 'POCA', 'TOCA', 'BOCA'
    ],
    pista: 'Sigue CASA → COSA → ROSA → ROCA (cambiando una letra cada vez).'
  },
  {
    id: 2,
    titulo: 'Del gato a la sala',
    inicio: 'GATO',
    meta: 'SALA',
    minPasos: 4,
    diccionario: [
      'GATO', 'PATO', 'PALO', 'PALA', 'SALA',
      'RATO', 'MATO', 'DATO', 'SOLA', 'MALA', 'CALA', 'BALA'
    ],
    pista: 'Empieza por PATO, luego PALO, después PALA y termina en SALA.'
  },
  {
    id: 3,
    titulo: 'De la mara a la mesa',
    inicio: 'MARA',
    meta: 'MESA',
    minPasos: 2,
    diccionario: [
      'MARA', 'MASA', 'MESA',
      'CARA', 'RAMA', 'CAMA', 'META', 'PETO', 'PESO'
    ],
    pista: 'Cambia la R por S (MASA) y luego la A por E (MESA).'
  },
  {
    id: 4,
    titulo: 'De la luna a la duna',
    inicio: 'LUNA',
    meta: 'DUNA',
    minPasos: 3,
    diccionario: [
      'LUNA', 'LONA', 'DONA', 'DUNA',
      'LUPA', 'LUVA', 'DUDA', 'RUTA'
    ],
    pista: 'Prueba LUNA → LONA → DONA → DUNA.'
  }
];

function esCambioDeUnaLetra(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diferencias = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diferencias += 1;
    }
  }
  return diferencias === 1;
}

export default function EscaleraPalabras({ alVolver, onCompletarNivel }) {
  const [indiceReto, setIndiceReto] = useState(0);
  const reto = RETOS_ESCALERA[indiceReto];

  const [cadena, setCadena] = useState([reto.inicio]);
  const [entrada, setEntrada] = useState('');
  const [aviso, setAviso] = useState('');
  const [mostrarPista, setMostrarPista] = useState(false);
  const [retoRegistrado, setRetoRegistrado] = useState(false);

  const reiniciar = useCallback((idx = indiceReto) => {
    setCadena([RETOS_ESCALERA[idx].inicio]);
    setEntrada('');
    setAviso('');
    setMostrarPista(false);
    setRetoRegistrado(false);
  }, [indiceReto]);

  useEffect(() => {
    reiniciar(indiceReto);
  }, [indiceReto, reiniciar]);

  const palabraActual = cadena[cadena.length - 1];
  const completado = palabraActual === reto.meta;
  const diccionarioSet = new Set([...reto.diccionario, reto.inicio, reto.meta]);

  useEffect(() => {
    if (completado && !retoRegistrado) {
      setRetoRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(indiceReto + 1);
      }
    }
  }, [completado, retoRegistrado, onCompletarNivel, indiceReto]);

  const enviarPalabra = useCallback(() => {
    if (completado) return;
    const candidata = entrada.trim().toUpperCase();
    setEntrada('');

    if (candidata.length !== reto.inicio.length) {
      setAviso(`Debe tener ${reto.inicio.length} letras`);
      return;
    }
    if (!esCambioDeUnaLetra(palabraActual, candidata)) {
      setAviso(`Solo puede cambiar 1 letra respecto a ${palabraActual}`);
      return;
    }
    if (cadena.includes(candidata)) {
      setAviso('Ya usaste esa palabra en esta escalera');
      return;
    }
    if (!diccionarioSet.has(candidata)) {
      setAviso('Palabra no incluida en el vocabulario de este reto');
      return;
    }

    setAviso('');
    setCadena((prev) => [...prev, candidata]);
  }, [completado, entrada, reto, palabraActual, cadena, diccionarioSet]);

  const manejarKeyDownEntrada = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      enviarPalabra();
    }
  };

  const pasosDados = cadena.length - 1;

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          type="button"
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Escalera de Palabras</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
            {reto.titulo}
          </span>
        </div>
        <button
          type="button"
          onClick={() => reiniciar(indiceReto)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      <div className="w-full flex items-center justify-between gap-2 mb-5">
        <div className="flex flex-wrap gap-1 bg-slate-200/80 p-1 rounded-xl">
          {RETOS_ESCALERA.map((item, idx) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setIndiceReto(idx)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                indiceReto === idx
                  ? 'bg-white text-cyan-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reto {idx + 1}
            </button>
          ))}
        </div>

        <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
          Pasos: {pasosDados}
        </span>
      </div>

      <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 mb-5 shadow-2xs flex items-center justify-around text-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Inicio
          </span>
          <span className="text-2xl font-black tracking-widest text-slate-800">
            {reto.inicio}
          </span>
        </div>
        <div className="text-slate-400 font-black text-xl">→</div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 block">
            Objetivo
          </span>
          <span className="text-2xl font-black tracking-widest text-cyan-700">
            {reto.meta}
          </span>
        </div>
      </div>

      {completado && (
        <div className="w-full p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Meta alcanzada en {pasosDados} pasos!
          </div>
          <p className="text-xs text-emerald-800 mb-4">
            Ruta óptima estimada: {reto.minPasos} pasos.
          </p>
          <button
            type="button"
            onClick={() => setIndiceReto((indiceReto + 1) % RETOS_ESCALERA.length)}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Siguiente escalera
          </button>
        </div>
      )}

      <div className="w-full flex flex-col items-center gap-2 mb-5">
        {cadena.map((pal, idx) => (
          <div
            key={`${pal}-${idx}`}
            className={`px-6 py-2 rounded-xl border font-black tracking-widest text-lg ${
              pal === reto.meta
                ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                : idx === 0
                  ? 'bg-slate-100 border-slate-300 text-slate-800'
                  : 'bg-white border-cyan-200 text-slate-900'
            }`}
          >
            {pal}
          </div>
        ))}
      </div>

      {aviso && (
        <p className="text-xs font-bold text-rose-600 mb-3 text-center">{aviso}</p>
      )}

      {!completado && (
        <div className="w-full max-w-xs flex gap-2 mb-4">
          <input
            type="text"
            maxLength={reto.inicio.length}
            value={entrada}
            onChange={(e) => setEntrada(e.target.value.toUpperCase())}
            onKeyDown={manejarKeyDownEntrada}
            placeholder={`Siguiente (${reto.inicio.length} letras)`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-black tracking-widest uppercase text-center focus:outline-none focus:border-cyan-500"
          />
          <button
            type="button"
            onClick={() => setEntrada((prev) => prev.slice(0, -1))}
            className="px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            title="Borrar última letra"
          >
            <Delete className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={enviarPalabra}
            className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm cursor-pointer flex items-center gap-1"
          >
            <CornerDownLeft className="w-4 h-4" /> Ir
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMostrarPista(!mostrarPista)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-cyan-700 cursor-pointer"
      >
        <Lightbulb className="w-3.5 h-3.5" />
        {mostrarPista ? 'Ocultar pista' : 'Necesito una pista'}
      </button>

      {mostrarPista && (
        <p className="mt-2 text-xs text-cyan-950 bg-cyan-50 border border-cyan-200 px-4 py-2.5 rounded-xl text-center">
          {reto.pista}
        </p>
      )}
    </div>
  );
}