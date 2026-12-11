import { useState } from 'react';
import {
  ArrowLeft, Home, Store, Check, Sparkles, Eye, EyeOff, RotateCcw,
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
  pestanaInicial = 'habitacion',
  alVolver
}) {
  const [pestana, setPestana] = useState(pestanaInicial);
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
        `Te faltan ${mueble.precio - granos} granitos de café para ${mueble.nombre}. ¡Sigue jugando niveles!`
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
    setMensaje(`¡Has comprado "${mueble.nombre}" y ya está colocado en tu habitación 3D!`);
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
      style={{ color: esVela ? '#F4E9D8' : '#2B1D14' }}
    >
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
              Rincón personal 3D de {usuario}
            </h2>
            <p className={`text-xs ${mutedClass}`}>
              Gana +{GRANOS_POR_NIVEL} granitos por nivel y +{GRANOS_RETO_DIARIO} por reto diario para decorar tu sala
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#F2DFB3] text-[#6E3914] border border-[#D8B872] text-xs sm:text-sm font-black shadow-2xs">
            <GranoCafeIcon className="w-4 h-4 text-[#7E492B]" />
            <span>{granos} granitos</span>
          </div>

          {puedeUsarGranitosPrueba && (
            <button
              type="button"
              onClick={sumarGranosPrueba}
              title={`Añadir granitos de prueba para ${USUARIO_PRUEBA_GRANOS}`}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-2xl border text-xs font-extrabold cursor-pointer transition-colors ${cardClass} hover:bg-[#7E492B] hover:text-[#F7F0E2]`}
            >
              <Coins className="w-3.5 h-3.5 text-[#C87D4B]" />
              <span>+9.999 prueba</span>
            </button>
          )}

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
          <div className={`border rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs sm:text-sm font-bold ${mutedClass}`}>
                {agarrarCamara
                  ? 'Agarrar cámara activado: arrastra para girar alrededor de la habitación.'
                  : muebleSeleccionadoInfo
                    ? esObjetoDeParedSeleccionado
                      ? `Seleccionado: ${muebleSeleccionadoInfo.nombre} · Arrastra para mover, gira o usa Subir/Bajar (o Alt + rueda).`
                      : `Seleccionado: ${muebleSeleccionadoInfo.nombre} · Arrastra para mover o usa Girar izq./der. (o Shift + rueda).`
                    : 'Arrastra un objeto para moverlo o haz clic en él para girarlo o subirlo/bajarlo.'}
              </p>

              <div className="flex items-center gap-1.5 flex-wrap">
                {esObjetoDeParedSeleccionado && (
                  <div className={`inline-flex items-center gap-1 p-0.5 rounded-xl border ${subCardClass}`}>
                    <button
                      type="button"
                      onClick={() => cambiarAlturaMueble(muebleSeleccionadoId, 0.2)}
                      title="Subir objeto"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-[#7E492B] hover:text-[#F7F0E2]`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span>Subir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cambiarAlturaMueble(muebleSeleccionadoId, -0.2)}
                      title="Bajar objeto"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-[#7E492B] hover:text-[#F7F0E2]`}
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
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-[#7E492B] hover:text-[#F7F0E2]`}
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Girar izq.</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => rotarMueble(muebleSeleccionadoId, Math.PI / 4)}
                      title="Girar objeto a la derecha"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${subCardClass} ${titleClass} hover:bg-[#7E492B] hover:text-[#F7F0E2]`}
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                      <span>Girar der.</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setAgarrarCamara((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                    agarrarCamara
                      ? 'bg-[#7E492B] text-[#F7F0E2] border-[#65381F]'
                      : `${subCardClass} ${mutedClass}`
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{agarrarCamara ? 'Agarrar cámara: ON' : 'Agarrar cámara: OFF'}</span>
                </button>

                <div className={`inline-flex items-center p-0.5 rounded-xl border ${subCardClass}`}>
                  <RotateCw className="w-3 h-3 text-[#C87D4B] mx-1.5" />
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
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${subCardClass} ${mutedClass} hover:bg-[#7E492B] hover:text-[#F7F0E2]`}
                    >
                      {v.etiqueta}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => orbitarCamara(0, 0, -1.6)}
                  title="Acercar cámara"
                  className={`p-1.5 rounded-xl border cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(0, 0, 1.6)}
                  title="Alejar cámara"
                  className={`p-1.5 rounded-xl border cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={centrarCamara}
                  title="Centrar cámara"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Centrar</span>
                </button>

                <button
                  type="button"
                  onClick={restaurarPosicionesPorDefecto}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPestana('tienda')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7E492B] hover:bg-[#65381F] text-[#F7F0E2] text-xs font-bold cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Tienda</span>
                </button>
              </div>
            </div>

            <div
              className="relative w-full h-[540px] sm:h-[620px] rounded-3xl overflow-hidden border-2 border-[#7E492B]/50 select-none shadow-inner"
              style={{
                background: esVela
                  ? 'radial-gradient(circle at center, #2B1F17 0%, #160F0B 100%)'
                  : 'radial-gradient(circle at center, #E6D6BC 0%, #CBB694 100%)'
              }}
            >
              <div className="absolute top-3 left-3 z-20 pointer-events-none px-3 py-1 rounded-full bg-[#2B1D14]/80 text-[#F7EFE2] text-[11px] font-extrabold tracking-wide border border-[#F7EFE2]/20">
                {agarrarCamara
                  ? 'CÁMARA DESBLOQUEADA (ARRASTRA PARA GIRAR)'
                  : 'ARRASTRA OBJETOS · GIRA O SUBE/BAJA LOS DE PARED'}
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

              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-[#2B1D14]/80 text-[#F7F0E2] px-2.5 py-1.5 rounded-2xl backdrop-blur-xs border border-[#F7F0E2]/20">
                <Move className="w-3.5 h-3.5 text-[#F5C95A] mr-1" />
                <button
                  type="button"
                  onClick={() => orbitarCamara(0, -0.14)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Subir cámara"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(0, 0.14)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Bajar cámara"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(-0.22, 0)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Orbitar cámara a la izquierda"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => orbitarCamara(0.22, 0)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Orbitar cámara a la derecha"
                >
                  →
                </button>
              </div>
            </div>
          </div>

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
                    <MuebleArte id={mueble.id} className="w-14 h-14" />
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
              const alcanza = granos >= mueble.precio;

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
                      <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-[#F2DFB3] text-[#6E3914]">
                        <GranoCafeIcon className="w-3.5 h-3.5 text-[#7E492B]" />
                        {mueble.precio}
                      </span>
                    </div>

                    <div className={`rounded-2xl border p-4 mb-3 flex items-center justify-center ${subCardClass}`}>
                      <MuebleArte id={mueble.id} className="w-20 h-20" />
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