import { useMemo, useState } from 'react';
import {
  Bath, BedDouble, CookingPot, Dumbbell, Gamepad2, Laptop, Library, LocateFixed, Lock, LockOpen, PackageMinus,
  PackagePlus, RotateCcw, RotateCw, Sofa, Store, Trees, Umbrella, Utensils, WashingMachine, ZoomIn, ZoomOut
} from 'lucide-react';
import { HABITACIONES, PAREDES_CASA, SUELOS, habitacion, llamada } from '../data/casa';
import { muebleDe, seCuelga } from '../data/muebles';
import { claseDeEstilo, esDeSerie, estaAbierta, estiloDe, estiloPorId, objetosDe, salaDe, sirveEn, tieneEstilo } from '../utils/casa';
import { CIELOS, momentoDelDia } from '../utils/momento';
import Habitacion3D, { VISTA_INICIAL } from './Habitacion3D';
import LimiteErrores from './LimiteErrores';
import MuebleArte, { GranoCafeIcon } from './MuebleArte';
import MuestraEstilo from './MuestraEstilo';

const ICONOS = {
  salon: Sofa,
  cocina: CookingPot,
  comedor: Utensils,
  bano: Bath,
  dormitorio: BedDouble,
  lavadero: WashingMachine,
  estudio: Laptop,
  terraza: Umbrella,
  biblioteca: Library,
  gimnasio: Dumbbell,
  juegos: Gamepad2,
  jardin: Trees
};

function Boton({ icono: Icono, etiqueta, principal = false, children, ...resto }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      className={`inline-flex items-center gap-2 min-h-11 px-4 rounded-xl text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-default ${
        principal ? 'bg-acento hover:bg-acento-oscuro text-[#F7F0E2]' : 'border border-linea bg-papel2 hover:bg-papel3 text-tinta'
      }`}
      {...resto}
    >
      {Icono && <Icono className="w-4 h-4" />} {children}
    </button>
  );
}

function Plano({ estado, sala, alCambiarSala }) {
  return (
    <div
      role="group"
      aria-label="Habitaciones"
      className="flex sm:grid sm:grid-cols-6 gap-2 overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none]"
    >
      {HABITACIONES.map(({ id, nombre, precio }) => {
        const Icono = ICONOS[id];
        const abierta = estaAbierta(estado, id);
        const activa = id === sala;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={activa}
            onClick={(e) => {
              e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
              alCambiarSala(id);
            }}
            className={`shrink-0 w-26 sm:w-auto h-18 px-2 rounded-2xl border flex flex-col items-center justify-center gap-1 text-sm cursor-pointer transition-colors ${
              activa ? 'border-acento bg-acento text-[#F7F0E2] font-bold' : 'border-linea bg-papel text-tinta font-semibold hover:bg-papel3'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Icono className="w-5 h-5" />
              {!abierta && (
                <span className={`inline-flex items-center gap-0.5 text-xs ${activa ? '' : 'text-tinta2'}`}>
                  <Lock className="w-3 h-3" /> {precio}
                </span>
              )}
            </span>
            <span className="whitespace-nowrap">{nombre}</span>
          </button>
        );
      })}
    </div>
  );
}

function FilaEstilos({ titulo, lista, enUso, estado, sala, alElegir }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-tinta2 mb-2">{titulo}</h4>
      <div className="flex items-start gap-2.5 overflow-x-auto -mx-4 px-4 pb-2">
        {lista.map(({ id, nombre, precio }) => {
          const suyo = tieneEstilo(estado, sala, id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={enUso === id}
              onClick={() => alElegir(id)}
              className="shrink-0 w-20 text-center cursor-pointer"
            >
              <span
                className={`block rounded-2xl p-1 border-2 transition-colors ${enUso === id ? 'border-acento' : 'border-transparent'}`}
              >
                <MuestraEstilo id={id} className="w-full aspect-square rounded-xl border border-linea" />
              </span>
              <span className="block mt-1 text-xs font-semibold text-tinta leading-tight">{nombre}</span>
              <span className="flex items-center justify-center gap-1 text-xs text-tinta2">
                {suyo ? (
                  enUso === id && 'Puesto'
                ) : (
                  <>
                    <GranoCafeIcon className="w-3 h-3 text-realce" /> {precio}
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Objetos({ estado, sala, elegido, acciones, alElegir }) {
  const [grupo, setGrupo] = useState('aqui');
  const { zona } = habitacion(sala);
  const suyos = estado.comprados.filter(muebleDe);
  const donde = (id) => {
    const sitio = estado.colocados[id];
    if (!sitio) return 'guardados';
    return salaDe(sitio) === sala ? 'aqui' : 'otras';
  };
  const grupos = [
    ['aqui', 'Aquí'],
    ['guardados', 'Guardados'],
    ['otras', 'En otras habitaciones']
  ].map(([id, titulo]) => ({ id, titulo, ids: suyos.filter((mueble) => donde(mueble) === id) }));
  const { ids } = grupos.find((g) => g.id === grupo);
  const vacio = {
    aqui: `No hay nada en ${llamada(habitacion(sala))} todavía`,
    guardados: 'No tienes nada guardado',
    otras: 'No hay nada en las demás habitaciones'
  }[grupo];

  return (
    <section className="border border-linea rounded-3xl p-4 sm:p-5 bg-papel space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-tinta">Tus objetos</h3>
        {grupo === 'aqui' && ids.length > 1 && (
          <button
            type="button"
            onClick={() => acciones.guardar(ids)}
            className="min-h-11 text-sm font-semibold text-realce cursor-pointer"
          >
            Guardar todo y vaciar
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {grupos.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={g.id === grupo}
            onClick={() => setGrupo(g.id)}
            className={`min-h-11 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              g.id === grupo ? 'bg-acento text-[#F7F0E2]' : 'border border-linea bg-papel2 text-tinta2 hover:bg-papel3'
            }`}
          >
            {g.titulo} <span className="tabular-nums">{g.ids.length}</span>
          </button>
        ))}
      </div>

      {ids.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 py-2">
          <p className="text-sm text-tinta2">{vacio}</p>
          <Boton icono={Store} onClick={() => acciones.irALaTienda(zona)}>
            Ver muebles en la tienda
          </Boton>
        </div>
      ) : (
        <div key={`${sala}-${grupo}`} className="aparecer grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {ids.map((id) => (
            <div
              key={id}
              className={`rounded-2xl border p-3 flex flex-col items-center text-center gap-1.5 bg-papel2 transition-colors ${
                id === elegido ? 'border-acento' : 'border-linea'
              }`}
            >
              <button
                type="button"
                disabled={grupo !== 'aqui'}
                onClick={() => alElegir(id)}
                className="flex-1 flex flex-col items-center enabled:cursor-pointer"
              >
                <MuebleArte id={muebleDe(id).id} className="w-24 h-24" />
                <span className="text-sm font-semibold text-tinta leading-tight">{muebleDe(id).nombre}</span>
                {grupo === 'otras' && (
                  <span className="text-xs text-tinta2">En {llamada(habitacion(salaDe(estado.colocados[id])))}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => (grupo === 'aqui' ? acciones.guardar([id]) : acciones.ponerAqui(id))}
                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl min-h-11 text-sm font-semibold cursor-pointer transition-colors ${
                  grupo === 'aqui' ? 'border border-linea text-tinta hover:bg-papel3' : 'bg-acento hover:bg-acento-oscuro text-[#F7F0E2]'
                }`}
              >
                {{ aqui: 'Guardar', guardados: 'Poner aquí', otras: 'Traer aquí' }[grupo]}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function fondoDe(exterior, esVela) {
  if (exterior) {
    const { cielo, monte } = CIELOS[esVela ? 'noche' : momentoDelDia()];
    return `linear-gradient(${cielo} 0%, ${cielo} 35%, ${monte} 100%)`;
  }
  return esVela
    ? 'radial-gradient(circle at 50% 45%, #4a3527 0%, #1d140e 100%)'
    : 'radial-gradient(circle at 50% 45%, #fbf3e2 0%, #dcc9a6 100%)';
}

export default function MiCasa({ estado, acciones, sala, alCambiarSala, elegido, alElegir, esVela }) {
  const [camaraVista, setCamaraVista] = useState(VISTA_INICIAL);
  const [prueba, setPrueba] = useState(null);

  const { precio, exterior, zona } = habitacion(sala);
  const abierta = estaAbierta(estado, sala);
  const faltan = precio - estado.granos;
  const puesto = estiloDe(estado, sala);
  const visto = { ...puesto, ...(prueba && { [claseDeEstilo(prueba)]: prueba }) };
  const colocados = useMemo(() => objetosDe(estado, sala), [estado, sala]);
  const vacia = Object.keys(colocados).length === 0;
  const estiloPrueba = prueba && estiloPorId(prueba);

  const cambiarSala = (id) => {
    setPrueba(null);
    alCambiarSala(id);
  };

  // Lo que ya se tiene se pone al momento; lo demás se ve puesto antes de comprarlo
  const elegirEstilo = (id) => {
    alElegir(null);
    if (!tieneEstilo(estado, sala, id)) setPrueba(id);
    else {
      setPrueba(null);
      acciones.ponerEstilo(id);
    }
  };

  const acercarCamara = (cambio) => {
    setCamaraVista((prev) => ({ ...prev, distance: Math.max(7, Math.min(26, prev.distance + cambio)) }));
  };

  const pintarBarra = () => {
    if (!abierta) {
      return (
        <>
          <p className="text-sm text-tinta2">
            {faltan > 0 ? `Te faltan ${faltan} granitos para abrir ${llamada(habitacion(sala))}` : `Ya puedes abrir ${llamada(habitacion(sala))} y amueblar a tu gusto`}
          </p>
          <Boton icono={LockOpen} principal disabled={faltan > 0} onClick={() => acciones.abrirSala(sala)}>
            Desbloquear por {precio} granitos
          </Boton>
        </>
      );
    }
    if (prueba) {
      const caro = estiloPrueba.precio - estado.granos;
      return (
        <>
          <p className="text-sm text-tinta2">
            Así queda <span className="font-bold text-tinta">{estiloPrueba.nombre}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Boton onClick={() => setPrueba(null)}>Quitar</Boton>
            <Boton
              principal
              disabled={caro > 0}
              onClick={() => {
                acciones.comprarEstilo(estiloPrueba, true);
                setPrueba(null);
              }}
            >
              {caro > 0 ? `Faltan ${caro} granitos` : `Comprar por ${estiloPrueba.precio} granitos`}
            </Boton>
          </div>
        </>
      );
    }
    if (elegido && colocados[elegido]) {
      return (
        <>
          <p className="font-bold text-tinta">{muebleDe(elegido).nombre}</p>
          <div className="flex flex-wrap gap-2">
            {!seCuelga(elegido) && (
              <>
                <Boton icono={RotateCcw} etiqueta="Girar a un lado" onClick={() => acciones.girar(elegido, -Math.PI / 4)}>
                  Girar
                </Boton>
                <Boton icono={RotateCw} etiqueta="Girar al otro lado" onClick={() => acciones.girar(elegido, Math.PI / 4)}>
                  Girar
                </Boton>
              </>
            )}
            <Boton icono={PackageMinus} onClick={() => acciones.guardar([elegido])}>
              Guardar
            </Boton>
          </div>
        </>
      );
    }
    if (vacia) {
      return (
        <>
          <p className="text-sm text-tinta2">Esta habitación está vacía</p>
          <Boton icono={PackagePlus} principal onClick={() => acciones.irALaTienda(zona)}>
            Buscar muebles
          </Boton>
        </>
      );
    }
    return (
      <p className="text-sm text-tinta2">
        Arrastra un objeto para moverlo. Arrastra fuera de los objetos para girar la habitación y pellizca para acercarte.
      </p>
    );
  };

  return (
    <div className="space-y-5">
      <Plano estado={estado} sala={sala} alCambiarSala={cambiarSala} />

      <div className="rounded-3xl border border-linea overflow-hidden bg-papel">
        <div
          className="relative w-full aspect-square max-h-[min(68vh,640px)] min-h-80 select-none"
          style={{ background: fondoDe(exterior, esVela) }}
        >
          <LimiteErrores
            titulo="La habitación no se ha podido dibujar"
            texto="Este navegador no ha podido abrir la vista en 3D. Tus objetos y granitos siguen guardados."
          >
            <Habitacion3D
              sala={sala}
              suelo={visto.suelo}
              pared={visto.pared}
              colocados={colocados}
              muebleSeleccionadoId={elegido}
              esVela={esVela}
              camaraVista={camaraVista}
              onSeleccionarMueble={alElegir}
              onMoverMueble={acciones.mover}
              onActualizarCamara={setCamaraVista}
            />
          </LimiteErrores>

          <div className="absolute top-3 right-3 flex flex-col rounded-2xl border border-linea bg-papel overflow-hidden">
            {[
              ['Acercar', ZoomIn, () => acercarCamara(-2)],
              ['Alejar', ZoomOut, () => acercarCamara(2)],
              ['Centrar la habitación', LocateFixed, () => setCamaraVista({ ...VISTA_INICIAL })]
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

        <div className="border-t border-linea px-4 py-3 min-h-17">
          <div
            key={`${sala}-${abierta}-${prueba || elegido || ''}`}
            className="aparecer flex flex-wrap items-center justify-between gap-x-4 gap-y-2 min-h-11"
          >
            {pintarBarra()}
          </div>
        </div>
      </div>

      {abierta && (
        <>
          <section className="border border-linea rounded-3xl p-4 sm:p-5 bg-papel space-y-4">
            <h3 className="text-lg font-bold text-tinta">{exterior ? 'Suelo y vallas' : 'Suelo y paredes'}</h3>
            {[
              ['Suelo', SUELOS, 'suelo'],
              [exterior ? 'Vallas' : 'Paredes', PAREDES_CASA, 'pared']
            ].map(([titulo, lista, clase]) => (
              <FilaEstilos
                key={`${sala}-${clase}`}
                titulo={titulo}
                // El de serie va el primero
                lista={lista.filter((e) => sirveEn(sala, e)).sort((a, b) => esDeSerie(sala, b.id) - esDeSerie(sala, a.id))}
                enUso={visto[clase]}
                estado={estado}
                sala={sala}
                alElegir={elegirEstilo}
              />
            ))}
          </section>

          <Objetos estado={estado} sala={sala} elegido={elegido} acciones={acciones} alElegir={alElegir} />
        </>
      )}
    </div>
  );
}
