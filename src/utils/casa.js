import { ESTILOS, HABITACIONES, PAREDES_CASA, SUELOS, habitacion } from '../data/casa';
import { tipoDe } from '../data/muebles';

// Lo colocado antes de que hubiera más habitaciones está en el salón
export const salaDe = (sitio) => sitio.sala || 'salon';

export const estaAbierta = (estado, sala) => habitacion(sala).precio === 0 || estado.salas.includes(sala);

export const objetosDe = (estado, sala) =>
  Object.fromEntries(Object.entries(estado.colocados).filter(([, sitio]) => salaDe(sitio) === sala));

const existe = (id, lista) => lista.some((e) => e.id === id);

// Suelo y pared de una habitación: los elegidos o los que trae
export function estiloDe(estado, sala) {
  const propio = habitacion(sala);
  const elegido = estado.estilos[sala] || {};
  return {
    suelo: existe(elegido.suelo, SUELOS) ? elegido.suelo : propio.suelo,
    pared: existe(elegido.pared, PAREDES_CASA) ? elegido.pared : propio.pared
  };
}

export const esDeSerie = (sala, idEstilo) => [habitacion(sala).suelo, habitacion(sala).pared].includes(idEstilo);

export const tieneEstilo = (estado, sala, idEstilo) =>
  esDeSerie(sala, idEstilo) || estado.estilosComprados.includes(idEstilo);

export const sirveEn = (sala, estilo) => Boolean(estilo.exterior) === Boolean(habitacion(sala).exterior);

export const claseDeEstilo = (idEstilo) => (existe(idEstilo, SUELOS) ? 'suelo' : 'pared');

export const estiloPorId = (id) => ESTILOS.find((e) => e.id === id);

export const cuantosTiene = (estado, tipo) => estado.comprados.filter((id) => tipoDe(id) === tipo).length;

const ADOPCIONES_GRATIS = 2;

export const adopcionesGratis = (estado) => Math.max(0, ADOPCIONES_GRATIS - estado.adopciones);

// Las primeras mascotas se adoptan gratis; las siguientes, y todo lo demás, a su precio
export const precioDe = (estado, mueble) => (mueble.mascota && adopcionesGratis(estado) ? 0 : mueble.precio);

export function idParaOtro(estado, tipo) {
  let n = 1;
  let id = tipo;
  while (estado.comprados.includes(id)) id = `${tipo}#${(n += 1)}`;
  return id;
}

// Habitación a la que va lo que se compra; null si no hay ninguna abierta donde pegue
export function salaPara(estado, mueble, vista) {
  const actual = vista ?? 'salon';
  if (mueble.zona === 'exterior') {
    if (habitacion(actual).exterior && estaAbierta(estado, actual)) return actual;
    return ['jardin', 'terraza'].find((sala) => estaAbierta(estado, sala)) ?? null;
  }
  if (existe(mueble.zona, HABITACIONES) && estaAbierta(estado, mueble.zona)) return mueble.zona;
  return estaAbierta(estado, actual) ? actual : 'salon';
}
