import * as THREE from 'three';
import { CIELOS, momentoDelDia } from '../utils/momento';
import { HABITACIONES, habitacion, paredesDe, plantaDe } from '../data/casa';
import { DIBUJOS, dibujarEstilo } from './dibujosCasa';
import { fusionar } from './muebles3D';
import { lienzo } from './piezas3D';

export const ALTO_PARED = 3.7;
const ALTO_PARED_BAJA = 0.14;
const ALTO_VALLA = 1.15;
const ALTO_VALLA_BAJA = -0.02;
// Por encima de esta altura la pared pasa sobre los arcos
export const ALTO_ARCO = 2.95;
// Las paredes reciben la luz de lado y salían más oscuras que su muestra
const LUZ_DE_PARED = 1.16;
const LAMPARAS = 4;
const PARCELA = { ancho: 47, fondo: 39.5, esquina: 5 };
const ARCO = { medio: 1.55, alto: ALTO_ARCO };
const MEDIO_PASO = 1;

export function centroDe(id) {
  const { x, z } = plantaDe(id);
  return { x, z };
}

export function salaEn(x, z) {
  return HABITACIONES.find(({ id }) => {
    const { x0, x1, z0, z1 } = plantaDe(id);
    return x >= x0 && x <= x1 && z >= z0 && z <= z1;
  })?.id;
}

// Los dibujos se comparten entre todas las habitaciones que los usan
const texturas = new Map();
function compartida(clave, crear) {
  if (!texturas.has(clave)) texturas.set(clave, crear());
  return texturas.get(clave);
}

export function liberarTexturas() {
  texturas.forEach((t) => t.dispose());
  texturas.clear();
}

const texturaDeEstilo = (id) => compartida(id, () => crearTexturaDeEstilo(id));

function crearTexturaDeEstilo(id) {
  const { medida } = DIBUJOS[id];
  const ancho = medida[0] >= 10 ? 1024 : 512;
  const textura = new THREE.CanvasTexture(dibujarEstilo(id, ancho, Math.round((ancho * medida[1]) / medida[0])));
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

// Hace que el dibujo se repita según sus metros y no según el tamaño de la pieza
function ajustarDibujo(geometria, ancho, alto, id) {
  const [mx, my] = DIBUJOS[id].medida;
  const uv = geometria.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, (uv.getX(i) * ancho) / mx, (uv.getY(i) * alto) / my);
  return geometria;
}

function texturaCielo(esVela) {
  const momento = esVela ? 'noche' : momentoDelDia();
  const c = CIELOS[momento];
  return lienzo(512, 400, (p, w, h) => {
    p.fillStyle = c.cielo;
    p.fillRect(0, 0, w, h);
    p.fillStyle = c.luz;
    p.beginPath();
    p.arc(360, 110, 38, 0, Math.PI * 2);
    p.fill();
    if (momento === 'noche') {
      p.fillStyle = c.cielo;
      p.beginPath();
      p.arc(376, 100, 32, 0, Math.PI * 2);
      p.fill();
      p.fillStyle = c.luz;
      [[70, 60], [150, 120], [220, 50], [290, 170], [450, 190], [110, 190], [470, 50]].forEach(([x, y]) => {
        p.fillRect(x, y, 5, 5);
      });
    }
    [[c.monte, 270, 44, 0.013, 1], [c.monte2, 325, 22, 0.021, 3]].forEach(([color, y, amplitud, frecuencia, fase]) => {
      p.fillStyle = color;
      p.beginPath();
      p.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) p.lineTo(x, y + Math.sin(x * frecuencia + fase) * amplitud);
      p.lineTo(w, h);
      p.fill();
    });
  });
}

function crearVentana(materiales) {
  const g = new THREE.Group();
  const poner = (w, h, d, material, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    malla.position.set(x, y, z);
    malla.castShadow = true;
    malla.receiveShadow = true;
    g.add(malla);
  };
  const vista = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), materiales.vista);
  vista.position.z = 0.015;
  g.add(vista);
  poner(2.14, 0.13, 0.12, materiales.madera, 0, 0.8, 0.05);
  poner(0.13, 1.7, 0.12, materiales.madera, -1.0, 0, 0.05);
  poner(0.13, 1.7, 0.12, materiales.madera, 1.0, 0, 0.05);
  poner(0.055, 1.5, 0.06, materiales.madera, 0, 0, 0.04);
  poner(1.9, 0.055, 0.06, materiales.madera, 0, 0.12, 0.04);
  poner(2.4, 0.09, 0.32, materiales.madera, 0, -0.83, 0.15);

  // Cortinas con pliegues
  [-1, 1].forEach((lado) => {
    const tela = new THREE.PlaneGeometry(0.62, 2.1, 30, 1);
    const pos = tela.attributes.position;
    for (let i = 0; i < pos.count; i += 1) pos.setZ(i, Math.sin(pos.getX(i) * 42) * 0.035);
    tela.computeVertexNormals();
    const cortina = new THREE.Mesh(tela, materiales.cortina);
    cortina.position.set(lado * 1.2, -0.03, 0.2);
    cortina.castShadow = true;
    g.add(cortina);
  });
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.2, 12), materiales.madera);
  barra.rotation.z = Math.PI / 2;
  barra.position.set(0, 1.04, 0.2);
  g.add(barra);
  [-1.62, 1.62].forEach((x) => {
    const remate = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), materiales.madera);
    remate.position.set(x, 1.04, 0.2);
    g.add(remate);
  });
  return g;
}

function crearPuerta(materiales, hoja = materiales.puerta, panel = materiales.panel) {
  const g = new THREE.Group();
  const poner = (w, h, d, material, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    malla.position.set(x, y, z);
    malla.receiveShadow = true;
    g.add(malla);
  };
  poner(1.5, 2.85, 0.08, hoja, 0, 1.425, 0.04);
  poner(0.14, 2.95, 0.14, materiales.madera, -0.8, 1.475, 0.07);
  poner(0.14, 2.95, 0.14, materiales.madera, 0.8, 1.475, 0.07);
  poner(1.84, 0.16, 0.16, materiales.madera, 0, 2.98, 0.08);
  [-0.33, 0.33].forEach((x) => {
    poner(0.5, 1.05, 0.03, panel, x, 2.1, 0.09);
    poner(0.5, 0.95, 0.03, panel, x, 0.85, 0.09);
  });
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), materiales.pomo);
  pomo.position.set(0.63, 1.42, 0.14);
  g.add(pomo);
  return g;
}

// Puerta de cristal por la que se sale a la terraza y al jardín
function crearCristalera(materiales) {
  const g = new THREE.Group();
  const poner = (w, h, d, material, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    malla.position.set(x, y, z);
    malla.receiveShadow = true;
    g.add(malla);
  };
  poner(2.3, 2.7, 0.02, materiales.interior, 0, 1.4, 0.01);
  [-1.2, 1.2].forEach((x) => poner(0.13, 2.85, 0.14, materiales.madera, x, 1.425, 0.06));
  poner(2.53, 0.14, 0.14, materiales.madera, 0, 2.85, 0.06);
  poner(0.14, 2.7, 0.1, materiales.madera, 0, 1.4, 0.05);
  [-0.6, 0.6].forEach((x) => {
    poner(1.1, 0.06, 0.06, materiales.madera, x, 1.95, 0.04);
    poner(1.1, 0.34, 0.06, materiales.madera, x, 0.2, 0.04);
  });
  [-0.13, 0.13].forEach((x) => poner(0.03, 0.26, 0.05, materiales.pomo, x, 1.3, 0.12));
  poner(2.7, 0.1, 0.5, materiales.escalon, 0, 0.05, 0.25);
  return g;
}

// Paso abierto de una habitación a otra, con su marco. Cada una pone su mitad
function crearArco(materiales) {
  const g = new THREE.Group();
  const poner = (w, h, x, y) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.36), materiales.madera);
    malla.position.set(x, y, -0.13);
    g.add(malla);
  };
  const { medio, alto } = ARCO;
  [-medio, medio].forEach((x) => poner(0.14, alto, x, alto / 2));
  poner(medio * 2 + 0.14, 0.14, 0, alto);
  return g;
}

const HUECOS = {
  ventana: (materiales) => [crearVentana(materiales), 2.2],
  puerta: (materiales) => [crearPuerta(materiales), 0],
  entrada: (materiales) => [crearPuerta(materiales, materiales.puertaCalle, materiales.panelCalle), 0],
  arco: (materiales) => [crearArco(materiales), 0],
  cristalera: (materiales) => [crearCristalera(materiales), 0]
};

// Los trozos de pared que quedan al quitar los arcos, entre dos alturas: [desde, hasta, abajo, arriba]
function trozos(desde, hasta, abajo, arriba, arcos) {
  const cortes = arcos.map(([, d]) => [d - ARCO.medio, d + ARCO.medio]).sort((a, b) => a[0] - b[0]);
  const llenos = [];
  let x = desde;
  cortes.forEach(([a, b]) => {
    llenos.push([x, a, abajo, arriba]);
    if (arriba > ARCO.alto) llenos.push([a, b, Math.max(abajo, ARCO.alto), arriba]);
    x = b;
  });
  return [...llenos, [x, hasta, abajo, arriba]].filter(([a, b]) => b - a > 0.01);
}

// Una pared mirando hacia +z, con su papel, su zócalo, sus ventanas y sus puertas.
// Se puede cortar a cualquier altura, para bajarla cuando queda entre la cámara y la sala.
function crearPared(materiales, estilo, { desde, hasta, huecos }, esquinas) {
  const pared = new THREE.Group();
  const arcos = huecos.filter(([tipo]) => tipo === 'arco');
  const poner = (geometria, material, x, y, z) => {
    const malla = new THREE.Mesh(geometria, material);
    malla.position.set(x, y, z);
    pared.add(malla);
  };
  const tira = (material, a, b, abajo, arriba, grueso, z) =>
    trozos(a, b, abajo, arriba, arcos).forEach(([x0, x1, y0, y1]) =>
      poner(new THREE.BoxGeometry(x1 - x0, y1 - y0, grueso), material, (x0 + x1) / 2, (y0 + y1) / 2, z));

  tira(materiales.muro, desde - esquinas, hasta + esquinas, -0.35, ALTO_PARED, 0.3, -0.155);
  trozos(desde, hasta, 0, ALTO_PARED, arcos).forEach(([x0, x1, y0, y1]) => {
    const papel = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
    const [mx, my] = DIBUJOS[estilo].medida;
    const { position, uv } = papel.attributes;
    // El dibujo sigue de un trozo a otro
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, (position.getX(i) + (x0 + x1) / 2 - desde) / mx, (position.getY(i) + (y0 + y1) / 2) / my);
    poner(papel, materiales.papel, (x0 + x1) / 2, (y0 + y1) / 2, 0);
  });
  if (DIBUJOS[estilo].friso) {
    tira(materiales.friso, desde, hasta, 0, 0.95, 0.03, 0.005);
    for (let x = desde + 0.25; x < hasta; x += 0.5) {
      if (arcos.every(([, d]) => Math.abs(x - d) > ARCO.medio)) poner(new THREE.BoxGeometry(0.025, 0.72, 0.012), materiales.junta, x, 0.53, 0.02);
    }
    tira(materiales.moldura, desde, hasta, 0.935, 1.005, 0.08, 0.03);
  }
  tira(materiales.moldura, desde, hasta, 0, 0.16, 0.06, 0.02);
  huecos.forEach(([tipo, x]) => {
    const [malla, y] = HUECOS[tipo](materiales);
    malla.position.set(x, y, 0);
    pared.add(malla);
  });
  fusionar(pared);
  pared.children.forEach((malla) => {
    malla.receiveShadow = true;
  });

  // Si la pared se baja, el remate se abre donde hay un arco
  const remate = new THREE.Group();
  const listones = [
    trozos(desde - esquinas, hasta + esquinas, 0, 0.1, arcos),
    arcos.map(([, d]) => [d - ARCO.medio, d + ARCO.medio])
  ].map((partes) => {
    const g = new THREE.Group();
    partes.forEach(([x0, x1]) => {
      const liston = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.1, 0.32), materiales.remate);
      liston.position.set((x0 + x1) / 2, 0, -0.15);
      g.add(liston);
    });
    remate.add(g);
    return g;
  });
  pared.add(remate);
  return { pared, remate, dintel: listones[1] };
}

// Muchas piezas iguales de una vez, cada una en [x, y, z, giro en z, tamaño]
function repetir(geometria, material, sitios) {
  const malla = new THREE.InstancedMesh(geometria, material, sitios.length);
  const pieza = new THREE.Object3D();
  sitios.forEach(([x, y, z, giro = 0, tamano = 1], i) => {
    pieza.position.set(x, y, z);
    pieza.rotation.z = giro;
    pieza.scale.setScalar(tamano);
    pieza.updateMatrix();
    malla.setMatrixAt(i, pieza.matrix);
  });
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

// `n` sitios repartidos de punta a punta de un tramo centrado en 0
const fila = (n, largo, crear) => Array.from({ length: n }, (_, i) => crear(-largo / 2 + (largo * i) / Math.max(1, n - 1), i));
const cuantos = (largo, cada) => Math.max(2, Math.round(largo / cada) + 1);

// Cada valla se hace del largo que se le pida
const VALLAS = {
  'valla-blanca': (m, l) => {
    const blanco = m('#fffdf6');
    const tabla = new THREE.Shape([[-0.075, 0], [0.075, 0], [0.075, 0.95], [0, 1.06], [-0.075, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)));
    return [
      repetir(new THREE.ExtrudeGeometry(tabla, { depth: 0.03, bevelEnabled: false }), blanco, fila(cuantos(l, 0.26), l - 0.2, (x) => [x, 0, -0.03])),
      repetir(new THREE.BoxGeometry(l, 0.09, 0.04), blanco, [[0, 0.32, -0.06], [0, 0.76, -0.06]])
    ];
  },
  'valla-barandilla': (m, l) => {
    const hierro = m('#5a4a3f', { roughness: 0.5 });
    return [
      repetir(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 8), hierro, fila(cuantos(l, 0.145), l - 0.1, (x) => [x, 0.53, -0.06])),
      repetir(new THREE.BoxGeometry(l, 0.04, 0.05), hierro, [[0, 0.09, -0.06]]),
      repetir(new THREE.BoxGeometry(0.08, 1, 0.08), hierro, fila(cuantos(l, 2.5), l - 0.1, (x) => [x, 0.5, -0.06])),
      repetir(new THREE.BoxGeometry(l, 0.07, 0.15), m('#a8744a'), [[0, 1.03, -0.06]])
    ];
  },
  'valla-listones': (m, l) => [
    repetir(new THREE.BoxGeometry(l, 0.14, 0.035), m('#bf8a5c'), [0, 1, 2, 3, 4, 5].map((i) => [0, 0.14 + i * 0.175, -0.04])),
    repetir(new THREE.BoxGeometry(0.11, 1.12, 0.09), m('#8a5a35'), fila(cuantos(l, 2), l - 0.12, (x) => [x, 0.56, -0.1]))
  ],
  'valla-seto': (m, l) => {
    const n = Math.ceil(l * 6);
    const bolas = (desde) => Array.from({ length: n }, (_, i) => {
      const k = i * 2 + desde;
      return [(((k * 0.618) % 1) - 0.5) * (l - 0.3), 0.2 + ((k * 0.371) % 1) * 0.62, -0.12 + ((k * 0.83) % 1) * 0.12, k, 0.85 + (k % 4) * 0.1];
    });
    return [
      repetir(new THREE.BoxGeometry(l - 0.1, 0.85, 0.22), m('#4c7a4d'), [[0, 0.42, -0.14]]),
      repetir(new THREE.IcosahedronGeometry(0.25, 2), m('#5f8f5b'), bolas(0)),
      repetir(new THREE.IcosahedronGeometry(0.25, 2), m('#7aa36a'), bolas(1))
    ];
  },
  'valla-piedra': (m, l) => [
    repetir(
      ajustarDibujo(new THREE.BoxGeometry(l, 0.9, 0.28), l, 0.9, 'valla-piedra'),
      m('#ffffff', { map: texturaDeEstilo('valla-piedra') }),
      [[0, 0.45, -0.14]]
    ),
    repetir(new THREE.BoxGeometry(l + 0.06, 0.09, 0.38), m('#cfc5b4'), [[0, 0.94, -0.14]])
  ]
};

// La valla de un lado, abierta donde hay que pasar
function crearValla(m, estilo, { desde, hasta, huecos }) {
  const valla = new THREE.Group();
  let x = desde;
  [...huecos.map(([, d]) => d).sort((a, b) => a - b), null].forEach((d) => {
    const fin = d === null ? hasta : d - MEDIO_PASO;
    if (fin - x > 0.3) {
      const tramo = new THREE.Group();
      tramo.add(...VALLAS[estilo](m, fin - x));
      tramo.position.x = (x + fin) / 2;
      // La sombra no sabe si la valla está bajada
      tramo.children.forEach((malla) => {
        malla.castShadow = false;
      });
      valla.add(tramo);
    }
    x = d + MEDIO_PASO;
  });
  return valla;
}

// Matas repartidas por el césped, sin tapar los muebles
function crearMatas(ancho, fondo) {
  const mata = new THREE.ConeGeometry(0.018, 0.13, 4);
  const sitios = Array.from({ length: Math.round(ancho * fondo * 2.4) }, (_, i) => [
    (((i * 0.618034) % 1) - 0.5) * (ancho - 0.8), 0.055, (((i * 0.754877) % 1) - 0.5) * (fondo - 0.8), ((i * 0.37) % 1) * 0.5 - 0.25, 0.7 + ((i * 0.53) % 1) * 0.7
  ]);
  const malla = repetir(mata, new THREE.MeshStandardMaterial({ color: '#7f9f62', roughness: 1 }), sitios);
  malla.castShadow = false;
  return malla;
}

// El hueco de una habitación sin abrir: su sitio en la casa, todavía sin suelo ni paredes
export function crearSolar(idSala) {
  const sala = new THREE.Group();
  const m = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1 });
  const { x, z, ancho, fondo } = plantaDe(idSala);
  const losa = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.3, fondo), m('#bccb9d'));
  losa.position.y = -0.2;
  losa.receiveShadow = true;
  const marca = 0.6;
  const rayas = (largo, lejos) => fila(cuantos(largo, 1.2), largo - 1.4, (v) => v).flatMap((v) => [[v, -lejos], [v, lejos]]);
  const a = repetir(new THREE.BoxGeometry(marca, 0.03, 0.14), m('#f4ecd4'), rayas(ancho, fondo / 2 - 0.45).map(([v, w]) => [v, -0.04, w]));
  const b = repetir(new THREE.BoxGeometry(0.14, 0.03, marca), m('#f4ecd4'), rayas(fondo, ancho / 2 - 0.45).map(([v, w]) => [w, -0.04, v]));
  sala.add(losa, a, b);
  sala.position.set(x, 0, z);
  return { sala, paredes: [] };
}

// El camino de losas que llega a la puerta de la calle, con su felpudo y dos macetas
function crearCamino() {
  const { x0, z } = plantaDe('pasillo');
  const m = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1 });
  const g = new THREE.Group();
  const losas = Array.from({ length: 6 }, (_, i) => [x0 - 1.9 - i * 1.45, -0.33, z + Math.sin(i * 1.1) * 0.3 * Math.min(1, i / 2), 0, 1]);
  g.add(
    repetir(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 9), m('#ddd3bf'), losas),
    repetir(new THREE.BoxGeometry(1.1, 0.2, 2.6), m('#cfc5b4'), [[x0 - 0.55, -0.28, z]]),
    repetir(new THREE.BoxGeometry(0.7, 0.04, 1.4), m('#a8744a'), [[x0 - 0.6, -0.16, z]]),
    repetir(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 18), m('#c07a56'), [[x0 - 0.6, 0.0, z - 1.8], [x0 - 0.6, 0.0, z + 1.8]]),
    repetir(new THREE.IcosahedronGeometry(0.45, 2), m('#7aa36a'), [[x0 - 0.6, 0.6, z - 1.8], [x0 - 0.6, 0.6, z + 1.8]])
  );
  return g;
}

// La parcela en la que está la casa
export function crearParcela() {
  const { ancho, fondo, esquina } = PARCELA;
  const forma = new THREE.Shape();
  const x = ancho / 2;
  const y = fondo / 2;
  forma.moveTo(-x + esquina, -y);
  forma.lineTo(x - esquina, -y).quadraticCurveTo(x, -y, x, -y + esquina);
  forma.lineTo(x, y - esquina).quadraticCurveTo(x, y, x - esquina, y);
  forma.lineTo(-x + esquina, y).quadraticCurveTo(-x, y, -x, y - esquina);
  forma.lineTo(-x, -y + esquina).quadraticCurveTo(-x, -y, -x + esquina, -y);
  const cesped = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.9, bevelEnabled: false, curveSegments: 10 }), [
    new THREE.MeshStandardMaterial({ color: '#a9c08a', roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: '#b08f66', roughness: 1 })
  ]);
  cesped.rotation.x = -Math.PI / 2;
  cesped.position.y = -1.25;
  cesped.receiveShadow = true;
  const parcela = new THREE.Group();
  parcela.add(cesped, crearCamino());
  return parcela;
}

export function crearSala({ sala: idSala, suelo, pared: estilo, esVela }) {
  const { exterior } = habitacion(idSala);
  const { x, z, ancho, fondo } = plantaDe(idSala);
  const orilla = exterior ? 0 : 0.6;
  const sala = new THREE.Group();
  const m = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const cielo = compartida(`cielo-${esVela}`, () => texturaCielo(esVela));
  // Fuera, la única pared es la fachada de la casa; el resto son vallas
  const papel = exterior ? 'pared-crema' : estilo;
  const dibujoPapel = texturaDeEstilo(papel);
  const { friso, aspereza = 0.9 } = DIBUJOS[papel];
  // Cada pared tiene sus materiales porque cada una se corta a su altura
  const crearMateriales = (corte) => {
    const c = (color, extra) => m(color, { clippingPlanes: [corte], ...extra });
    return {
      muro: c('#dcc7a4'),
      papel: c(new THREE.Color(LUZ_DE_PARED, LUZ_DE_PARED, LUZ_DE_PARED), { map: dibujoPapel, roughness: aspereza }),
      friso: c(friso || '#e9d9bd'),
      junta: c(new THREE.Color(friso || '#e9d9bd').multiplyScalar(0.8)),
      moldura: c(exterior ? '#b6ab98' : '#f3e7d0'),
      madera: c('#9a653a'),
      puerta: c('#b98254'),
      panel: c('#a87247'),
      puertaCalle: c('#6f8f72'),
      panelCalle: c('#5f7d63'),
      pomo: c('#d9ab52', { roughness: 0.4, metalness: 0.4 }),
      cortina: c('#dc9f7e', { side: THREE.DoubleSide, roughness: 1 }),
      escalon: c('#b6ab98'),
      interior: new THREE.MeshBasicMaterial({ color: esVela ? '#ffd88f' : '#b9cdcb', clippingPlanes: [corte] }),
      vista: new THREE.MeshBasicMaterial({ map: cielo, clippingPlanes: [corte] }),
      remate: m(exterior ? '#b9694a' : '#9a653a')
    };
  };

  const base = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.35, fondo), m(suelo === 'suelo-cesped' ? '#7a5a3c' : '#8a5a35'));
  base.position.y = -0.18;
  const tarima = new THREE.Mesh(
    ajustarDibujo(new THREE.PlaneGeometry(ancho - orilla, fondo - orilla), ancho - orilla, fondo - orilla, suelo),
    m('#ffffff', { map: texturaDeEstilo(suelo), roughness: DIBUJOS[suelo].aspereza ?? 0.7 })
  );
  tarima.rotation.x = -Math.PI / 2;
  tarima.receiveShadow = true;
  sala.add(base, tarima);
  if (suelo === 'suelo-cesped') sala.add(crearMatas(ancho, fondo));

  const paredes = paredesDe(idSala).map((datos) => {
    const { valla } = datos;
    const alto = valla ? ALTO_VALLA : ALTO_PARED;
    const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), alto);
    const partes = valla
      ? { pared: crearValla((color, extra) => m(color, { clippingPlanes: [corte], ...extra }), estilo, datos) }
      : crearPared(crearMateriales(corte), papel, datos, exterior ? 0 : 0.3);
    partes.pared.position[datos.eje] = datos.en;
    partes.pared.rotation.y = datos.rot;
    sala.add(partes.pared);
    return { ...datos, alto, bajo: valla ? ALTO_VALLA_BAJA : ALTO_PARED_BAJA, corte, remate: partes.remate, dintel: partes.dintel, subida: true };
  });
  sala.position.set(x, 0, z);
  return { sala, paredes };
}

export function liberarSala(sala) {
  sala.traverse((o) => {
    o.geometry?.dispose();
    [o.material].flat().forEach((m) => m?.dispose());
    if (o.isInstancedMesh) o.dispose();
  });
}

export function crearLuces(esVela) {
  const cielo = new THREE.HemisphereLight(esVela ? '#8f8aa3' : '#fff7ea', esVela ? '#6a4630' : '#d9b48a', esVela ? 1.0 : 1.9);
  const sol = new THREE.DirectionalLight(esVela ? '#b9b8dc' : '#ffeccb', esVela ? 0.7 : 2.0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 5;
  // De noche queda una luz cálida general para que se vea todo aunque no haya lámparas
  const calor = new THREE.PointLight('#ffbe7a', esVela ? 14 : 0, 14, 1.5);
  // Siempre las mismas: si el número cambiara con cada lámpara, habría que recompilar todos los materiales
  const lamparas = Array.from({ length: LAMPARAS }, () => new THREE.PointLight('#ffc983', 0, 4, 1.6));
  // El sol y la luz cálida acompañan a lo que se mira: así las sombras de una habitación salen nítidas
  const alumbrar = (x, z, cerca) => {
    const lejos = cerca ? 1 : 3.4;
    sol.position.set(x + 5.5 * lejos, 10 * lejos, z + 7.5 * lejos);
    sol.target.position.set(x, 0, z);
    const lado = cerca ? 11 : 28;
    Object.assign(sol.shadow.camera, { left: -lado, right: lado, top: lado, bottom: -lado, near: 1, far: cerca ? 30 : 90 });
    sol.shadow.camera.updateProjectionMatrix();
    calor.position.set(x + 0.5, 3.4, z + 0.5);
    calor.visible = cerca && esVela;
    cielo.intensity = esVela ? (cerca ? 1 : 2.5) : 1.9;
  };
  return { luces: [cielo, sol, sol.target, calor, ...lamparas], lamparas, alumbrar };
}
