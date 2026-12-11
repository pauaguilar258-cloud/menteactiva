import { useState, useRef } from 'react';
import {
  ArrowLeft, Home, Store, Check, Sparkles, Eye, EyeOff, RotateCcw,
  Move, ZoomIn, ZoomOut, Compass, Hand
} from 'lucide-react';
import {
  CATALOGO_MUEBLES,
  GRANOS_POR_NIVEL,
  GRANOS_RETO_DIARIO,
  guardarEstadoHabitacion
} from '../utils/tiendaHabitacion';
import MuebleArte, { GranoCafeIcon } from './MuebleArte';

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
  const [modoCamara, setModoCamara] = useState(false);
  const [camara, setCamara] = useState({ x: 0, y: 0, zoom: 1 });
  const [mensaje, setMensaje] = useState('');

  const arrastrandoCamaraRef = useRef(false);
  const origenArrastreRef = useRef({ x: 0, y: 0, camX: 0, camY: 0 });
  const seMovioCamaraRef = useRef(false);

  const esVela = ambienteId === 'vela';
  const granos = estadoHabitacion?.granos || 0;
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
        [mueble.id]: { x: mueble.x, y: mueble.y }
      }
    };
    actualizarHabitacion(nuevoEstado);
    setMuebleSeleccionadoId(mueble.id);
    setModoCamara(false);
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
      setModoCamara(false);
    }
    actualizarHabitacion({
      ...estadoHabitacion,
      colocados: nuevosColocados
    });
  };

  const ajustarCamara = (dx, dy, dz = 0) => {
    setCamara((prev) => {
      const nuevoZoom = Math.min(1.5, Math.max(0.75, Number((prev.zoom + dz).toFixed(2))));
      const maxPan = 180;
      const nuevoX = Math.min(maxPan, Math.max(-maxPan, prev.x + dx));
      const nuevoY = Math.min(maxPan, Math.max(-maxPan, prev.y + dy));
      return { x: nuevoX, y: nuevoY, zoom: nuevoZoom };
    });
  };

  const centrarCamara = () => {
    setCamara({ x: 0, y: 0, zoom: 1 });
  };

  const manejarPointerDownLienzo = (e) => {
    if (modoCamara || e.button === 1) {
      arrastrandoCamaraRef.current = true;
      seMovioCamaraRef.current = false;
      origenArrastreRef.current = {
        x: e.clientX,
        y: e.clientY,
        camX: camara.x,
        camY: camara.y
      };
    }
  };

  const manejarPointerMoveLienzo = (e) => {
    if (!arrastrandoCamaraRef.current) return;
    const dx = e.clientX - origenArrastreRef.current.x;
    const dy = e.clientY - origenArrastreRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      seMovioCamaraRef.current = true;
    }
    const maxPan = 180;
    setCamara((prev) => ({
      ...prev,
      x: Math.min(maxPan, Math.max(-maxPan, origenArrastreRef.current.camX + dx)),
      y: Math.min(maxPan, Math.max(-maxPan, origenArrastreRef.current.camY + dy))
    }));
  };

  const manejarPointerUpLienzo = () => {
    arrastrandoCamaraRef.current = false;
  };

  const moverEnHabitacion = (e) => {
    if (seMovioCamaraRef.current) {
      seMovioCamaraRef.current = false;
      return;
    }
    if (modoCamara || !muebleSeleccionadoId || !colocados[muebleSeleccionadoId]) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    const xLim = Math.min(88, Math.max(12, xPct));
    const yLim = Math.min(84, Math.max(18, yPct));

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
    centrarCamara();
    setMensaje('Objetos recolocados y cámara centrada.');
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
      className="max-w-6xl mx-auto px-3 sm:px-4 py-7 space-y-6"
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
              Rincón personal de {usuario}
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
                {modoCamara
                  ? 'Modo cámara activo: arrastra la sala o usa los botones para mover y acercar.'
                  : muebleSeleccionadoId
                    ? 'Haz clic en cualquier punto del suelo o pared para mover el objeto seleccionado.'
                    : 'Haz clic en un objeto para moverlo, o activa "Mover cámara" para explorar la sala.'}
              </p>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setModoCamara((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    modoCamara
                      ? 'bg-[#7E492B] text-[#F7F0E2] border-[#65381F]'
                      : `${subCardClass} ${mutedClass}`
                  }`}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{modoCamara ? 'Cámara activa' : 'Mover cámara'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => ajustarCamara(0, 0, 0.15)}
                  title="Acercar cámara"
                  className={`p-1.5 rounded-xl border cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(0, 0, -0.15)}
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
                  <span>{Math.round(camara.zoom * 100)}%</span>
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
              onPointerDown={manejarPointerDownLienzo}
              onPointerMove={manejarPointerMoveLienzo}
              onPointerUp={manejarPointerUpLienzo}
              onPointerLeave={manejarPointerUpLienzo}
              className={`relative w-full h-[500px] sm:h-[560px] rounded-3xl overflow-hidden border-2 border-[#7E492B]/50 select-none shadow-inner ${
                modoCamara ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
              }`}
              style={{
                background: esVela
                  ? 'radial-gradient(circle at center, #2B1F17 0%, #160F0B 100%)'
                  : 'radial-gradient(circle at center, #E6D6BC 0%, #CBB694 100%)'
              }}
            >
              {/* Etiqueta de vista isométrica */}
              <div className="absolute top-3 left-3 z-30 pointer-events-none px-3 py-1 rounded-full bg-[#2B1D14]/80 text-[#F7EFE2] text-[11px] font-extrabold tracking-wide border border-[#F7EFE2]/20">
                VISTA ISOMÉTRICA · CÁMARA LIBRE ({camara.x}, {camara.y})
              </div>

              <div
                onClick={moverEnHabitacion}
                className="relative w-full h-full transition-transform duration-150 ease-out"
                style={{
                  transform: `translate(${camara.x}px, ${camara.y}px) scale(${camara.zoom})`,
                  transformOrigin: 'center center'
                }}
              >
                <svg
                  viewBox="0 0 1000 640"
                  className="w-full h-full pointer-events-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Sombra bajo el cubo isométrico */}
                  <polygon
                    points="500,610 110,380 500,150 890,380"
                    fill="#1C120C"
                    opacity={esVela ? '0.45' : '0.2'}
                  />

                  {/* Pared trasera izquierda con grosor */}
                  <polygon
                    points="135,140 500,340 500,364 135,164"
                    fill={esVela ? '#5C4230' : '#C7A97E'}
                    stroke="#4A2E1B"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="135,164 500,364 500,190 135,0"
                    fill={esVela ? '#3B2A1E' : '#EAD9BE'}
                    stroke="#6E4E32"
                    strokeWidth="2"
                  />

                  {/* Pared trasera derecha con grosor */}
                  <polygon
                    points="865,140 500,340 500,364 865,164"
                    fill={esVela ? '#4D3627' : '#B5966B'}
                    stroke="#4A2E1B"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="865,164 500,364 500,190 865,0"
                    fill={esVela ? '#312218' : '#DEC8A6'}
                    stroke="#6E4E32"
                    strokeWidth="2"
                  />

                  {/* Suelo isométrico principal */}
                  <polygon
                    points="500,590 135,375 500,160 865,375"
                    fill={esVela ? '#4A3222' : '#CFA06E'}
                    stroke="#5C361E"
                    strokeWidth="3.5"
                  />

                  {/* Cuadrícula isométrica en el suelo */}
                  {[0.25, 0.5, 0.75].map((t) => {
                    const xA = 135 + (500 - 135) * t;
                    const yA = 375 + (160 - 375) * t;
                    const xB = 500 + (865 - 500) * t;
                    const yB = 590 + (375 - 590) * t;

                    const xC = 500 + (865 - 500) * t;
                    const yC = 160 + (375 - 160) * t;
                    const xD = 135 + (500 - 135) * t;
                    const yD = 375 + (590 - 375) * t;

                    return (
                      <g key={t} opacity="0.55">
                        <line
                          x1={xA}
                          y1={yA}
                          x2={xB}
                          y2={yB}
                          stroke={esVela ? '#331F13' : '#A87747'}
                          strokeWidth="1.5"
                        />
                        <line
                          x1={xC}
                          y1={yC}
                          x2={xD}
                          y2={yD}
                          stroke={esVela ? '#331F13' : '#A87747'}
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}

                  {/* Ventana isométrica izquierda */}
                  <polygon
                    points="230,145 315,192 315,124 230,77"
                    fill={esVela ? '#222F45' : '#C9E4EE'}
                    stroke="#5C361E"
                    strokeWidth="4"
                  />
                  <line x1="272" y1="100" x2="272" y2="168" stroke="#5C361E" strokeWidth="2.5" />
                  <line x1="230" y1="111" x2="315" y2="158" stroke="#5C361E" strokeWidth="2.5" />

                  {/* Ventana isométrica derecha */}
                  <polygon
                    points="685,192 770,145 770,77 685,124"
                    fill={esVela ? '#222F45' : '#F7E5BE'}
                    stroke="#5C361E"
                    strokeWidth="4"
                  />
                  <line x1="727" y1="100" x2="727" y2="168" stroke="#5C361E" strokeWidth="2.5" />
                  <line x1="685" y1="158" x2="770" y2="111" stroke="#5C361E" strokeWidth="2.5" />
                </svg>

                {mueblesColocadosLista.map((mueble) => {
                  const pos = colocados[mueble.id];
                  const seleccionado = muebleSeleccionadoId === mueble.id;
                  const esAlfombra =
                    mueble.id === 'alfombra-tejida' || mueble.id === 'tapete-redondo';
                  const esGuirnalda = mueble.id === 'guirnalda-luces';

                  return (
                    <button
                      key={mueble.id}
                      type="button"
                      onClick={(ev) => {
                        if (modoCamara) return;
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
                        zIndex: esAlfombra ? 2 : Math.round(pos.y) + 5
                      }}
                      className={`absolute transition-transform duration-150 rounded-2xl p-1 ${
                        modoCamara ? 'cursor-grab' : 'cursor-pointer'
                      } ${
                        seleccionado
                          ? 'ring-2 ring-[#F5C95A] bg-[#F7EFE2]/25 scale-105'
                          : 'hover:scale-105'
                      }`}
                    >
                      <MuebleArte
                        id={mueble.id}
                        className={
                          esGuirnalda
                            ? 'w-32 h-14 sm:w-44 sm:h-16 drop-shadow-md'
                            : esAlfombra
                              ? 'w-32 h-18 sm:w-44 sm:h-22 drop-shadow-sm'
                              : 'w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md'
                        }
                      />
                    </button>
                  );
                })}
              </div>

              <div className="absolute bottom-3 right-3 z-30 flex items-center gap-1 bg-[#2B1D14]/80 text-[#F7F0E2] px-2.5 py-1.5 rounded-2xl backdrop-blur-xs border border-[#F7F0E2]/20">
                <Move className="w-3.5 h-3.5 text-[#F5C95A] mr-1" />
                <button
                  type="button"
                  onClick={() => ajustarCamara(0, -40)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara arriba"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(0, 40)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara abajo"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(-40, 0)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara izquierda"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(40, 0)}
                  className="px-2 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara derecha"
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