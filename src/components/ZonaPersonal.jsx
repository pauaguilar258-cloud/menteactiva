import { useState } from 'react';
import {
  ArrowLeft, Home, Store, Coins, Check, Sparkles, Eye, EyeOff, RotateCcw
} from 'lucide-react';
import {
  CATALOGO_MUEBLES,
  MONEDAS_POR_NIVEL,
  MONEDAS_RETO_DIARIO,
  guardarEstadoHabitacion
} from '../utils/tiendaHabitacion';
import MuebleArte from './MuebleArte';

export default function ZonaPersonal({
  usuario = 'Invitado',
  estadoHabitacion,
  setEstadoHabitacion,
  ambienteId = 'cafecito',
  pestanaInicial = 'habitacion',
  alVolver
}) {
  const [pestana, setPestana] = useState(pestanaInicial);
  const [categoriaTienda, setCategoriaTienda] = useState('Todos');
  const [muebleSeleccionadoId, setMuebleSeleccionadoId] = useState(null);
  const [mensaje, setMensaje] = useState('');

  const esVela = ambienteId === 'vela';
  const monedas = estadoHabitacion?.monedas || 0;
  const comprados = estadoHabitacion?.comprados || [];
  const colocados = estadoHabitacion?.colocados || {};

  const cardClass = esVela
    ? 'bg-[#31241B] border-[#4C382A] text-[#F4E9D8]'
    : 'bg-[#F6EFE2] border-[#D4C2A6] text-[#2B1D14]';

  const subCardClass = esVela
    ? 'bg-[#261B14] border-[#463326] text-[#F4E9D8]'
    : 'bg-[#EFE4D2] border-[#D4C2A6] text-[#2B1D14]';

  const titleClass = esVela ? 'text-[#F7EFE2]' : 'text-[#2B1D14]';
  const mutedClass = esVela ? 'text-[#C8B296]' : 'text-[#6F5949]';

  const actualizarHabitacion = (nuevoEstado) => {
    const guardado = guardarEstadoHabitacion(usuario, nuevoEstado);
    setEstadoHabitacion(guardado);
  };

  const comprarMueble = (mueble) => {
    if (comprados.includes(mueble.id)) return;
    if (monedas < mueble.precio) {
      setMensaje(`Te faltan ${mueble.precio - monedas} monedas para ${mueble.nombre}. ¡Sigue jugando niveles!`);
      return;
    }

    const nuevoEstado = {
      monedas: monedas - mueble.precio,
      comprados: [...comprados, mueble.id],
      colocados: {
        ...colocados,
        [mueble.id]: { x: mueble.x, y: mueble.y }
      }
    };
    actualizarHabitacion(nuevoEstado);
    setMuebleSeleccionadoId(mueble.id);
    setMensaje(`¡Has comprado "${mueble.nombre}" y ya está colocado en tu habitación!`);
  };

  const alternarColocado = (mueble) => {
    const estaPuesto = Boolean(colocados[mueble.id]);
    const nuevosColocados = { ...colocados };
    if (estaPuesto) {
      delete nuevosColocados[mueble.id];
      if (muebleSeleccionadoId === mueble.id) setMuebleSeleccionadoId(null);
    } else {
      nuevosColocados[mueble.id] = { x: mueble.x, y: mueble.y };
      setMuebleSeleccionadoId(mueble.id);
    }
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: nuevosColocados
    });
  };

  const moverEnHabitacion = (e) => {
    if (!muebleSeleccionadoId || !colocados[muebleSeleccionadoId]) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    const xLim = Math.min(88, Math.max(12, xPct));
    const yLim = Math.min(84, Math.max(24, yPct));

    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: {
        ...colocados,
        [muebleSeleccionadoId]: { x: xLim, y: yLim }
      }
    });
  };

  const restaurarPosicionesPorDefecto = () => {
    const reiniciados = {};
    CATALOGO_MUEBLES.forEach((m) => {
      if (colocados[m.id]) {
        reiniciados[m.id] = { x: m.x, y: m.y };
      }
    });
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: reiniciados
    });
    setMensaje('Muebles recolocados en sus posiciones iniciales.');
  };

  const categorias = ['Todos', ...Array.from(new Set(CATALOGO_MUEBLES.map((m) => m.categoria)))];
  const mueblesFiltrados =
    categoriaTienda === 'Todos'
      ? CATALOGO_MUEBLES
      : CATALOGO_MUEBLES.filter((m) => m.categoria === categoriaTienda);

  const mueblesColocadosLista = CATALOGO_MUEBLES.filter((m) => Boolean(colocados[m.id])).sort(
    (a, b) => (colocados[a.id]?.y || 0) - (colocados[b.id]?.y || 0)
  );

  return (
    <div
      className="max-w-5xl mx-auto px-4 py-8 space-y-6"
      style={{ color: esVela ? '#F4E9D8' : '#2B1D14' }}
    >
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${cardClass}`}
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <h2 className={`text-xl sm:text-2xl font-extrabold ${titleClass}`}>
              Rincón personal de {usuario}
            </h2>
            <p className={`text-xs ${mutedClass}`}>
              Gana +{MONEDAS_POR_NIVEL} monedas por nivel y +{MONEDAS_RETO_DIARIO} por reto diario para decorar tu sala
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#F2DFB3] text-[#7D4412] border border-[#D8B872] text-xs sm:text-sm font-black shadow-2xs">
            <Coins className="w-4 h-4 text-[#B86B14]" />
            <span>{monedas} monedas</span>
          </div>

          <div className={`inline-flex p-1 rounded-2xl border ${subCardClass}`}>
            <button
              type="button"
              onClick={() => setPestana('habitacion')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                pestana === 'habitacion'
                  ? 'bg-[#7E492B] text-[#F7F0E2]'
                  : mutedClass
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Mi habitación</span>
            </button>
            <button
              type="button"
              onClick={() => setPestana('tienda')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                pestana === 'tienda'
                  ? 'bg-[#7E492B] text-[#F7F0E2]'
                  : mutedClass
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Tienda ({comprados.length}/{CATALOGO_MUEBLES.length})</span>
            </button>
          </div>
        </div>
      </div>

      {mensaje && (
        <div className={`border rounded-2xl px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold ${cardClass}`}>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C87D4B] shrink-0" />
            <span>{mensaje}</span>
          </div>
          <button
            type="button"
            onClick={() => setMensaje('')}
            className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      {pestana === 'habitacion' ? (
        <div className="space-y-5">
          {/* Escenario de la habitación */}
          <div className={`border rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs sm:text-sm font-bold ${mutedClass}`}>
                {muebleSeleccionadoId
                  ? 'Haz clic en cualquier punto de la habitación para mover el objeto seleccionado.'
                  : 'Haz clic sobre un mueble de tu habitación para seleccionarlo y moverlo donde prefieras.'}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={restaurarPosicionesPorDefecto}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ordenar sala</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPestana('tienda')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Ir a la tienda</span>
                </button>
              </div>
            </div>

            {/* Lienzo de la habitación */}
            <div
              onClick={moverEnHabitacion}
              className="relative w-full h-[360px] sm:h-[430px] rounded-3xl overflow-hidden border-2 border-[#7E492B]/40 select-none cursor-crosshair shadow-inner"
            >
              {/* Pared superior */}
              <div
                className="absolute inset-x-0 top-0 h-[56%]"
                style={{
                  background: esVela
                    ? 'linear-gradient(180deg, #38281D 0%, #4A3527 100%)'
                    : 'linear-gradient(180deg, #EAD9BE 0%, #DFC8A6 100%)'
                }}
              />

              {/* Ventana acogedora en la pared */}
              <div
                className="absolute left-1/2 -translate-x-1/2 top-6 w-36 sm:w-44 h-24 sm:h-28 rounded-2xl border-4 border-[#6E4226] overflow-hidden shadow-sm pointer-events-none"
                style={{
                  background: esVela
                    ? 'linear-gradient(180deg, #1E283A 0%, #37455C 100%)'
                    : 'linear-gradient(180deg, #CBE2EC 0%, #F7E4BE 100%)'
                }}
              >
                {esVela ? (
                  <div className="w-4 h-4 rounded-full bg-[#F7E6A8] absolute top-3 right-4 shadow-sm" />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[#F5B951] absolute top-3 right-4 opacity-80" />
                )}
                <div className="absolute inset-x-0 top-1/2 h-1 bg-[#6E4226]" />
                <div className="absolute inset-y-0 left-1/2 w-1 bg-[#6E4226]" />
              </div>

              {/* Rodapié */}
              <div className="absolute inset-x-0 top-[55%] h-3 bg-[#7E492B] border-y border-[#54301B]" />

              {/* Suelo de madera */}
              <div
                className="absolute inset-x-0 bottom-0 h-[44%]"
                style={{
                  background: esVela
                    ? 'repeating-linear-gradient(180deg, #4E3423 0px, #4E3423 22px, #3E281A 23px, #3E281A 24px)'
                    : 'repeating-linear-gradient(180deg, #C99663 0px, #C99663 22px, #B3804E 23px, #B3804E 24px)'
                }}
              />

              {/* Objetos colocados */}
              {mueblesColocadosLista.map((mueble) => {
                const pos = colocados[mueble.id];
                const seleccionado = muebleSeleccionadoId === mueble.id;
                const esAlfombra = mueble.id === 'alfombra-tejida';

                return (
                  <button
                    key={mueble.id}
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setMuebleSeleccionadoId((prev) =>
                        prev === mueble.id ? null : mueble.id
                      );
                    }}
                    title={`${mueble.nombre} (clic para seleccionar y mover)`}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: esAlfombra ? 1 : Math.round(pos.y)
                    }}
                    className={`absolute transition-transform duration-150 cursor-pointer rounded-2xl p-1 ${
                      seleccionado
                        ? 'ring-2 ring-[#F5C95A] bg-[#F7EFE2]/20 scale-105'
                        : 'hover:scale-105'
                    }`}
                  >
                    <MuebleArte
                      id={mueble.id}
                      className={
                        esAlfombra
                          ? 'w-36 h-20 sm:w-44 sm:h-24'
                          : 'w-20 h-20 sm:w-24 sm:h-24'
                      }
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inventario rápido */}
          <div className={`border rounded-3xl p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <h3 className={`text-base font-extrabold ${titleClass}`}>
              Tu inventario ({comprados.length} objetos)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {CATALOGO_MUEBLES.filter((m) => comprados.includes(m.id)).map((mueble) => {
                const puesto = Boolean(colocados[mueble.id]);
                return (
                  <div
                    key={mueble.id}
                    className={`rounded-2xl border p-3 flex flex-col items-center text-center gap-2 ${subCardClass}`}
                  >
                    <MuebleArte id={mueble.id} className="w-16 h-16" />
                    <p className={`text-xs font-extrabold ${titleClass}`}>{mueble.nombre}</p>
                    <button
                      type="button"
                      onClick={() => alternarColocado(mueble)}
                      className={`w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                        puesto
                          ? 'bg-[#DCE6D5] text-[#2B461F]'
                          : 'bg-[#7E492B] text-[#F7F0E2]'
                      }`}
                    >
                      {puesto ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{puesto ? 'En sala' : 'Colocar'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Pestaña Tienda */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categorias.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaTienda(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  categoriaTienda === cat
                    ? 'bg-[#7E492B] text-[#F7F0E2]'
                    : `${cardClass} ${mutedClass}`
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mueblesFiltrados.map((mueble) => {
              const yaComprado = comprados.includes(mueble.id);
              const alcanza = monedas >= mueble.precio;

              return (
                <div
                  key={mueble.id}
                  className={`border rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-2xs ${cardClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${subCardClass} ${mutedClass}`}>
                        {mueble.categoria}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-[#F2DFB3] text-[#7D4412]">
                        <Coins className="w-3.5 h-3.5 text-[#B86B14]" />
                        {mueble.precio}
                      </span>
                    </div>

                    <div className={`rounded-2xl border p-4 mb-3 flex items-center justify-center ${subCardClass}`}>
                      <MuebleArte id={mueble.id} className="w-24 h-24" />
                    </div>

                    <h3 className={`text-base font-extrabold ${titleClass}`}>{mueble.nombre}</h3>
                    <p className={`text-xs mt-1 leading-relaxed ${mutedClass}`}>{mueble.descripcion}</p>
                  </div>

                  {yaComprado ? (
                    <button
                      type="button"
                      onClick={() => setPestana('habitacion')}
                      className="w-full py-2.5 rounded-xl bg-[#DCE6D5] text-[#2B461F] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Comprado · Ver en habitación</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => comprarMueble(mueble)}
                      disabled={!alcanza}
                      className="w-full py-2.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] disabled:opacity-45 text-[#F7F0E2] text-xs font-extrabold cursor-pointer transition-colors"
                    >
                      {alcanza ? `Comprar por ${mueble.precio} monedas` : `Faltan ${mueble.precio - monedas} monedas`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}