import { useState } from 'react';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { NIVELES_POR_JUEGO } from '../utils/progreso.jsx';
import MiniaturaJuego from './MiniaturaJuego';

const POR_BLOQUE = 50;

export default function SelectorNiveles({ juego, completados, siguiente, racha, alVolver, alElegir }) {
  const [bloque, setBloque] = useState(() => Math.floor((siguiente - 1) / POR_BLOQUE));
  const hechos = new Set(completados);
  const niveles = Array.from({ length: POR_BLOQUE }, (_, i) => bloque * POR_BLOQUE + i + 1);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <button
        type="button"
        onClick={alVolver}
        className="inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-tinta2 hover:text-tinta cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Juegos
      </button>

      <div className="flex flex-wrap items-center gap-5">
        <div className="rounded-2xl bg-papel2 border border-linea p-3 w-40 shrink-0">
          <MiniaturaJuego id={juego.id} className="w-full h-18" />
        </div>
        <div className="flex-1 min-w-56">
          <h2 className="text-2xl font-bold text-tinta">{juego.titulo}</h2>
          <p className="text-tinta2 mt-0.5">{juego.descripcion}</p>
          <p className="text-sm text-tinta2 mt-2">
            {hechos.size} de {NIVELES_POR_JUEGO} superados
            {racha.mejor > 1 ? ` · mejor racha: ${racha.mejor} seguidos` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => alElegir(siguiente)}
          className="inline-flex items-center gap-2 min-h-12 px-6 rounded-xl bg-acento hover:bg-acento-oscuro text-[#F7F0E2] font-semibold cursor-pointer transition-colors"
        >
          <Play className="w-4.5 h-4.5" /> Jugar nivel {siguiente}
        </button>
      </div>

      <div className="rounded-2xl border border-linea bg-papel p-4 space-y-4">
        <label className="flex items-center gap-3 text-sm text-tinta2">
          Niveles
          <select
            value={bloque}
            onChange={(e) => setBloque(Number(e.target.value))}
            className="h-11 px-3 rounded-xl border border-linea bg-papel2 text-tinta font-semibold cursor-pointer"
          >
            {Array.from({ length: NIVELES_POR_JUEGO / POR_BLOQUE }, (_, i) => (
              <option key={i} value={i}>
                {i * POR_BLOQUE + 1} a {(i + 1) * POR_BLOQUE}
                {i === 0 ? ', medio' : i === 2 ? ', difícil' : i === 6 ? ', experto' : ''}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {niveles.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => alElegir(n)}
              aria-label={`Nivel ${n}${hechos.has(n) ? ', superado' : ''}`}
              className={`h-12 rounded-xl border text-sm font-semibold flex items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                hechos.has(n)
                  ? 'border-transparent bg-[#DCE6D5] text-[#2B461F]'
                  : n === siguiente
                    ? 'border-transparent bg-acento text-[#F7F0E2]'
                    : 'border-linea bg-papel2 text-tinta hover:border-realce'
              }`}
            >
              {n}
              {hechos.has(n) && <Check className="w-3 h-3" strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
