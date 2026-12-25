import { useState } from 'react';
import { Check, Flame, Play, Search, X } from 'lucide-react';
import { FAMILIAS } from '../data/juegos';
import { etiquetaDia, nivelDeHoy } from '../utils/calendario';
import { quitarTildes } from '../utils/azar';
import EscenaMesa from './EscenaMesa';
import MiniaturaJuego from './MiniaturaJuego';

const diaCorto = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
const diaLargo = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const conMayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function SemanaDeRetos({ retos, hechos, alJugar }) {
  return (
    <ol className="grid grid-cols-7 gap-1 sm:gap-2" aria-label="Retos de los últimos siete días">
      {retos.map((reto, i) => {
        const hecho = hechos.includes(reto.fecha);
        const esHoy = i === retos.length - 1;
        return (
          <li key={reto.fecha}>
            <button
              type="button"
              onClick={() => alJugar(reto)}
              aria-label={`${diaLargo.format(reto.dia)}: ${reto.juego.titulo}${hecho ? ', hecho' : ''}`}
              title={reto.juego.titulo}
              className={`w-full min-h-15 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors border ${
                esHoy ? 'border-realce bg-papel' : 'border-transparent hover:bg-papel3'
              }`}
            >
              <span className="text-xs text-tinta2">{esHoy ? 'hoy' : diaCorto.format(reto.dia)}</span>
              {hecho ? (
                <Check className="w-5 h-5 text-verde" strokeWidth={2.4} />
              ) : (
                <span className="text-base leading-5 font-semibold text-tinta">{reto.dia.getDate()}</span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function textoPendiente(nivel) {
  if (!nivel) return 'Al día';
  return nivel === nivelDeHoy() ? 'El de hoy' : etiquetaDia(nivel);
}

function TarjetaJuego({ juego, orden, progreso, alJugar, alVerNiveles }) {
  const esDuelo = juego.id === 'codigo-cooperativo';
  return (
    <article
      style={{ animationDelay: `${orden * 45}ms` }}
      className="tarjeta-juego aparecer relative rounded-2xl border border-linea bg-papel flex flex-col overflow-hidden"
    >
      <div className="bg-papel2 px-3 pt-3 pb-2">
        <MiniaturaJuego id={juego.id} className="miniatura w-full h-24" />
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <h4 className="text-base font-bold text-tinta">
          <button
            type="button"
            onClick={() => alJugar(juego.id)}
            className="text-left cursor-pointer after:absolute after:inset-0 after:rounded-2xl"
          >
            {juego.titulo}
          </button>
        </h4>
        <p className="text-sm text-tinta2 flex-1">{juego.descripcion}</p>
        <div className="flex items-center justify-between gap-2 mt-1 min-h-11 text-sm">
          {esDuelo ? (
            <span className="text-tinta2">En persona o a distancia</span>
          ) : (
            <>
              <span className="text-tinta2">
                {textoPendiente(progreso.nivelSiguientePendiente)}
              </span>
              <button
                type="button"
                onClick={() => alVerNiveles(juego.id)}
                aria-label={`Calendario de ${juego.titulo}`}
                className="relative z-1 -mr-2 px-2 min-h-11 font-semibold text-realce cursor-pointer"
              >
                Calendario
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Portada({ resumen, detalle, retos, alJugar, alJugarReto, alVerNiveles, alEntrar }) {
  const [busqueda, setBusqueda] = useState('');
  const retoHoy = retos[retos.length - 1];
  const hechoHoy = resumen.retosCompletados.includes(retoHoy.fecha);

  // Se ofrece seguir con el último juego abierto
  const ultimo = resumen.detalle
    .filter((d) => d.ultimaActualizacion && d.nivelSiguientePendiente && d.id !== 'codigo-cooperativo')
    .sort((a, b) => (a.ultimaActualizacion < b.ultimaActualizacion ? 1 : -1))[0];

  const texto = quitarTildes(busqueda.trim().toLowerCase());
  const familias = FAMILIAS.map((f) => ({
    ...f,
    juegos: f.juegos.filter((j) => quitarTildes(`${j.titulo} ${j.descripcion} ${f.titulo}`.toLowerCase()).includes(texto))
  })).filter((f) => f.juegos.length > 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 sm:py-8 space-y-8">
      <section className="rounded-3xl border border-linea bg-papel2 overflow-hidden grid md:grid-cols-[1.1fr_1fr]">
        <div className="p-5 sm:p-8 flex flex-col gap-5 order-2 md:order-1">
          <div>
            <p className="text-sm text-tinta2">{conMayuscula(diaLargo.format(retoHoy.dia))}</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-tinta mt-1 text-balance">
              El reto de hoy es {retoHoy.juego.titulo}
            </h2>
            <p className="text-base text-tinta2 mt-2">{retoHoy.juego.descripcion}</p>
          </div>
          <button
            type="button"
            onClick={() => alJugarReto(retoHoy)}
            className="self-start inline-flex items-center gap-2 min-h-12 px-6 rounded-xl bg-acento hover:bg-acento-oscuro text-[#F7F0E2] font-semibold cursor-pointer transition-colors"
          >
            {hechoHoy ? <Check className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5" />}
            {hechoHoy ? 'Hecho, jugar otra vez' : 'Jugar el reto'}
          </button>
          <SemanaDeRetos retos={retos} hechos={resumen.retosCompletados} alJugar={alJugarReto} />
        </div>
        <EscenaMesa className="w-full h-44 sm:h-56 md:h-full md:min-h-80 order-1 md:order-2 bg-papel3" />
      </section>

      <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3" aria-label="Tu progreso">
        <p className="text-base text-tinta2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-realce" />
            <span>
              <strong className="text-tinta">{resumen.rachaActual}</strong> {resumen.rachaActual === 1 ? 'día seguido' : 'días seguidos'}
            </span>
          </span>
          <span>
            <strong className="text-tinta">{resumen.nivelesSuperados}</strong> {resumen.nivelesSuperados === 1 ? 'nivel superado' : 'niveles superados'}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {!resumen.sesionIniciada && (
            <button
              type="button"
              onClick={alEntrar}
              className="min-h-11 px-4 rounded-xl border border-linea bg-papel text-tinta font-semibold text-sm cursor-pointer hover:border-realce transition-colors"
            >
              Guardar en una cuenta
            </button>
          )}
          {ultimo && (
            <button
              type="button"
              onClick={() => alJugar(ultimo.id)}
              className="min-h-11 px-4 rounded-xl border border-linea bg-papel text-tinta font-semibold text-sm cursor-pointer hover:border-realce transition-colors"
            >
              Seguir con {ultimo.nombre}
            </button>
          )}
        </div>
      </section>

      <section className="space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-tinta">Todos los juegos</h2>
            <p className="text-sm text-tinta2 mt-0.5">Cada día se abre un nivel nuevo en todos</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar un juego"
              aria-label="Buscar un juego"
              className="w-full h-11 pl-10 pr-11 rounded-xl border border-linea bg-papel text-tinta placeholder:text-tinta2"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Borrar búsqueda"
                className="absolute right-0 top-0 w-11 h-11 grid place-items-center text-tinta2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {familias.length === 0 && <p className="text-tinta2 py-6">Ningún juego coincide con «{busqueda}»</p>}

        {familias.map((familia) => (
          <div key={familia.id}>
            <h3 className="text-lg font-bold text-tinta mb-3">{familia.titulo}</h3>
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {familia.juegos.map((juego, i) => (
                <TarjetaJuego
                  key={juego.id}
                  juego={juego}
                  orden={i}
                  progreso={detalle[juego.id]}
                  alJugar={alJugar}
                  alVerNiveles={alVerNiveles}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
