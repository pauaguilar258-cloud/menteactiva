import * as THREE from 'three';
import { muebleDe, seCuelga, tipoDe } from '../data/muebles';
import { paredesDe, plantaDe } from '../data/casa';
import { crearMueble3D, liberarMueble3D } from './muebles3D';
import { ALTO_PARED } from './salas3D';

export const ESCALA = 1.3;
const MARGEN = 0.07;
const ALTO_ALFOMBRA = 0.13;
const ALTURA_DE_LOS_OJOS = 2.05;
const IMAN = 0.16;
const PASO = 0.4;

export const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
export const otroEje = (eje) => (eje === 'x' ? 'z' : 'x');

// Los sitios se guardan en porcentaje del salón, como desde la primera versión. En las habitaciones más grandes
// se puede pasar de 100
export function pctAMundo(xPct, yPct) {
  return {
    x: (((Number(xPct) || 50) - 50) / 36) * 4.85,
    z: (((Number(yPct) || 50) - 50) / 32) * 4.85
  };
}

export function mundoAPct(x, z) {
  const redondear = (v) => Math.round(v * 10) / 10;
  return {
    x: redondear((x / 4.85) * 36 + 50),
    y: redondear((z / 4.85) * 32 + 50)
  };
}

const medidas = new Map();

export function medidasDe(tipo) {
  if (!medidas.has(tipo)) {
    const modelo = crearMueble3D(tipo);
    modelo.scale.setScalar(ESCALA);
    const { min, max } = new THREE.Box3().setFromObject(modelo);
    liberarMueble3D(modelo);
    medidas.set(tipo, { x0: min.x, x1: max.x, y0: min.y, y1: max.y, z0: min.z, z1: max.z });
  }
  return medidas.get(tipo);
}

// Lo que ocupa en el suelo respecto a su centro, ya girado
function huella(tipo, rot) {
  const { x0, x1, z0, z1 } = medidasDe(tipo);
  const cos = Math.cos(rot);
  const sen = Math.sin(rot);
  const xs = [];
  const zs = [];
  [x0, x1].forEach((x) => [z0, z1].forEach((z) => {
    xs.push(x * cos + z * sen);
    zs.push(z * cos - x * sen);
  }));
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

const ocupa = ({ tipo, x, z, rot }) => {
  const h = huella(tipo, rot);
  return { x0: x + h.x0, x1: x + h.x1, z0: z + h.z0, z1: z + h.z1 };
};

const dentro = (v, min, max, borde) => (-borde - min > borde - max ? -(min + max) / 2 : limitar(v, -borde - min, borde - max));

// Hasta dónde llega el suelo desde el centro de la habitación
function bordesDe(sala) {
  const { ancho, fondo } = plantaDe(sala);
  return { x: ancho / 2 - 0.3 - MARGEN, z: fondo / 2 - 0.3 - MARGEN };
}

// De un punto de la habitación al sitio a lo ancho de una pared, y al revés
export const aLoAnchoDe = (pared, punto) => punto[otroEje(pared.eje)] * pared.sentido;
const enLaPared = (pared, d) => ({ [pared.eje]: pared.en, [otroEje(pared.eje)]: d * pared.sentido });

const MEDIO_ARCO = 1.65;

// Lo colgado cabe entero en su pared y no se queda flotando en un arco
function encajarEnLaPared({ desde, hasta, huecos }, d, medio) {
  const cabe = (v) => (hasta - desde < medio * 2 ? (desde + hasta) / 2 : limitar(v, desde + MARGEN + medio, hasta - MARGEN - medio));
  const arco = huecos.find(([tipo, sitio]) => tipo === 'arco' && Math.abs(cabe(d) - sitio) < MEDIO_ARCO + medio);
  if (!arco) return cabe(d);
  const lados = [-1, 1].map((lado) => arco[1] + lado * (MEDIO_ARCO + medio)).sort((a, b) => Math.abs(a - d) - Math.abs(b - d));
  return lados.find((v) => cabe(v) === v) ?? cabe(lados[0]);
}

export const colgablesDe = (sala) => paredesDe(sala).filter(({ valla }) => !valla);

// Nada se sale de la habitación. Lo colgado se pega a la pared indicada o a la más cercana.
export function ajustarALaSala(sala, tipo, x, z, rot = 0, { pared, colgables = colgablesDe(sala) } = {}) {
  if (!seCuelga(tipo)) {
    const h = huella(tipo, rot);
    const borde = bordesDe(sala);
    return { x: dentro(x, h.x0, h.x1, borde.x), z: dentro(z, h.z0, h.z1, borde.z), rot };
  }
  const punto = { x, z };
  const lejania = ({ eje, en }) => Math.abs(punto[eje] - en);
  const elegida = pared ?? colgables.reduce((a, b) => (lejania(b) < lejania(a) ? b : a));
  const { x0, x1 } = medidasDe(tipo);
  const d = encajarEnLaPared(elegida, aLoAnchoDe(elegida, punto), Math.max(-x0, x1));
  return { ...enLaPared(elegida, d), rot: elegida.rot, pared: elegida };
}

// Al acercar un mueble a otro o a una pared, se juntan sin dejar rendija: así se montan las cocinas
export function juntarAlVecino(sala, tipo, { x, z, rot }, vecinos) {
  if (medidasDe(tipo).y1 < ALTO_ALFOMBRA) return [x, z];
  const h = huella(tipo, rot);
  const otros = vecinos.filter((v) => medidasDe(v.tipo).y1 >= ALTO_ALFOMBRA).map(ocupa);
  const pegar = (v, min, max, topes) => {
    const saltos = topes.map((t) => [t.a === 'min' ? t.en - (v + min) : t.en - (v + max)]).flat();
    const corto = saltos.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a), IMAN);
    return Math.abs(corto) < IMAN ? v + corto : v;
  };
  const cerca = (a0, a1, b0, b1) => a0 < b1 + IMAN && a1 > b0 - IMAN;
  const borde = bordesDe(sala);
  const enX = [{ a: 'min', en: -borde.x }, { a: 'max', en: borde.x }];
  const enZ = [{ a: 'min', en: -borde.z }, { a: 'max', en: borde.z }];
  otros.forEach((o) => {
    if (cerca(z + h.z0, z + h.z1, o.z0, o.z1)) {
      enX.push({ a: 'min', en: o.x1 }, { a: 'max', en: o.x0 });
      // Uno al lado del otro: también se alinean por detrás
      if (cerca(x + h.x0, x + h.x1, o.x0, o.x1)) enZ.push({ a: 'min', en: o.z0 }, { a: 'max', en: o.z1 });
    }
    if (cerca(x + h.x0, x + h.x1, o.x0, o.x1)) {
      enZ.push({ a: 'min', en: o.z1 }, { a: 'max', en: o.z0 });
      if (cerca(z + h.z0, z + h.z1, o.z0, o.z1)) enX.push({ a: 'min', en: o.x0 }, { a: 'max', en: o.x1 });
    }
  });
  return [pegar(x, h.x0, h.x1, enX), pegar(z, h.z0, h.z1, enZ)];
}

// ---------- Buscar hueco para lo recién comprado ----------
const MESAS_DE = {
  'silla-comedor': ['mesa-comedor', 'mesa-redonda'],
  'silla-tapizada': ['mesa-comedor', 'mesa-redonda'],
  'silla-jardin': ['mesa-jardin'],
  'taburete-alto': ['isla-cocina'],
  'silla-oficina': ['escritorio', 'ordenador']
};
const ANCHO_HUECO = { ventana: 1.65, puerta: 0.95, entrada: 0.95, cristalera: 1.4, arco: MEDIO_ARCO, cancela: 1.1 };
const delCentroALosLados = (medio) =>
  Array.from({ length: Math.floor(medio / 0.5) * 2 + 1 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5);

const sePisan = (a, b, margen) =>
  a.x0 < b.x1 - margen && a.x1 > b.x0 + margen && a.z0 < b.z1 - margen && a.z1 > b.z0 + margen;

function alrededorDeUnaMesa(tipo, puestos) {
  const silla = medidasDe(tipo);
  const meter = 0.12 - silla.z1;
  return puestos.filter((p) => MESAS_DE[tipo]?.includes(p.tipo)).flatMap((mesa) => {
    const m = ocupa(mesa);
    if (tipo === 'silla-oficina') {
      const lejos = medidasDe(mesa.tipo).z1 - meter;
      return [{ x: mesa.x + Math.sin(mesa.rot) * lejos, z: mesa.z + Math.cos(mesa.rot) * lejos, rot: mesa.rot + Math.PI }];
    }
    const lados = m.x1 - m.x0 > 1.9 ? [-0.55, 0.55] : [0];
    return [
      ...lados.map((d) => ({ x: mesa.x + d, z: m.z1 - meter, rot: Math.PI })),
      ...lados.map((d) => ({ x: mesa.x + d, z: m.z0 + meter, rot: 0 })),
      { x: m.x0 + meter, z: mesa.z, rot: Math.PI / 2 },
      { x: m.x1 - meter, z: mesa.z, rot: -Math.PI / 2 }
    ];
  });
}

function huecoEnLaPared(tipo, sala, puestos) {
  const { x0, x1, y0, y1 } = medidasDe(tipo);
  const alt = Number(limitar(ALTURA_DE_LOS_OJOS - (y0 + y1) / 2, 0.2, ALTO_PARED - 0.12 - y1).toFixed(2));
  const medio = Math.max(-x0, x1);
  // Primero las que se ven de frente al entrar
  const candidatos = colgablesDe(sala).flatMap((pared) => {
    const centro = (pared.desde + pared.hasta) / 2;
    const ancho = (pared.hasta - pared.desde) / 2;
    return delCentroALosLados(ancho).filter((d) => Math.abs(d) + medio < ancho - MARGEN).map((d) => ({ pared, d: centro + d }));
  });
  const libre = ({ pared, d }) => {
    if (pared.huecos.some(([hueco, sitio]) => Math.abs(d - sitio) < medio + ANCHO_HUECO[hueco])) return false;
    return puestos.every((p) => {
      if (!seCuelga(p.tipo) || Math.abs(p[pared.eje] - pared.en) > 0.5) return true;
      const suyo = medidasDe(p.tipo);
      return Math.abs(d - aLoAnchoDe(pared, p)) > medio + Math.max(-suyo.x0, suyo.x1);
    });
  };
  const { pared, d } = candidatos.find(libre) ?? candidatos[0] ?? { pared: colgablesDe(sala)[0], d: 0 };
  return { ...enLaPared(pared, d), rot: pared.rot, alt };
}

function huecoEnElSuelo(tipo, sala, puestos) {
  const borde = bordesDe(sala);
  const esAlfombra = medidasDe(tipo).y1 < ALTO_ALFOMBRA;
  const estorban = puestos
    .filter((p) => !seCuelga(p.tipo) && medidasDe(p.tipo).y1 < ALTO_ALFOMBRA === esAlfombra)
    .map((p) => ({ ...ocupa(p), mesa: MESAS_DE[tipo]?.includes(p.tipo) }));
  const contra = (lados) => paredesDe(sala).filter(({ rot }) => lados.includes(rot)).flatMap((pared) =>
    delCentroALosLados(Math.max(-pared.desde, pared.hasta))
      .filter((d) => d > pared.desde && d < pared.hasta)
      .filter((d) => pared.huecos.every(([hueco, sitio]) => hueco === 'ventana' || Math.abs(d - sitio) > ANCHO_HUECO[hueco] + 0.85))
      .map((d) => ({ ...enLaPared(pared, d), rot: pared.rot }))
  );
  const enMedio = delCentroALosLados(borde.z).flatMap((z) => delCentroALosLados(borde.x).map((x) => ({ x, z, rot: 0 })))
    .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  const candidatos = [
    ...alrededorDeUnaMesa(tipo, puestos),
    ...(muebleDe(tipo)?.centro ? enMedio : [...contra([0, Math.PI / 2]), ...contra([-Math.PI / 2, Math.PI]), ...enMedio])
  ].map((c) => ajustarALaSala(sala, tipo, c.x, c.z, c.rot));
  const cabe = (margen) => (c) => {
    const suyo = ocupa({ tipo, ...c });
    return estorban.every((o) => !sePisan(suyo, o, o.mesa ? 0.3 : margen));
  };
  // Si no queda sitio, donde menos pise a los demás
  const pisado = (c) => {
    const suyo = ocupa({ tipo, ...c });
    return estorban.reduce((suma, o) => suma
      + Math.max(0, Math.min(suyo.x1, o.x1) - Math.max(suyo.x0, o.x0)) * Math.max(0, Math.min(suyo.z1, o.z1) - Math.max(suyo.z0, o.z0)), 0);
  };
  const elMenosPisado = () => candidatos.map((c) => [c, pisado(c)]).reduce((a, b) => (b[1] < a[1] ? b : a))[0];
  // Lo que va en medio deja paso alrededor, si puede
  const sitio = (muebleDe(tipo)?.centro && candidatos.find(cabe(-PASO))) || candidatos.find(cabe(0.04)) || elMenosPisado();
  return { ...sitio, alt: 0 };
}

// Sitio libre para un objeto nuevo en una habitación, en el formato en que se guarda
export function buscarHueco(id, sala, colocados) {
  const tipo = tipoDe(id);
  const puestos = Object.entries(colocados).map(([otro, sitio]) => ({
    tipo: tipoDe(otro),
    ...pctAMundo(sitio.x, sitio.y),
    rot: Number(sitio.rot) || 0
  }));
  const { x, z, rot, alt } = (seCuelga(tipo) ? huecoEnLaPared : huecoEnElSuelo)(tipo, sala, puestos);
  return { ...mundoAPct(x, z), rot, alt, sala };
}
