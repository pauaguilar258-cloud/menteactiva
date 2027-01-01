import { useState } from 'react';
import { Coins, Eraser } from 'lucide-react';
import { habitacion, llamada } from '../data/casa';
import { muebleDe, tipoDe } from '../data/muebles';
import { claseDeEstilo, idParaOtro, objetosDe, precioDe, salaDe, salaPara } from '../utils/casa';
import { GRANOS_NIVEL_DEL_DIA, GRANOS_POR_NIVEL, GRANOS_RETO_DIARIO, guardarEstadoHabitacion } from '../utils/tiendaHabitacion';
import { buscarHueco } from './colocacion3D';
import MiCasa from './MiCasa';
import Tienda from './Tienda';

const USUARIO_PRUEBA_GRANOS = 'Paupito_';

// La casa y la tienda son dos pantallas: esto recuerda por dónde se iba al pasar de una a otra
const recuerdo = { sala: null, zona: 'todo', elegido: null };

export default function ZonaPersonal({
  usuario = 'Invitado',
  estadoHabitacion: estado,
  setEstadoHabitacion,
  ambienteId = 'cafecito',
  pestana = 'habitacion',
  setPestana,
  alAvisar
}) {
  const [sala, setSala] = useState(recuerdo.sala);
  const [elegido, setElegido] = useState(recuerdo.elegido);

  const actualizar = (cambios) => setEstadoHabitacion(guardarEstadoHabitacion(usuario, { ...estado, ...cambios }));
  const pagar = (precio) => ({ granos: estado.granos - precio });

  const irASala = (id) => {
    recuerdo.sala = id;
    setSala(id);
    setElegido(null);
  };

  const colocar = (id, enSala) => {
    // Al cambiar de sitio no se cuenta a sí mismo como estorbo
    const puestos = objetosDe(estado, enSala);
    delete puestos[id];
    return { ...estado.colocados, [id]: buscarHueco(id, enSala, puestos) };
  };

  const acciones = {
    poner(id) {
      const destino = sala ?? salaPara(estado, muebleDe(id), null) ?? 'salon';
      actualizar({ colocados: colocar(id, destino) });
      if (sala) setElegido(id);
      else alAvisar(`${muebleDe(id).nombre}: ya está en ${llamada(habitacion(destino))}`);
    },
    guardar(ids) {
      const colocados = { ...estado.colocados };
      ids.forEach((id) => delete colocados[id]);
      actualizar({ colocados });
      setElegido(null);
    },
    mover(id, sitio) {
      actualizar({ colocados: { ...estado.colocados, [id]: { ...estado.colocados[id], ...sitio } } });
    },
    girar(id, radianes) {
      const sitio = estado.colocados[id];
      acciones.mover(id, { rot: (Number(sitio.rot) || 0) + radianes });
    },
    pintar(id, color) {
      actualizar({ colores: { ...estado.colores, [id]: color } });
    },
    abrirSala(id) {
      const { nombre, precio } = habitacion(id);
      if (estado.granos < precio) return;
      actualizar({ ...pagar(precio), salas: [...estado.salas, id] });
      alAvisar(`${nombre}: ya forma parte de tu casa`);
    },
    ponerEstilo(id) {
      actualizar({ estilos: { ...estado.estilos, [sala]: { ...estado.estilos[sala], [claseDeEstilo(id)]: id } } });
    },
    comprarEstilo({ id, nombre, precio }, poner) {
      if (estado.granos < precio) return;
      actualizar({
        ...pagar(precio),
        estilosComprados: [...estado.estilosComprados, id],
        ...(poner && { estilos: { ...estado.estilos, [sala]: { ...estado.estilos[sala], [claseDeEstilo(id)]: id } } })
      });
      alAvisar(poner ? `${nombre}: ya está en ${llamada(habitacion(sala))}` : `${nombre}: ya puedes usarlo en tus habitaciones`);
    },
    comprarMueble(mueble, color) {
      const precio = precioDe(estado, mueble);
      if (estado.granos < precio) return;
      const id = idParaOtro(estado, mueble.id);
      const destino = salaPara(estado, mueble, sala);
      actualizar({
        ...pagar(precio),
        ...(mueble.mascota && { adopciones: estado.adopciones + 1 }),
        comprados: [...estado.comprados, id],
        ...(color && { colores: { ...estado.colores, [id]: color } }),
        ...(destino && { colocados: colocar(id, destino) })
      });
      alAvisar(
        destino
          ? `${mueble.nombre}: ya está en ${llamada(habitacion(destino))}`
          : `${mueble.nombre}: se queda en tus objetos guardados hasta que abras la terraza o el jardín`
      );
    },
    verMueble(tipo) {
      const suyos = estado.comprados.filter((id) => tipoDe(id) === tipo);
      const puesto = suyos.reverse().find((id) => estado.colocados[id]);
      recuerdo.elegido = puesto ?? null;
      if (puesto) recuerdo.sala = salaDe(estado.colocados[puesto]);
      setPestana('habitacion');
    },
    verSala(id) {
      recuerdo.sala = id;
      recuerdo.elegido = null;
      setPestana('habitacion');
    },
    irALaTienda(zona) {
      recuerdo.zona = zona;
      setPestana('tienda');
    }
  };

  const enTienda = pestana === 'tienda';

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-tinta">{enTienda ? 'Tienda' : 'Mi casa'}</h2>
          <p className="text-sm text-tinta2">
            Cada nivel da {GRANOS_POR_NIVEL} granitos de café, el del día {GRANOS_NIVEL_DEL_DIA} y el reto diario {GRANOS_RETO_DIARIO}
          </p>
        </div>
        {usuario === USUARIO_PRUEBA_GRANOS && (
          <div className="flex flex-wrap gap-2">
            {[
              ['+9.999 prueba', Coins, estado.granos + 9999],
              ['Quitar todos', Eraser, 0]
            ].map(([texto, Icono, granos]) => (
              <button
                key={texto}
                type="button"
                disabled={granos === estado.granos}
                onClick={() => actualizar({ granos })}
                className="inline-flex items-center gap-2 min-h-11 px-3 rounded-xl border border-linea bg-papel text-sm font-semibold text-tinta enabled:hover:bg-papel3 cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-default"
              >
                <Icono className="w-4 h-4 text-realce" /> {texto}
              </button>
            ))}
          </div>
        )}
      </div>

      {enTienda ? (
        <Tienda
          estado={estado}
          acciones={acciones}
          zonaInicial={recuerdo.zona}
          alCambiarZona={(zona) => {
            recuerdo.zona = zona;
          }}
        />
      ) : (
        <MiCasa
          estado={estado}
          acciones={acciones}
          sala={sala}
          alCambiarSala={irASala}
          elegido={elegido && muebleDe(elegido) && estado.colocados[elegido] ? elegido : null}
          alElegir={(id) => {
            recuerdo.elegido = null;
            setElegido(id);
          }}
          esVela={ambienteId === 'vela'}
        />
      )}
    </div>
  );
}
