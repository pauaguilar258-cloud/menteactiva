import * as THREE from 'three';
import { CIELOS, momentoDelDia } from '../utils/momento';
import { HABITACIONES, habitacion } from '../data/casa';
import { DIBUJOS, dibujarEstilo } from './dibujosCasa';
import { fusionar } from './muebles3D';
import { lienzo } from './piezas3D';

export const ALTO_PARED = 3.7;
const ALTO_PARED_BAJA = 0.14;
const ALTO_VALLA = 1.15;
const ALTO_VALLA_BAJA = -0.02;
// Las paredes reciben la luz de lado y salían más oscuras que su muestra
const LUZ_DE_PARED = 1.16;
const LAMPARAS = 4;
const PARCELA = { ancho: 54, fondo: 43, esquina: 5 };
const ANCHO = 10.6;

// Las cuatro paredes: qué eje dejan fijo, dónde están y hacia dónde miran
export const PAREDES = [
  { eje: 'z', en: -5, rot: 0 },
  { eje: 'x', en: -5, rot: Math.PI / 2 },
  { eje: 'x', en: 5, rot: -Math.PI / 2 },
  { eje: 'z', en: 5, rot: Math.PI }
];

// Dónde está cada habitación. Entre dos vecinas caben la pared de una y la de la otra
export function centroDe(id) {
  const [columna, fila] = habitacion(id).plano;
  return { x: (columna - 1.5) * ANCHO, z: (fila - 1) * ANCHO };
}

export function salaEn(x, z) {
  return HABITACIONES.find(({ id }) => {
    const centro = centroDe(id);
    return Math.abs(x - centro.x) <= ANCHO / 2 && Math.abs(z - centro.z) <= ANCHO / 2;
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

function crearPuerta(materiales) {
  const g = new THREE.Group();
  const poner = (w, h, d, material, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    malla.position.set(x, y, z);
    malla.receiveShadow = true;
    g.add(malla);
  };
  poner(1.5, 2.85, 0.08, materiales.puerta, 0, 1.425, 0.04);
  poner(0.14, 2.95, 0.14, materiales.madera, -0.8, 1.475, 0.07);
  poner(0.14, 2.95, 0.14, materiales.madera, 0.8, 1.475, 0.07);
  poner(1.84, 0.16, 0.16, materiales.madera, 0, 2.98, 0.08);
  [-0.33, 0.33].forEach((x) => {
    poner(0.5, 1.05, 0.03, materiales.panel, x, 2.1, 0.09);
    poner(0.5, 0.95, 0.03, materiales.panel, x, 0.85, 0.09);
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

const HUECOS = {
  ventana: (materiales) => [crearVentana(materiales), 2.2],
  puerta: (materiales) => [crearPuerta(materiales), 0],
  cristalera: (materiales) => [crearCristalera(materiales), 0]
};

// Una pared de 10 m mirando hacia +z, con su papel, su zócalo y su ventana o puerta.
// Se puede cortar a cualquier altura, para bajarla cuando queda entre la cámara y la sala.
function crearPared(materiales, estilo, hueco) {
  const pared = new THREE.Group();
  const poner = (geometria, material, x, y, z) => {
    const malla = new THREE.Mesh(geometria, material);
    malla.position.set(x, y, z);
    malla.receiveShadow = true;
    pared.add(malla);
  };
  poner(new THREE.BoxGeometry(ANCHO, ALTO_PARED + 0.35, 0.3), materiales.muro, 0, ALTO_PARED / 2 - 0.175, -0.155);
  poner(ajustarDibujo(new THREE.PlaneGeometry(10, ALTO_PARED), 10, ALTO_PARED, estilo), materiales.papel, 0, ALTO_PARED / 2, 0);
  if (DIBUJOS[estilo].friso) {
    poner(new THREE.BoxGeometry(10, 0.95, 0.03), materiales.friso, 0, 0.475, 0.005);
    for (let i = 0; i < 20; i += 1) {
      poner(new THREE.BoxGeometry(0.025, 0.72, 0.012), materiales.junta, -4.75 + i * 0.5, 0.53, 0.02);
    }
    poner(new THREE.BoxGeometry(10, 0.07, 0.08), materiales.moldura, 0, 0.97, 0.03);
  }
  poner(new THREE.BoxGeometry(10, 0.16, 0.06), materiales.moldura, 0, 0.08, 0.02);
  if (hueco) {
    const [tipo, x] = hueco;
    const [malla, y] = HUECOS[tipo](materiales);
    malla.position.set(x, y, 0);
    pared.add(malla);
  }
  fusionar(pared);
  pared.children.forEach((malla) => {
    malla.receiveShadow = true;
  });
  const remate = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.1, 0.32), materiales.remate);
  remate.position.z = -0.15;
  pared.add(remate);
  return { pared, remate };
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

const fila = (n, crear) => Array.from({ length: n }, (_, i) => crear(-5.1 + (10.2 * i) / (n - 1), i));

const VALLAS = {
  'valla-blanca': (m) => {
    const blanco = m('#fffdf6');
    const tabla = new THREE.Shape([[-0.075, 0], [0.075, 0], [0.075, 0.95], [0, 1.06], [-0.075, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)));
    return [
      repetir(new THREE.ExtrudeGeometry(tabla, { depth: 0.03, bevelEnabled: false }), blanco, fila(40, (x) => [x, 0, -0.03])),
      repetir(new THREE.BoxGeometry(10.4, 0.09, 0.04), blanco, [[0, 0.32, -0.06], [0, 0.76, -0.06]])
    ];
  },
  'valla-barandilla': (m) => [
    repetir(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 8), m('#5a4a3f', { roughness: 0.5 }), fila(72, (x) => [x, 0.53, -0.06])),
    repetir(new THREE.BoxGeometry(10.5, 0.04, 0.05), m('#5a4a3f', { roughness: 0.5 }), [[0, 0.09, -0.06]]),
    repetir(new THREE.BoxGeometry(0.08, 1, 0.08), m('#5a4a3f', { roughness: 0.5 }), fila(5, (x) => [x, 0.5, -0.06])),
    repetir(new THREE.BoxGeometry(10.6, 0.07, 0.15), m('#a8744a'), [[0, 1.03, -0.06]])
  ],
  'valla-listones': (m) => [
    repetir(new THREE.BoxGeometry(10.5, 0.14, 0.035), m('#bf8a5c'), [0, 1, 2, 3, 4, 5].map((i) => [0, 0.14 + i * 0.175, -0.04])),
    repetir(new THREE.BoxGeometry(0.11, 1.12, 0.09), m('#8a5a35'), fila(6, (x) => [x, 0.56, -0.1]))
  ],
  'valla-seto': (m) => {
    const bolas = (desde) => Array.from({ length: 62 }, (_, i) => {
      const n = i * 2 + desde;
      return [-5.05 + ((n * 0.618) % 1) * 10.1, 0.2 + ((n * 0.371) % 1) * 0.62, -0.12 + ((n * 0.83) % 1) * 0.12, n, 0.85 + (n % 4) * 0.1];
    });
    return [
      repetir(new THREE.BoxGeometry(10.5, 0.85, 0.22), m('#4c7a4d'), [[0, 0.42, -0.14]]),
      repetir(new THREE.IcosahedronGeometry(0.25, 2), m('#5f8f5b'), bolas(0)),
      repetir(new THREE.IcosahedronGeometry(0.25, 2), m('#7aa36a'), bolas(1))
    ];
  },
  'valla-piedra': (m) => {
    const muro = repetir(
      ajustarDibujo(new THREE.BoxGeometry(10.6, 0.9, 0.28), 10.6, 0.9, 'valla-piedra'),
      m('#ffffff', { map: texturaDeEstilo('valla-piedra') }),
      [[0, 0.45, -0.14]]
    );
    return [muro, repetir(new THREE.BoxGeometry(10.7, 0.09, 0.38), m('#cfc5b4'), [[0, 0.94, -0.14]])];
  }
};

// Matas repartidas por el césped, sin tapar los muebles
function crearMatas() {
  const mata = new THREE.ConeGeometry(0.018, 0.13, 4);
  const sitios = Array.from({ length: 260 }, (_, i) => [
    ((i * 0.618034) % 1) * 9.8 - 4.9, 0.055, ((i * 0.754877) % 1) * 9.8 - 4.9, ((i * 0.37) % 1) * 0.5 - 0.25, 0.7 + ((i * 0.53) % 1) * 0.7
  ]);
  const malla = repetir(mata, new THREE.MeshStandardMaterial({ color: '#7f9f62', roughness: 1 }), sitios);
  malla.castShadow = false;
  return malla;
}

// El hueco de una habitación sin abrir: su sitio en la casa, todavía sin suelo ni paredes
export function crearSolar(idSala) {
  const sala = new THREE.Group();
  const m = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1 });
  const losa = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.3, ANCHO), m('#bccb9d'));
  losa.position.y = -0.2;
  losa.receiveShadow = true;
  const marca = 0.6;
  const rayas = fila(9, (x) => x).flatMap((x) => [[x * 0.85, -4.6], [x * 0.85, 4.6]]);
  const a = repetir(new THREE.BoxGeometry(marca, 0.03, 0.14), m('#f4ecd4'), rayas.map(([x, z]) => [x, -0.04, z]));
  const b = repetir(new THREE.BoxGeometry(0.14, 0.03, marca), m('#f4ecd4'), rayas.map(([x, z]) => [z, -0.04, x]));
  sala.add(losa, a, b);
  const { x, z } = centroDe(idSala);
  sala.position.set(x, 0, z);
  return { sala, paredes: [] };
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
  return cesped;
}

export function crearSala({ sala: idSala, suelo, pared: estilo, esVela }) {
  const { exterior, huecos } = habitacion(idSala);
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
      pomo: c('#d9ab52', { roughness: 0.4, metalness: 0.4 }),
      cortina: c('#dc9f7e', { side: THREE.DoubleSide, roughness: 1 }),
      escalon: c('#b6ab98'),
      interior: new THREE.MeshBasicMaterial({ color: esVela ? '#ffd88f' : '#b9cdcb', clippingPlanes: [corte] }),
      vista: new THREE.MeshBasicMaterial({ map: cielo, clippingPlanes: [corte] }),
      remate: m(exterior ? '#b9694a' : '#9a653a')
    };
  };

  const base = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.35, ANCHO), m(suelo === 'suelo-cesped' ? '#7a5a3c' : '#8a5a35'));
  base.position.y = -0.18;
  const tarima = new THREE.Mesh(
    ajustarDibujo(new THREE.PlaneGeometry(exterior ? ANCHO : 10, exterior ? ANCHO : 10), 10, 10, suelo),
    m('#ffffff', { map: texturaDeEstilo(suelo), roughness: DIBUJOS[suelo].aspereza ?? 0.7 })
  );
  tarima.rotation.x = -Math.PI / 2;
  tarima.receiveShadow = true;
  sala.add(base, tarima);
  if (suelo === 'suelo-cesped') sala.add(crearMatas());

  const paredes = PAREDES.map((datos, i) => {
    const valla = exterior && i > 0;
    const alto = valla ? ALTO_VALLA : ALTO_PARED;
    const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), alto);
    let pared;
    let remate = null;
    if (valla) {
      pared = new THREE.Group();
      pared.add(...VALLAS[estilo]((color, extra) => m(color, { clippingPlanes: [corte], ...extra })));
      // La sombra no sabe si la valla está bajada
      pared.children.forEach((malla) => {
        malla.castShadow = false;
      });
    } else {
      ({ pared, remate } = crearPared(crearMateriales(corte), papel, huecos[i]));
    }
    pared.position[datos.eje] = datos.en;
    pared.rotation.y = datos.rot;
    sala.add(pared);
    return { ...datos, alto, bajo: valla ? ALTO_VALLA_BAJA : ALTO_PARED_BAJA, corte, remate, subida: true, colgable: !valla };
  });
  const { x, z } = centroDe(idSala);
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
    const lado = cerca ? 9 : 28;
    Object.assign(sol.shadow.camera, { left: -lado, right: lado, top: lado, bottom: -lado, near: 1, far: cerca ? 30 : 90 });
    sol.shadow.camera.updateProjectionMatrix();
    calor.position.set(x + 0.5, 3.4, z + 0.5);
    calor.visible = cerca && esVela;
    cielo.intensity = esVela ? (cerca ? 1 : 2.5) : 1.9;
  };
  return { luces: [cielo, sol, sol.target, calor, ...lamparas], lamparas, alumbrar };
}
