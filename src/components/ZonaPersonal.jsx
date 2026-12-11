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
      const nuevoZoom = Math.min(1.45, Math.max(0.8, Number((prev.zoom + dz).toFixed(2))));
      const maxPan = 150;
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
    const maxPan = 150;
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

    const xLim = Math.min(90, Math.max(10, xPct));
    const yLim = Math.min(86, Math.max(16, yPct));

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
          {/* Escenario amplio 2D isométrico con cámara */}
          <div className={`border rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs sm:text-sm font-bold ${mutedClass}`}>
                {modoCamara
                  ? 'Modo cámara activo: arrastra la sala o usa los controles para mover y acercar la vista.'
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
                  onClick={() => ajustarCamara(0, 0, 0.12)}
                  title="Acercar cámara"
                  className={`p-1.5 rounded-xl border cursor-pointer ${subCardClass} ${mutedClass}`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(0, 0, -0.12)}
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

            {/* Marco exterior de ventana de cámara */}
            <div
              onPointerDown={manejarPointerDownLienzo}
              onPointerMove={manejarPointerMoveLienzo}
              onPointerUp={manejarPointerUpLienzo}
              onPointerLeave={manejarPointerUpLienzo}
              className={`relative w-full h-[460px] sm:h-[540px] rounded-3xl overflow-hidden border-2 border-[#7E492B]/40 select-none shadow-inner ${
                modoCamara ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
              }`}
              style={{
                background: esVela
                  ? 'radial-gradient(circle at center, #261B14 0%, #17100C 100%)'
                  : 'radial-gradient(circle at center, #E6D8C0 0%, #D4C1A1 100%)'
              }}
            >
              {/* Contenedor transformable de la cámara */}
              <div
                onClick={moverEnHabitacion}
                className="relative w-full h-full transition-transform duration-150 ease-out"
                style={{
                  transform: `translate(${camara.x}px, ${camara.y}px) scale(${camara.zoom})`,
                  transformOrigin: 'center center'
                }}
              >
                {/* Sala isométrica elevada (rombo con paredes con grosor) */}
                <svg
                  viewBox="0 0 1000 620"
                  className="w-full h-full pointer-events-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Sombra exterior bajo la sala */}
                  <polygon
                    points="500,595 110,365 500,135 890,365"
                    fill="#1C120C"
                    opacity={esVela ? '0.45' : '0.18'}
                  />

                  {/* Pared trasera izquierda (grosor isométrico) */}
                  <polygon
                    points="135,140 500,340 500,362 135,162"
                    fill={esVela ? '#5C4230' : '#C7A97E'}
                    stroke={esVela ? '#3A281C' : '#8C6D46'}
                    strokeWidth="2"
                  />
                  <polygon
                    points="135,162 500,362 500,195 135,5"
                    fill={esVela ? '#3B2A1E' : '#EAD9BE'}
                    stroke={esVela ? '#281C14' : '#B89B72'}
                    strokeWidth="2"
                  />

                  {/* Pared trasera derecha */}
                  <polygon
                    points="865,140 500,340 500,362 865,162"
                    fill={esVela ? '#4D3627' : '#B5966B'}
                    stroke={esVela ? '#3A281C' : '#8C6D46'}
                    strokeWidth="2"
                  />
                  <polygon
                    points="865,162 500,362 500,195 865,5"
                    fill={esVela ? '#312218' : '#DEC8A6'}
                    stroke={esVela ? '#281C14' : '#B89B72'}
                    strokeWidth="2"
                  />

                  {/* Suelo isométrico principal */}
                  <polygon
                    points="500,575 135,360 500,145 865,360"
                    fill={esVela ? '#493121' : '#CFA06E'}
                    stroke="#6E4226"
                    strokeWidth="3"
                  />

                  {/* Líneas de tablones isométricos sutiles */}
                  {[0.2, 0.4, 0.6, 0.8].map((t) => {
                    const x1 = 135 + (500 - 135) * t;
                    const y1 = 360 + (145 - 360) * t;
                    const x2 = 500 + (865 - 500) * t;
                    const y2 = 575 + (360 - 575) * t;
                    return (
                      <line
                        key={`p1-${t}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={esVela ? '#362317' : '#B58554'}
                        strokeWidth="1.5"
                        opacity="0.65"
                      />
                    );
                  })}

                  {/* Ventana isométrica en pared izquierda */}
                  <polygon
                    points="235,145 315,189 315,126 235,82"
                    fill={esVela ? '#222F45' : '#C9E4EE'}
                    stroke="#6E4226"
                    strokeWidth="4"
                  />
                  <line
                    x1="275"
                    y1="104"
                    x2="275"
                    y2="167"
                    stroke="#6E4226"
                    strokeWidth="2.5"
                  />
                  <line
                    x1="235"
                    y1="113"
                    x2="315"
                    y2="157"
                    stroke="#6E4226"
                    strokeWidth="2.5"
                  />

                  {/* Ventana isométrica en pared derecha */}
                  <polygon
                    points="685,189 765,145 765,82 685,126"
                    fill={esVela ? '#222F45' : '#F7E5BE'}
                    stroke="#6E4226"
                    strokeWidth="4"
                  />
                  <line
                    x1="725"
                    y1="104"
                    x2="725"
                    y2="167"
                    stroke="#6E4226"
                    strokeWidth="2.5"
                  />
                  <line
                    x1="685"
                    y1="157"
                    x2="765"
                    y2="113"
                    stroke="#6E4226"
                    strokeWidth="2.5"
                  />
                </svg>

                {/* Objetos colocados con profundidad y sombra */}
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

              {/* Controles rápidos de dirección de cámara en esquina inferior derecha */}
              <div className="absolute bottom-3 right-3 z-30 flex items-center gap-1 bg-[#2B1D14]/75 text-[#F7F0E2] px-2.5 py-1.5 rounded-2xl backdrop-blur-xs border border-[#F7F0E2]/20">
                <Move className="w-3.5 h-3.5 text-[#F5C95A] mr-1" />
                <button
                  type="button"
                  onClick={() => ajustarCamara(0, -35)}
                  className="px-1.5 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara arriba"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(0, 35)}
                  className="px-1.5 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara abajo"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(-35, 0)}
                  className="px-1.5 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara izquierda"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => ajustarCamara(35, 0)}
                  className="px-1.5 py-0.5 rounded-lg hover:bg-[#F7F0E2]/15 text-xs font-extrabold cursor-pointer"
                  title="Mover cámara derecha"
                >
                  →
                </button>
              </div>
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