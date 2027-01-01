import { useState } from 'react';
import { Check, Lock, Palette, PawPrint } from 'lucide-react';
import { HABITACIONES, PAREDES_CASA, SUELOS, ZONAS } from '../data/casa';
import { colorPorId, coloresDe } from '../data/colores';
import { CATALOGO_MUEBLES } from '../data/muebles';
import { adopcionesGratis, cuantosTiene, estaAbierta, precioDe } from '../utils/casa';
import Colores from './Colores';
import MuebleArte, { GranoCafeIcon } from './MuebleArte';
import MuestraEstilo from './MuestraEstilo';

const ESTILOS_EN_VENTA = [
  { id: 'suelos', titulo: 'Suelos', lista: SUELOS.filter((e) => !e.exterior) },
  { id: 'paredes', titulo: 'Paredes', lista: PAREDES_CASA.filter((e) => !e.exterior) },
  { id: 'fuera', titulo: 'Para la terraza y el jardín', lista: [...SUELOS, ...PAREDES_CASA].filter((e) => e.exterior) }
];

function Precio({ children }) {
  return (
    <span className="shrink-0 inline-flex items-center gap-1 text-sm font-bold tabular-nums px-2.5 py-1 rounded-full bg-[#F2DFB3] text-[#6E3914]">
      <GranoCafeIcon className="w-3.5 h-3.5" /> {children}
    </span>
  );
}

function BotonComprar({ precio, granos, texto = 'Comprar', suave = false, ...resto }) {
  const faltan = precio - granos;
  return (
    <button
      type="button"
      disabled={faltan > 0}
      className={`flex-1 min-h-11 px-3 rounded-xl text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-default ${
        suave ? 'border border-linea bg-papel2 text-tinta enabled:hover:bg-papel3' : 'bg-acento text-[#F7F0E2] enabled:hover:bg-acento-oscuro'
      }`}
      {...resto}
    >
      {faltan > 0 ? `Faltan ${faltan}` : texto}
    </button>
  );
}

function FichaMueble({ mueble, estado, acciones }) {
  const [color, setColor] = useState(null);
  const [eligiendo, setEligiendo] = useState(false);
  const tiene = cuantosTiene(estado, mueble.id);
  const precio = precioDe(estado, mueble);
  return (
    <article className="border border-linea rounded-3xl p-3 sm:p-4 bg-papel flex flex-col gap-3">
      <div className="relative rounded-2xl border border-linea bg-papel2 grid place-items-center p-2">
        <MuebleArte id={mueble.id} color={color} className="w-full max-w-40 aspect-square" />
        {tiene > 0 && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-[#DCE6D5] text-[#2B461F]">
            <Check className="w-3 h-3" /> {tiene > 1 ? `Tienes ${tiene}` : 'Lo tienes'}
          </span>
        )}
        {coloresDe(mueble.id).length > 0 && (
          <button
            type="button"
            aria-label={`Elegir color de ${mueble.nombre}`}
            aria-expanded={eligiendo}
            onClick={() => setEligiendo(!eligiendo)}
            className="absolute bottom-1 right-1 w-11 h-11 grid place-items-center cursor-pointer"
          >
            <span className={`w-9 h-9 grid place-items-center rounded-full border border-linea transition-colors ${eligiendo ? 'bg-acento text-[#F7F0E2]' : 'bg-papel text-tinta'}`}>
              <Palette className="w-4 h-4" />
            </span>
          </button>
        )}
      </div>
      {eligiendo && (
        <div className="aparecer">
          <p className="text-sm text-tinta2">Color: {colorPorId(color)?.nombre ?? 'Original'}</p>
          <Colores tipo={mueble.id} elegido={color} alElegir={setColor} className="flex flex-wrap -mx-1" />
        </div>
      )}
      <div className="flex-1 space-y-1">
        <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
          <h3 className="text-base font-bold text-tinta leading-snug">{mueble.nombre}</h3>
          <Precio>{precio || 'Gratis'}</Precio>
        </div>
        <p className="text-sm text-tinta2 leading-snug">{mueble.descripcion}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {tiene > 0 && (
          <button
            type="button"
            onClick={() => acciones.verMueble(mueble.id)}
            className="flex-1 min-h-11 px-3 rounded-xl bg-[#DCE6D5] text-[#2B461F] text-sm font-semibold cursor-pointer"
          >
            Ver
          </button>
        )}
        <BotonComprar
          precio={precio}
          granos={estado.granos}
          texto={mueble.mascota ? (tiene && 'Adoptar más') || 'Adoptar' : (tiene && 'Comprar más') || 'Comprar'}
          suave={tiene > 0}
          onClick={() => acciones.comprarMueble(mueble, color)}
        />
      </div>
    </article>
  );
}

// Aviso de que la habitación de esa zona sigue cerrada
function HabitacionCerrada({ zona, estado, acciones }) {
  const suyas = HABITACIONES.filter((h) => h.zona === zona);
  if (!suyas.length || suyas.some((h) => estaAbierta(estado, h.id))) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-linea rounded-2xl bg-papel2 px-4 py-3">
      <p className="flex items-center gap-2 text-sm text-tinta">
        <Lock className="w-4 h-4 shrink-0 text-realce" />
        {suyas.map((h) => `${h.nombre} se abre con ${h.precio} granitos`).join('. ')}
      </p>
      <button
        type="button"
        onClick={() => acciones.verSala(suyas[0].id)}
        className="min-h-11 text-sm font-semibold text-realce cursor-pointer"
      >
        Ver la habitación
      </button>
    </div>
  );
}

function AvisoAdopciones({ estado }) {
  const quedan = adopcionesGratis(estado);
  return (
    <p className="flex items-center gap-2 border border-linea rounded-2xl bg-papel2 px-4 py-3 text-sm text-tinta">
      <PawPrint className="w-4 h-4 shrink-0 text-realce" />
      {
        {
          0: 'Ya has adoptado a tus dos mascotas gratis. Las siguientes cuestan granitos',
          1: 'Te queda una mascota gratis por adoptar',
          2: 'Las dos primeras mascotas que adoptes son gratis'
        }[quedan]
      }
    </p>
  );
}

export default function Tienda({ estado, acciones, zonaInicial, alCambiarZona }) {
  const [zona, setZona] = useState(zonaInicial);
  const elegirZona = (id) => {
    setZona(id);
    alCambiarZona(id);
  };

  const chips = [{ id: 'todo', nombre: 'Todo' }, { id: 'estilos', nombre: 'Suelos y paredes' }, ...ZONAS];
  const grupos = ZONAS.filter((z) => zona === 'todo' || z.id === zona);

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Secciones de la tienda"
        className="flex sm:flex-wrap gap-2 overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none]"
      >
        {chips.map(({ id, nombre }) => (
          <button
            key={id}
            type="button"
            aria-pressed={zona === id}
            onClick={() => elegirZona(id)}
            className={`shrink-0 min-h-11 px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              zona === id ? 'bg-acento text-[#F7F0E2]' : 'border border-linea bg-papel text-tinta2 hover:bg-papel3'
            }`}
          >
            {nombre}
          </button>
        ))}
      </div>

      {zona === 'estilos' ? (
        <div className="aparecer space-y-7">
          <p className="text-sm text-tinta2 px-1">
            Lo que compres vale para todas las habitaciones. Se cambia en Mi casa, debajo de cada una.
          </p>
          {ESTILOS_EN_VENTA.map(({ id, titulo, lista }) => (
            <section key={id} className="space-y-3">
              <h3 className="text-lg font-bold text-tinta px-1">{titulo}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                {lista.map((estilo) => (
                  <article key={estilo.id} className="border border-linea rounded-3xl p-3 bg-papel flex flex-col gap-2.5">
                    <MuestraEstilo id={estilo.id} className="w-full aspect-square rounded-2xl border border-linea" />
                    <div className="flex-1 flex flex-wrap items-start justify-between gap-1">
                      <h4 className="text-sm font-bold text-tinta">{estilo.nombre}</h4>
                      <Precio>{estilo.precio}</Precio>
                    </div>
                    {estado.estilosComprados.includes(estilo.id) ? (
                      <p className="min-h-11 grid place-items-center rounded-xl bg-[#DCE6D5] text-[#2B461F] text-sm font-semibold">
                        Comprado
                      </p>
                    ) : (
                      <BotonComprar precio={estilo.precio} granos={estado.granos} onClick={() => acciones.comprarEstilo(estilo)} />
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div key={zona} className="aparecer space-y-7">
          {grupos.map(({ id, nombre }) => (
            <section key={id} className="space-y-3">
              {zona === 'todo' && <h3 className="text-lg font-bold text-tinta px-1">{nombre}</h3>}
              {zona !== 'todo' && <HabitacionCerrada zona={id} estado={estado} acciones={acciones} />}
              {id === 'mascotas' && <AvisoAdopciones estado={estado} />}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {CATALOGO_MUEBLES.filter((m) => m.zona === id).map((mueble) => (
                  <FichaMueble key={mueble.id} mueble={mueble} estado={estado} acciones={acciones} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
