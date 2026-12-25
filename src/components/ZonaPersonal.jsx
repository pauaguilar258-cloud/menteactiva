import { useState } from 'react';
import {
  Check, Sparkles, Eye, EyeOff, RotateCcw, RotateCw, ZoomIn, ZoomOut, LocateFixed, PackageMinus, Coins
} from 'lucide-react';
import {
  CATALOGO_MUEBLES,
  GRANOS_POR_NIVEL,
  GRANOS_RETO_DIARIO,
  guardarEstadoHabitacion
} from '../utils/tiendaHabitacion';
import MuebleArte, { GranoCafeIcon } from './MuebleArte';
import Habitacion3D, { OBJETOS_PARED_ID, VISTA_INICIAL } from './Habitacion3D';
import LimiteErrores from './LimiteErrores';
import { useMiniaturas3D } from './miniaturas3D';

const USUARIO_PRUEBA_GRANOS = 'Paupito_';

function alturaInicialObjeto(id) {
  return OBJETOS_PARED_ID.has(id) ? 1.2 : 0;
}

function FotoMueble({ id, foto, className }) {
  if (!foto) return <MuebleArte id={id} className={`${className} p-4`} />;
  return <img src={foto} alt="" className={`${className} object-contain`} />;
}

function BotonSala({ icono: Icono, etiqueta, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={etiqueta}
      className="inline-flex items-center gap-2 min-h-11 px-4 rounded-xl border border-linea bg-papel2 hover:bg-papel3 text-sm font-semibold text-tinta cursor-pointer transition-colors"
    >
      <Icono className="w-4 h-4" /> {children}
    </button>
  );
}

export default function ZonaPersonal({
  usuario = 'Invitado',
  estadoHabitacion,
  setEstadoHabitacion,
  ambienteId = 'cafecito',
  pestana = 'habitacion',
  setPestana
}) {
  const [categoriaTienda, setCategoriaTienda] = useState('Todos');
  const [muebleSeleccionadoId, setMuebleSeleccionadoId] = useState(null);
  const [camaraVista, setCamaraVista] = useState(VISTA_INICIAL);
  const miniaturas = useMiniaturas3D();
  const [mensaje, setMensaje] = useState('');

  const esVela = ambienteId === 'vela';
  const granos = estadoHabitacion?.granos || 0;
  const comprados = estadoHabitacion?.comprados || [];
  const colocados = estadoHabitacion?.colocados || {};
  const puedeUsarGranitosPrueba = usuario === USUARIO_PRUEBA_GRANOS;

  const cardClass = 'bg-papel border-linea text-tinta';

  const subCardClass = 'bg-papel2 border-linea text-tinta';

  const titleClass = 'text-tinta';
  const mutedClass = 'text-tinta2';

  const actualizarHabitacion = (nuevoEstado) => {
    const guardado = guardarEstadoHabitacion(usuario, nuevoEstado);
    setEstadoHabitacion(guardado);
  };

  const sumarGranosPrueba = () => {
    if (!puedeUsarGranitosPrueba) return;
    actualizarHabitacion({
      ...estadoHabitacion,
      granos: granos + 9999
    });
    setMensaje(`Se han añadido +9.999 granitos de prueba a ${USUARIO_PRUEBA_GRANOS}.`);
  };

  const comprarMueble = (mueble) => {
    if (comprados.includes(mueble.id)) return;
    if (granos < mueble.precio) {
      setMensaje(
        `Te faltan ${mueble.precio - granos} granitos de café para ${mueble.nombre}.`
      );
      return;
    }

    const nuevoEstado = {
      granos: granos - mueble.precio,
      comprados: [...comprados, mueble.id],
      colocados: {
        ...colocados,
        [mueble.id]: {
          x: mueble.x,
          y: mueble.y,
          rot: 0,
          alt: alturaInicialObjeto(mueble.id)
        }
      }
    };
    actualizarHabitacion(nuevoEstado);
    setMuebleSeleccionadoId(mueble.id);
    setMensaje(`${mueble.nombre}: comprado y colocado en tu sala.`);
  };

  const alternarColocado = (mueble) => {
    const estaPuesto = Boolean(colocados[mueble.id]);
    const nuevosColocados = { ...colocados };
    if (estaPuesto) {
      delete nuevosColocados[mueble.id];
      if (muebleSeleccionadoId === mueble.id) setMuebleSeleccionadoId(null);
    } else {
      nuevosColocados[mueble.id] = {
        x: mueble.x,
        y: mueble.y,
        rot: 0,
        alt: alturaInicialObjeto(mueble.id)
      };
      setMuebleSeleccionadoId(mueble.id);
    }
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: nuevosColocados
    });
  };

  const moverMueble = (id, coords) => {
    const actualObjeto = colocados[id] || {};
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: {
        ...colocados,
        [id]: {
          ...actualObjeto,
          ...coords
        }
      }
    });
  };

  const rotarMueble = (id, deltaRad) => {
    if (!id || !colocados[id]) return;
    const actualObjeto = colocados[id];
    const rotActual = Number(actualObjeto.rot) || 0;
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: {
        ...colocados,
        [id]: {
          ...actualObjeto,
          rot: rotActual + deltaRad
        }
      }
    });
  };

  const acercarCamara = (cambio) => {
    setCamaraVista((prev) => ({ ...prev, distance: Math.max(7, Math.min(26, prev.distance + cambio)) }));
  };

  const centrarCamara = () => setCamaraVista({ ...VISTA_INICIAL });

  const restaurarPosicionesPorDefecto = () => {
    const reiniciados = {};
    CATALOGO_MUEBLES.forEach((m) => {
      if (colocados[m.id]) {
        reiniciados[m.id] = {
          x: m.x,
          y: m.y,
          rot: 0,
          alt: alturaInicialObjeto(m.id)
        };
      }
    });
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: reiniciados
    });
    centrarCamara();
    setMensaje('Los objetos han vuelto a su sitio inicial.');
  };

  const categorias = ['Todos', ...Array.from(new Set(CATALOGO_MUEBLES.map((m) => m.categoria)))];
  const mueblesFiltrados =
    categoriaTienda === 'Todos'
      ? CATALOGO_MUEBLES
      : CATALOGO_MUEBLES.filter((m) => m.categoria === categoriaTienda);

  const seleccionado = CATALOGO_MUEBLES.find((m) => m.id === muebleSeleccionadoId && colocados[m.id]);

  return (
    <div
      className="max-w-7xl mx-auto px-3 sm:px-4 py-7 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h2 className={`text-xl sm:text-2xl font-bold ${titleClass}`}>
              {pestana === 'tienda' ? 'Tienda' : 'Mi sala'}
            </h2>
            <p className={`text-xs ${mutedClass}`}>
              Cada nivel da {GRANOS_POR_NIVEL} granitos de café y cada reto del día, {GRANOS_RETO_DIARIO}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">

          {puedeUsarGranitosPrueba && (
            <button
              type="button"
              onClick={sumarGranosPrueba}
              title={`Añadir granitos de prueba para ${USUARIO_PRUEBA_GRANOS}`}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-2xl border text-xs font-bold cursor-pointer transition-colors ${cardClass} hover:bg-acento hover:text-[#F7F0E2]`}
            >
              <Coins className="w-3.5 h-3.5 text-realce" />
              <span>+9.999 prueba</span>
            </button>
          )}

        </div>
      </div>

      {mensaje && (
        <div className={`border rounded-2xl px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold ${cardClass}`}>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-realce shrink-0" />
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
          <div className="rounded-3xl border border-linea overflow-hidden bg-papel">
            <div
              className="relative w-full aspect-square max-h-[min(68vh,640px)] min-h-80 select-none"
              style={{
                background: esVela
                  ? 'radial-gradient(circle at 50% 45%, #4a3527 0%, #1d140e 100%)'
                  : 'radial-gradient(circle at 50% 45%, #fbf3e2 0%, #dcc9a6 100%)'
              }}
            >
              <LimiteErrores
                titulo="La sala no se ha podido dibujar"
                texto="Este navegador no ha podido abrir la vista en 3D. Tus objetos y granitos siguen guardados."
              >
                <Habitacion3D
                  colocados={colocados}
                  muebleSeleccionadoId={muebleSeleccionadoId}
                  esVela={esVela}
                  camaraVista={camaraVista}
                  onSeleccionarMueble={setMuebleSeleccionadoId}
                  onMoverMueble={moverMueble}
                  onActualizarCamara={setCamaraVista}
                />
              </LimiteErrores>

              <div className="absolute top-3 right-3 flex flex-col rounded-2xl border border-linea bg-papel overflow-hidden">
                {[
                  ['Acercar', ZoomIn, () => acercarCamara(-2)],
                  ['Alejar', ZoomOut, () => acercarCamara(2)],
                  ['Centrar la sala', LocateFixed, centrarCamara]
                ].map(([etiqueta, Icono, accion]) => (
                  <button
                    key={etiqueta}
                    type="button"
                    onClick={accion}
                    aria-label={etiqueta}
                    title={etiqueta}
                    className="w-11 h-11 grid place-items-center text-tinta hover:bg-papel3 cursor-pointer"
                  >
                    <Icono className="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-linea px-4 py-3 min-h-17 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              {seleccionado ? (
                <>
                  <p className="font-bold text-tinta">{seleccionado.nombre}</p>
                  <div className="flex flex-wrap gap-2">
                    {!OBJETOS_PARED_ID.has(seleccionado.id) && (
                      <>
                        <BotonSala icono={RotateCcw} etiqueta="Girar a un lado" onClick={() => rotarMueble(seleccionado.id, -Math.PI / 4)}>
                          Girar
                        </BotonSala>
                        <BotonSala icono={RotateCw} etiqueta="Girar al otro lado" onClick={() => rotarMueble(seleccionado.id, Math.PI / 4)}>
                          Girar
                        </BotonSala>
                      </>
                    )}
                    <BotonSala icono={PackageMinus} onClick={() => alternarColocado(seleccionado)}>
                      Guardar
                    </BotonSala>
                  </div>
                </>
              ) : (
                <p className="text-sm text-tinta2">
                  Arrastra un objeto para moverlo. Arrastra fuera de los objetos para girar la sala y pellizca para acercarte.
                </p>
              )}
            </div>
          </div>

          <div className={`border rounded-3xl p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">Tus objetos</h3>
              <button
                type="button"
                onClick={restaurarPosicionesPorDefecto}
                className="min-h-11 text-sm font-semibold text-realce cursor-pointer"
              >
                Volver a la colocación inicial
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {CATALOGO_MUEBLES.filter((m) => comprados.includes(m.id)).map((mueble) => {
                const puesto = Boolean(colocados[mueble.id]);
                return (
                  <div
                    key={mueble.id}
                    className={`rounded-2xl border p-3 flex flex-col items-center text-center gap-2 ${subCardClass}`}
                  >
                    <FotoMueble id={mueble.id} foto={miniaturas[mueble.id]} className="w-24 h-24" />
                    <p className={`text-xs font-bold ${titleClass}`}>{mueble.nombre}</p>
                    <button
                      type="button"
                      onClick={() => alternarColocado(mueble)}
                      className={`w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl min-h-11 text-sm font-semibold cursor-pointer transition-colors ${
                        puesto
                          ? 'bg-[#DCE6D5] text-[#2B461F]'
                          : 'bg-acento text-[#F7F0E2]'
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
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categorias.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaTienda(cat)}
                className={`px-3.5 py-1.5 min-h-11 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  categoriaTienda === cat
                    ? 'bg-acento text-[#F7F0E2]'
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
              const alcanza = granos >= mueble.precio;

              return (
                <div
                  key={mueble.id}
                  className={`border rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-2xs ${cardClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${subCardClass} ${mutedClass}`}>
                        {mueble.categoria}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#F2DFB3] text-[#6E3914]">
                        <GranoCafeIcon className="w-3.5 h-3.5 text-realce" />
                        {mueble.precio}
                      </span>
                    </div>

                    <div className={`rounded-2xl border p-2 mb-3 flex items-center justify-center ${subCardClass}`}>
                      <FotoMueble id={mueble.id} foto={miniaturas[mueble.id]} className="w-40 h-40" />
                    </div>

                    <h3 className={`text-base font-bold ${titleClass}`}>{mueble.nombre}</h3>
                    <p className={`text-xs mt-1 leading-relaxed ${mutedClass}`}>{mueble.descripcion}</p>
                  </div>

                  {yaComprado ? (
                    <button
                      type="button"
                      onClick={() => setPestana('habitacion')}
                      className="w-full py-2.5 rounded-xl bg-[#DCE6D5] text-[#2B461F] min-h-11 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Comprado · Ver en habitación</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => comprarMueble(mueble)}
                      disabled={!alcanza}
                      className="w-full py-2.5 rounded-xl bg-acento hover:bg-acento-oscuro disabled:opacity-45 text-[#F7F0E2] min-h-11 text-sm font-semibold cursor-pointer transition-colors"
                    >
                      {alcanza
                        ? `Comprar por ${mueble.precio} granitos`
                        : `Faltan ${mueble.precio - granos} granitos`}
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