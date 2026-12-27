import * as THREE from 'three';
import { muebleDe, seCuelga, tipoDe } from '../data/muebles';
import { habitacion } from '../data/casa';
import { crearMueble3D, liberarMueble3D } from './muebles3D';
import { ALTO_PARED, PAREDES } from './salas3D';

export const ESCALA = 1.3;
export const BORDE = 4.93;
const ALTO_ALFOMBRA = 0.13;
const ALTURA_DE_LOS_OJOS = 2.05;
const IMAN = 0.16;
const PASO = 0.4;

export const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
export const otroEje = (eje) => (eje === 'x' ? 'z' : 'x');

// Los sitios se guardan en porcentaje, como desde la primera versión de la sala
export function pctAMundo(xPct, yPct) {
  return {
    x: (((Number(xPct) || 50) - 50) / 36) * 4.85,
    z: (((Number(yPct) || 50) - 50) / 32) * 4.85
  };
}

export function mundoAPct(x, z) {
  const redondear = (v) => Math.round(v * 10) / 10;
  return {
    x: limitar(redondear((x / 4.85) * 36 + 50), 10, 90),
    y: limitar(redondear((z / 4.85) * 32 + 50), 14, 86)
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

const dentro = (v, min, max) => (-BORDE - min > BORDE - max ? -(min + max) / 2 : limitar(v, -BORDE - min, BORDE - max));

// Nada se sale de la habitación. Lo colgado se pega a la pared indicada o a la más cercana.
export function ajustarALaSala(tipo, x, z, rot = 0, { pared, colgables = PAREDES } = {}) {
  if (!seCuelga(tipo)) {
    const h = huella(tipo, rot);
    return { x: dentro(x, h.x0, h.x1), z: dentro(z, h.z0, h.z1), rot };
  }
  const punto = { x, z };
  const lejania = ({ eje, en }) => Math.abs(punto[eje] - en);
  const elegida = pared ?? colgables.reduce((a, b) => (lejania(b) < lejania(a) ? b : a));
  const { x0, x1 } = medidasDe(tipo);
  const medio = Math.max(-x0, x1);
  const ancho = otroEje(elegida.eje);
  return { x, z, [ancho]: dentro(punto[ancho], -medio, medio), [elegida.eje]: elegida.en, rot: elegida.rot, pared: elegida };
}

// Al acercar un mueble a otro o a una pared, se juntan sin dejar rendija: así se montan las cocinas
export function juntarAlVecino(tipo, { x, z, rot }, vecinos) {
  if (medidasDe(tipo).y1 < ALTO_ALFOMBRA) return [x, z];
  const h = huella(tipo, rot);
  const otros = vecinos.filter((v) => medidasDe(v.tipo).y1 >= ALTO_ALFOMBRA).map(ocupa);
  const pegar = (v, min, max, topes) => {
    const saltos = topes.map((t) => [t.a === 'min' ? t.en - (v + min) : t.en - (v + max)]).flat();
    const corto = saltos.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a), IMAN);
    return Math.abs(corto) < IMAN ? v + corto : v;
  };
  const cerca = (a0, a1, b0, b1) => a0 < b1 + IMAN && a1 > b0 - IMAN;
  const enX = [{ a: 'min', en: -BORDE }, { a: 'max', en: BORDE }];
  const enZ = [{ a: 'min', en: -BORDE }, { a: 'max', en: BORDE }];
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
const ANCHO_HUECO = { ventana: 1.65, puerta: 0.95, cristalera: 1.4 };
const DEL_CENTRO_A_LOS_LADOS = Array.from({ length: 19 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5);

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
  const { huecos, exterior } = habitacion(sala);
  const { x0, x1, y0, y1 } = medidasDe(tipo);
  const alt = Number(limitar(ALTURA_DE_LOS_OJOS - (y0 + y1) / 2, 0.2, ALTO_PARED - 0.12 - y1).toFixed(2));
  const medio = Math.max(-x0, x1);
  const candidatos = PAREDES.slice(0, exterior ? 1 : 2).flatMap((pared, i) =>
    DEL_CENTRO_A_LOS_LADOS.filter((d) => Math.abs(d) + medio < BORDE).map((d) => ({ pared, i, d }))
  );
  const colocar = ({ pared, d }) => {
    const x = pared.eje === 'z' ? d : pared.en;
    const z = pared.eje === 'z' ? pared.en : -d;
    return { x, z, rot: pared.rot, alt };
  };
  const libre = ({ pared, i, d }) => {
    if (huecos[i] && Math.abs(d - huecos[i][1]) < medio + ANCHO_HUECO[huecos[i][0]]) return false;
    return puestos.every((p) => {
      if (!seCuelga(p.tipo) || Math.abs(p[pared.eje] - pared.en) > 0.5) return true;
      const suyo = medidasDe(p.tipo);
      const sitio = pared.eje === 'z' ? p.x : -p.z;
      return Math.abs(d - sitio) > medio + Math.max(-suyo.x0, suyo.x1);
    });
  };
  return colocar(candidatos.find(libre) ?? candidatos[0] ?? { pared: PAREDES[0], d: 0 });
}

function huecoEnElSuelo(tipo, sala, puestos) {
  const { huecos } = habitacion(sala);
  const esAlfombra = medidasDe(tipo).y1 < ALTO_ALFOMBRA;
  const estorban = puestos
    .filter((p) => !seCuelga(p.tipo) && medidasDe(p.tipo).y1 < ALTO_ALFOMBRA === esAlfombra)
    .map((p) => ({ ...ocupa(p), mesa: MESAS_DE[tipo]?.includes(p.tipo) }));
  const tapaPuerta = (i, d) => huecos[i] && huecos[i][0] !== 'ventana' && Math.abs(d - huecos[i][1]) < 1.8;
  const contraLaPared = [
    ...DEL_CENTRO_A_LOS_LADOS.filter((d) => !tapaPuerta(0, d)).map((d) => ({ x: d, z: -9, rot: 0 })),
    ...DEL_CENTRO_A_LOS_LADOS.filter((d) => !tapaPuerta(1, -d)).map((d) => ({ x: -9, z: d, rot: Math.PI / 2 }))
  ];
  const enMedio = DEL_CENTRO_A_LOS_LADOS.flatMap((z) => DEL_CENTRO_A_LOS_LADOS.map((x) => ({ x, z, rot: 0 })))
    .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  const candidatos = [
    ...alrededorDeUnaMesa(tipo, puestos),
    ...(muebleDe(tipo)?.centro ? enMedio : [...contraLaPared, ...enMedio])
  ].map((c) => ajustarALaSala(tipo, c.x, c.z, c.rot));
  const cabe = (margen) => (c) => {
    const suyo = ocupa({ tipo, ...c });
    return estorban.every((o) => !sePisan(suyo, o, o.mesa ? 0.3 : margen));
  };
  // Lo que va en medio deja paso alrededor, si puede
  const sitio = (muebleDe(tipo)?.centro && candidatos.find(cabe(-PASO))) || candidatos.find(cabe(0.04)) || candidatos[0];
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
