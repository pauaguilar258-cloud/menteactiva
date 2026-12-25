import { useState } from 'react';
import {
  Check, Sparkles, Eye, EyeOff, RotateCcw,
  Move, ZoomIn, ZoomOut, Compass, RotateCw, Hand, Undo2, Redo2,
  ArrowUp, ArrowDown, Coins
} from 'lucide-react';
import {
  CATALOGO_MUEBLES,
  GRANOS_POR_NIVEL,
  GRANOS_RETO_DIARIO,
  guardarEstadoHabitacion
} from '../utils/tiendaHabitacion';
import MuebleArte, { GranoCafeIcon } from './MuebleArte';
import Habitacion3D, { OBJETOS_PARED_ID } from './Habitacion3D';

const USUARIO_PRUEBA_GRANOS = 'Paupito_';

const VISTAS_CAMARA_3D = [
  { id: 'esquina', etiqueta: 'Esquina', azimuth: Math.PI / 4, polar: 0.92, distance: 17 },
  { id: 'izquierda', etiqueta: 'Lado izq.', azimuth: 0.18, polar: 0.95, distance: 17 },
  { id: 'derecha', etiqueta: 'Lado der.', azimuth: 1.38, polar: 0.95, distance: 17 },
  { id: 'arriba', etiqueta: 'Desde arriba', azimuth: Math.PI / 4, polar: 0.42, distance: 18.5 }
];

function alturaInicialObjeto(id) {
  return OBJETOS_PARED_ID.has(id) ? 1.2 : 0;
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
  const [agarrarCamara, setAgarrarCamara] = useState(false);
  const [camaraVista, setCamaraVista] = useState({
    azimuth: Math.PI / 4,
    polar: 0.92,
    distance: 17
  });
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
    setAgarrarCamara(false);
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
      setAgarrarCamara(false);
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
          x: coords.x,
          y: coords.y,
          rot: typeof coords.rot === 'number' ? coords.rot : actualObjeto.rot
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

  const cambiarAlturaMueble = (id, deltaAlt) => {
    if (!id || !colocados[id] || !OBJETOS_PARED_ID.has(id)) return;
    const actualObjeto = colocados[id];
    const altActual = Number(actualObjeto.alt ?? 1.2);
    const nuevaAlt = Math.max(0.2, Math.min(2.6, Number((altActual + deltaAlt).toFixed(2))));
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: {
        ...colocados,
        [id]: {
          ...actualObjeto,
          alt: nuevaAlt
        }
      }
    });
  };

  const orbitarCamara = (dAzimuth, dPolar, dDist = 0) => {
    setCamaraVista((prev) => ({
      azimuth: prev.azimuth + dAzimuth,
      polar: Math.max(0.35, Math.min(1.32, prev.polar + dPolar)),
      distance: Math.max(8, Math.min(26, prev.distance + dDist))
    }));
  };

  const centrarCamara = () => {
    setCamaraVista({ azimuth: Math.PI / 4, polar: 0.92, distance: 17 });
  };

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
    setMensaje('Objetos recolocados, alturas y orientaciones reiniciadas y cámara centrada.');
  };

  const categorias = ['Todos', ...Array.from(new Set(CATALOGO_MUEBLES.map((m) => m.categoria)))];
  const mueblesFiltrados =
    categoriaTienda === 'Todos'
      ? CATALOGO_MUEBLES
      : CATALOGO_MUEBLES.filter((m) => m.categoria === categoriaTienda);

  const muebleSeleccionadoInfo = CATALOGO_MUEBLES.find((m) => m.id === muebleSeleccionadoId);
  const esObjetoDeParedSeleccionado = Boolean(
    muebleSeleccionadoId && OBJETOS_PARED_ID.has(muebleSeleccionadoId) && colocados[muebleSeleccionadoId]
  );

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
          <div className={`border rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs sm:text-sm font-bold ${mutedClass}`}>
                {agarrarCamara
                  ? 'Arrastra para girar alrededor de la sala.'
                  : muebleSeleccionadoInfo
                    ? `${muebleSeleccionadoInfo.nombre}: arrástralo o usa los botones para girarlo.`
                    : 'Toca un objeto para girarlo o arrástralo para moverlo.'}
              </p>

              <div className="flex items-center gap-1.5 flex-wrap">
                {esObjetoDeParedSeleccionado && (
                  <div className={`inline-flex items-center gap-1 p-0.5 rounded-xl border ${subCardClass}`}>
                    <button
                      type="button"
                      onClick={() => cambiarAlturaMueble(muebleSeleccionadoId, 0.2)}
                      title="Subir objeto"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-lg text-xs font-bold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-acento hover:text-[#F7F0E2]`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span>Subir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cambiarAlturaMueble(muebleSeleccionadoId, -0.2)}
                      title="Bajar objeto"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-lg text-xs font-bold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-acento hover:text-[#F7F0E2]`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                      <span>Bajar</span>
                    </button>
                  </div>
                )}

                {muebleSeleccionadoId && colocados[muebleSeleccionadoId] && (
                  <div className={`inline-flex items-center gap-1 p-0.5 rounded-xl border ${subCardClass}`}>
                    <button
                      type="button"
                      onClick={() => rotarMueble(muebleSeleccionadoId, -Math.PI / 4)}
                      title="Girar objeto a la izquierda"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-lg text-xs font-bold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-acento hover:text-[#F7F0E2]`}
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Girar izq.</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => rotarMueble(muebleSeleccionadoId, Math.PI / 4)}
                      title="Girar objeto a la derecha"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-lg text-xs font-bold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-acento hover:text-[#F7F0E2]`}
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                      <span>Girar der.</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setAgarrarCamara((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl border min-h-11 text-sm font-semibold cursor-pointer transition-colors ${
                    agarrarCamara
                      ? 'bg-acento text-[#F7F0E2] border-acento-oscuro'
                      : `${subCardClass} ${mutedClass}`
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{agarrarCamara ? 'Dejar de girar la sala' : 'Girar la sala'}</span>
                </button>

                <div className={`inline-flex items-center p-0.5 rounded-xl border ${subCardClass}`}>
                  <RotateCw className="w-3 h-3 text-realce mx-1.5" />
                  {VISTAS_CAMARA_3D.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() =>
                        setCamaraVista({
                          azimuth: v.azimuth,
                          polar: v.polar,
                          distance: v.distance
                        })
                      }
                      className={`px-2 py-1 min-h-11 rounded-lg text-xs font-bold cursor-pointer transition-colors ${subCardClass} ${mutedClass} hover:bg-acento hover:text-[#F7F0E2]`}
                    >
                      {v.etiqueta}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => orbitarCamara(0, 0, -1.6)}
                  title="Acercar cámara"
                  className={`w-11 h-11 grid place-items-center rounded-xl border cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(0, 0, 1.6)}
                  title="Alejar cámara"
                  className={`w-11 h-11 grid place-items-center rounded-xl border cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={centrarCamara}
                  title="Centrar cámara"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-11 rounded-xl border min-h-11 text-sm font-semibold cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Centrar</span>
                </button>

                <button
                  type="button"
                  onClick={restaurarPosicionesPorDefecto}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-11 rounded-xl border min-h-11 text-sm font-semibold cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar</span>
                </button>

              </div>
            </div>

            <div
              className="relative w-full h-[540px] sm:h-[620px] rounded-3xl overflow-hidden border-2 border-acento/50 select-none shadow-inner"
              style={{
                background: esVela
                  ? 'radial-gradient(circle at center, #2B1F17 0%, #160F0B 100%)'
                  : 'radial-gradient(circle at center, #E6D6BC 0%, #CBB694 100%)'
              }}
            >
              <div className="absolute top-3 left-3 z-20 pointer-events-none px-3 py-1 rounded-full bg-[#2B1D14]/80 text-[#F7F0E2] text-xs font-bold border border-[#F7EFE2]/20">
                {agarrarCamara
                  ? 'Arrastra para girar la sala'
                  : 'Arrastra un objeto para moverlo'}
              </div>

              <Habitacion3D
                colocados={colocados}
                muebleSeleccionadoId={muebleSeleccionadoId}
                puedeAgarrarCamara={agarrarCamara}
                esVela={esVela}
                camaraVista={camaraVista}
                onSeleccionarMueble={(id) =>
                  setMuebleSeleccionadoId((prev) => (prev === id ? null : id))
                }
                onMoverMueble={moverMueble}
                onRotarMueble={rotarMueble}
                onCambiarAlturaMueble={cambiarAlturaMueble}
                onActualizarCamara={setCamaraVista}
              />

              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-[#2B1D14]/80 text-[#F7F0E2] px-2.5 py-1.5 rounded-2xl border border-[#F7EFE2]/20">
                <Move className="w-3.5 h-3.5 text-[#F5C95A] mr-1" />
                <button
                  type="button"
                  onClick={() => orbitarCamara(0, -0.14)}
                  className="px-2 py-0.5 min-h-11 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-bold cursor-pointer"
                  title="Subir cámara"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(0, 0.14)}
                  className="px-2 py-0.5 min-h-11 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-bold cursor-pointer"
                  title="Bajar cámara"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(-0.22, 0)}
                  className="px-2 py-0.5 min-h-11 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-bold cursor-pointer"
                  title="Orbitar cámara a la izquierda"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(0.22, 0)}
                  className="px-2 py-0.5 min-h-11 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-bold cursor-pointer"
                  title="Orbitar cámara a la derecha"
                >
                  →
                </button>
              </div>
            </div>
          </div>

          <div className={`border rounded-3xl p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <h3 className={`text-base font-bold ${titleClass}`}>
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
                    <MuebleArte id={mueble.id} className="w-14 h-14" />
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

                    <div className={`rounded-2xl border p-4 mb-3 flex items-center justify-center ${subCardClass}`}>
                      <MuebleArte id={mueble.id} className="w-20 h-20" />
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