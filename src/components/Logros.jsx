import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { GRUPOS_LOGROS, MEDALLAS, calcularLogros } from '../utils/logros';
import { GranoCafeIcon } from './MuebleArte';
import Medalla from './Medalla';

const CUANTOS_CERCA = 6;
const numero = new Intl.NumberFormat('es-ES');

function Logro({ logro }) {
  const { titulo, descripcion, medalla, icono, desbloqueada, actual, objetivo, granos } = logro;
  return (
    <li className="flex items-start gap-4 rounded-2xl border border-linea bg-papel p-4">
      <Medalla medalla={medalla} icono={icono} apagada={!desbloqueada} className="w-12 h-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{titulo}</p>
        <p className="text-sm text-tinta2">{descripcion}</p>
        {desbloqueada ? (
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-verde">
            <Check className="w-4 h-4" /> Conseguido, +{numero.format(granos)} granitos
          </p>
        ) : (
          <>
            <div className="mt-2 h-1.5 rounded-full bg-papel3 overflow-hidden" aria-hidden="true">
              <div className="h-full rounded-full bg-realce" style={{ width: `${(actual / objetivo) * 100}%` }} />
            </div>
            <p className="mt-1 flex flex-wrap justify-between gap-x-3 text-sm text-tinta2 tabular-nums">
              <span>{numero.format(actual)} de {numero.format(objetivo)}</span>
              <span className="inline-flex items-center gap-1.5">
                <GranoCafeIcon className="w-4 h-4 text-realce" /> {MEDALLAS[medalla].nombre}, {numero.format(granos)}
              </span>
            </p>
          </>
        )}
      </div>
    </li>
  );
}

export default function Logros({ estadoProgreso, estadoHabitacion }) {
  const [grupo, setGrupo] = useState('cerca');
  const logros = useMemo(() => calcularLogros(estadoProgreso, estadoHabitacion), [estadoProgreso, estadoHabitacion]);
  const conseguidos = logros.filter((l) => l.desbloqueada);

  const cerca = logros
    .filter((l) => !l.desbloqueada)
    .sort((a, b) => b.actual / b.objetivo - a.actual / a.objetivo || a.granos - b.granos)
    .slice(0, CUANTOS_CERCA);
  const secciones = [
    { id: 'cerca', nombre: 'Más cerca', lista: cerca },
    { id: 'conseguidos', nombre: 'Conseguidos', lista: conseguidos },
    ...GRUPOS_LOGROS.map((g) => ({ ...g, lista: logros.filter((l) => l.grupo === g.id) }))
  ];
  const { lista } = secciones.find((s) => s.id === grupo);

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-lg font-bold">Logros y medallas</h3>
        <p className="text-tinta2">
          Tienes {conseguidos.length} de {logros.length}. Cada uno da granitos al conseguirlo
        </p>
      </div>

      <ul className="grid grid-cols-5 rounded-2xl border border-linea bg-papel p-3 sm:p-4">
        {Object.entries(MEDALLAS).map(([id, { nombre }]) => {
          const suyas = logros.filter((l) => l.medalla === id);
          const ganadas = suyas.filter((l) => l.desbloqueada).length;
          return (
            <li key={id} className="flex flex-col items-center text-center min-w-0">
              <Medalla medalla={id} icono={id === 'leyenda' ? 'Crown' : 'Medal'} apagada={!ganadas} className="w-10 h-10 sm:w-12 sm:h-12" />
              <span className="mt-1.5 text-xs sm:text-sm text-tinta2">{nombre}</span>
              <span className="text-sm font-bold tabular-nums">{ganadas}/{suyas.length}</span>
            </li>
          );
        })}
      </ul>

      <div
        role="group"
        aria-label="Tipos de logro"
        className="flex sm:flex-wrap gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none]"
      >
        {secciones.map(({ id, nombre }) => (
          <button
            key={id}
            type="button"
            aria-pressed={grupo === id}
            onClick={() => setGrupo(id)}
            className={`shrink-0 min-h-11 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              grupo === id ? 'bg-acento text-[#F7F0E2]' : 'border border-linea bg-papel text-tinta2 hover:bg-papel3'
            }`}
          >
            {nombre}
          </button>
        ))}
      </div>

      {lista.length ? (
        <ul key={grupo} className="aparecer grid sm:grid-cols-2 gap-3">
          {lista.map((logro) => <Logro key={logro.id} logro={logro} />)}
        </ul>
      ) : (
        <p className="text-tinta2">
          {grupo === 'cerca' ? 'No te queda ninguno por conseguir' : 'El primero llega al superar un nivel'}
        </p>
      )}
    </section>
  );
}
