import { useState } from 'react';
import { ArrowLeft, RotateCcw, Plus, Trophy, Heart } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, BotonReintentar } from './comunes';
import { EVENTOS } from '../data/timeline';
import { dificultadDeNivel, semillaDeIntento } from '../utils/azar';
import { generarLinea } from '../utils/generadores';

function formatearAnio(anio) {
  return anio < 0 ? `${Math.abs(anio)} a. C.` : `${anio}`;
}

export default function LineaTiempo({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onPerder, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const crearCartas = (n) => generarLinea(EVENTOS, semillaDeIntento(semillaNivel, n), dificultad);

  const [intento, setIntento] = useState(0);
  const [cartas, setCartas] = useState(() => crearCartas(0));
  const [colocados, setColocados] = useState(() => cartas.slice(0, 1));
  const [pendientes, setPendientes] = useState(() => cartas.slice(1));
  const [vidas, setVidas] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const [terminado, setTerminado] = useState(false);

  const iniciarPartida = (nuevas) => {
    setCartas(nuevas);
    setColocados(nuevas.slice(0, 1));
    setPendientes(nuevas.slice(1));
    setVidas(3);
    setFeedback(null);
    setTerminado(false);
  };

  const reintentar = () => {
    iniciarPartida(crearCartas(intento + 1));
    setIntento(intento + 1);
  };

  const cartaActual = pendientes[0] || null;

  const insertarEnPosicion = (posicionIdx) => {
    if (!cartaActual || terminado) return;

    const anterior = posicionIdx > 0 ? colocados[posicionIdx - 1] : null;
    const siguiente = posicionIdx < colocados.length ? colocados[posicionIdx] : null;

    const cumpleAnterior = !anterior || anterior.anio <= cartaActual.anio;
    const cumpleSiguiente = !siguiente || cartaActual.anio <= siguiente.anio;
    const esCorrecto = cumpleAnterior && cumpleSiguiente;

    // Insertamos la carta siempre en su posición cronológica real para aprender
    const nuevaLista = [...colocados, cartaActual].sort((a, b) => a.anio - b.anio);
    setColocados(nuevaLista);
    const restantes = pendientes.slice(1);
    setPendientes(restantes);

    if (esCorrecto) {
      setFeedback({
        tipo: 'exito',
        texto: `Exacto, ocurrió en ${formatearAnio(cartaActual.anio)}.`
      });
      if (restantes.length === 0) {
        setTerminado(true);
        if (typeof onCompletarNivel === 'function') {
          onCompletarNivel();
        }
      }
    } else {
      const nuevasVidas = vidas - 1;
      setVidas(nuevasVidas);
      setFeedback({
        tipo: 'error',
        texto: `No era ahí: ocurrió en ${formatearAnio(cartaActual.anio)}.`
      });
      if (nuevasVidas <= 0 || restantes.length === 0) {
        setTerminado(true);
        if (nuevasVidas <= 0) onPerder?.();
        if (nuevasVidas > 0 && restantes.length === 0 && typeof onCompletarNivel === 'function') {
          onCompletarNivel();
        }
      }
    }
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
          <h2 className="font-bold text-lg text-slate-800">Línea del Tiempo</h2>
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <button
          onClick={() => iniciarPartida(cartas)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      {/* Selector de temática y vidas */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold">
          <span className="text-slate-600">
            Cartas: {colocados.length}/8
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${
                  i < vidas ? 'text-rose-500 fill-rose-500' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Feedback del último movimiento */}
      {feedback && (
        <div
          className={`w-full mb-4 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-center border ${
            feedback.tipo === 'exito'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.texto}
        </div>
      )}

      {/* Carta actual por colocar */}
      {!terminado && cartaActual && (
        <div className="w-full bg-white text-slate-800 rounded-2xl p-5 mb-6 border-2 border-orange-400">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-semibold text-orange-600">
              ¿Cuándo ocurrió este acontecimiento?
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
            {cartaActual.titulo}
          </h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Toca el hueco de la línea donde encaja.
          </p>
        </div>
      )}

      {/* Pantalla final */}
      {terminado && (
        <div
          className={`w-full p-5 rounded-2xl mb-6 text-center border ${
            vidas > 0
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <div className="flex items-center justify-center gap-2 font-extrabold text-xl text-slate-900 mb-1">
            <Trophy className="w-6 h-6 text-amber-500" />
            {vidas > 0 ? 'Línea temporal completada' : 'Sin vidas restantes'}
          </div>
          <p className="text-sm text-slate-700 mb-4">
            Has ordenado <strong>{colocados.length} acontecimientos históricos</strong>. Repasa abajo la secuencia completa.
          </p>
          {vidas > 0 ? <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} /> : <BotonReintentar onClick={reintentar} texto="Probar otras fechas" />}
        </div>
      )}

      {/* Línea cronológica interactiva */}
      <div className="w-full flex flex-col items-center">
        <span className="text-xs font-bold text-slate-400 mb-2">
          Más antiguo
        </span>

        {/* Hueco inicial (antes del primer evento) */}
        {!terminado && (
          <button
            onClick={() => insertarEnPosicion(0)}
            className="w-full max-w-md py-2 mb-2 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/70 hover:bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Colocar aquí (antes de {formatearAnio(colocados[0]?.anio)})
          </button>
        )}

        {colocados.map((evento, idx) => (
          <div key={evento.id} className="w-full flex flex-col items-center">
            {/* Tarjeta de evento ya colocado */}
            <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex items-start gap-3.5">
              <div className="shrink-0 bg-orange-500 text-white font-black text-xs sm:text-sm px-3 py-1.5 rounded-xl text-center min-w-22">
                {formatearAnio(evento.anio)}
              </div>
              <div>
                <h4 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                  {evento.titulo}
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {evento.detalle}
                </p>
              </div>
            </div>

            {/* Hueco después de este evento */}
            {!terminado && (
              <button
                onClick={() => insertarEnPosicion(idx + 1)}
                className="w-full max-w-md py-2 my-2 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/70 hover:bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {idx === colocados.length - 1
                  ? `Colocar aquí (después de ${formatearAnio(evento.anio)})`
                  : `Colocar aquí (entre ${formatearAnio(evento.anio)} y ${formatearAnio(colocados[idx + 1].anio)})`}
              </button>
            )}
          </div>
        ))}

        <span className="text-xs font-bold text-slate-400 mt-2">
          Más reciente
        </span>
      </div>
    </div>
  );
}
