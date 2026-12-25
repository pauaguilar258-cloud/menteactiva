import { useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Lock, Play } from 'lucide-react';
import { MESES, etiquetaDia, nivelDeHoy } from '../utils/calendario';
import MiniaturaJuego from './MiniaturaJuego';

const DIAS_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const nombreMes = new Intl.DateTimeFormat('es-ES', { month: 'long' });

const mesDe = (nivel) => MESES.findIndex((mes) => mes.niveles.includes(nivel));

function BotonMes({ etiqueta, icono: Icono, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={etiqueta}
      className="w-12 h-12 grid place-items-center rounded-xl text-tinta hover:bg-papel3 disabled:opacity-25 cursor-pointer disabled:cursor-default transition-colors"
    >
      <Icono className="w-5 h-5" />
    </button>
  );
}

function Dia({ nivel, dia, hecho, esHoy, abierto, alElegir }) {
  let estilo = 'bg-papel2 border-linea text-tinta hover:border-realce cursor-pointer';
  if (!abierto) estilo = 'border-transparent text-tinta2 opacity-60';
  else if (hecho) estilo = 'bg-[#DCE6D5] border-transparent text-[#2B461F] cursor-pointer';
  else if (esHoy) estilo = 'bg-acento border-transparent text-[#F7F0E2] cursor-pointer';

  return (
    <button
      type="button"
      onClick={() => alElegir(nivel)}
      disabled={!abierto}
      aria-current={esHoy ? 'date' : undefined}
      aria-label={`${etiquetaDia(nivel)}${hecho ? ', superado' : ''}${abierto ? '' : ', todavía cerrado'}`}
      className={`h-14 sm:h-18 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-colors ${estilo} ${
        esHoy ? 'outline-2 outline-offset-2 outline-realce' : ''
      }`}
    >
      <span className="text-base sm:text-lg leading-none font-bold">{dia}</span>
      <span className="h-4 grid place-items-center text-xs leading-none">
        {hecho ? <Check className="w-4 h-4" strokeWidth={2.6} /> : !abierto ? <Lock className="w-3 h-3" /> : esHoy ? 'hoy' : null}
      </span>
    </button>
  );
}

export default function SelectorNiveles({ juego, completados, siguiente, racha, alVolver, alElegir }) {
  const hoy = nivelDeHoy();
  const [indiceMes, setIndiceMes] = useState(() => mesDe(siguiente || hoy));
  const [sentido, setSentido] = useState(0);
  const mes = MESES[indiceMes];
  const irAMes = (indice) => {
    setSentido(Math.sign(indice - indiceMes));
    setIndiceMes(indice);
  };
  const hechos = new Set(completados);
  const hechosDelMes = mes.niveles.filter((n) => hechos.has(n)).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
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
          {racha.mejor > 1 && <p className="text-sm text-tinta2 mt-1">Mejor racha: {racha.mejor} seguidos</p>}
          {siguiente ? (
            <button
              type="button"
              onClick={() => alElegir(siguiente)}
              className="mt-3 inline-flex items-center gap-2 min-h-12 px-6 rounded-xl bg-acento hover:bg-acento-oscuro text-[#F7F0E2] font-semibold cursor-pointer transition-colors"
            >
              <Play className="w-4.5 h-4.5" /> {siguiente === hoy ? 'Jugar el de hoy' : `Jugar el ${etiquetaDia(siguiente)}`}
            </button>
          ) : (
            <p className="mt-3 font-semibold text-verde">Todo al día, mañana se abre otro</p>
          )}
        </div>
      </div>

      <section className="rounded-3xl border border-linea bg-papel overflow-hidden" aria-label="Calendario de niveles">
        <div className="flex items-center justify-between gap-2 px-2 sm:px-4 py-3 bg-papel2 border-b border-linea">
          <BotonMes
            etiqueta="Mes anterior"
            icono={ChevronLeft}
            disabled={indiceMes === 0}
            onClick={() => irAMes(indiceMes - 1)}
          />
          <div className="text-center" aria-live="polite">
            <h3 className="text-xl font-bold text-tinta first-letter:uppercase">
              {nombreMes.format(mes.fecha)} {mes.fecha.getFullYear()}
            </h3>
            <p className="text-sm text-tinta2">
              {hechosDelMes} de {mes.niveles.length} hechos
            </p>
          </div>
          <BotonMes
            etiqueta="Mes siguiente"
            icono={ChevronRight}
            disabled={indiceMes === MESES.length - 1}
            onClick={() => irAMes(indiceMes + 1)}
          />
        </div>

        <div
          key={indiceMes}
          style={{ '--sentido': sentido }}
          className="pasar-hoja p-3 sm:p-5 grid grid-cols-7 gap-1.5 sm:gap-2.5"
        >
          {DIAS_SEMANA.map((d) => (
            <span key={d} className="text-center text-sm text-tinta2 pb-1">
              {d}
            </span>
          ))}
          {mes.niveles.map((nivel, i) => (
            <div key={nivel} style={i === 0 ? { gridColumnStart: mes.huecos + 1 } : undefined} className="grid">
              <Dia
                nivel={nivel}
                dia={i + 1}
                hecho={hechos.has(nivel)}
                esHoy={nivel === hoy}
                abierto={nivel <= hoy || hechos.has(nivel)}
                alElegir={alElegir}
              />
            </div>
          ))}
        </div>

        {indiceMes !== mesDe(hoy) && (
          <div className="pb-4 text-center">
            <button
              type="button"
              onClick={() => irAMes(mesDe(hoy))}
              className="min-h-11 px-4 text-sm font-semibold text-realce cursor-pointer"
            >
              Ir a hoy
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
