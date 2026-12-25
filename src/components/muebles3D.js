import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;

const C = {
  madera: '#a06a3c',
  maderaOscura: '#6f4425',
  maderaClara: '#d3a673',
  crema: '#f6ead3',
  lino: '#e7d6b8',
  terracota: '#c4694a',
  terracotaClara: '#dc9170',
  salvia: '#93a883',
  salviaOscura: '#7a906c',
  hoja: '#5f8f5b',
  hojaOscura: '#467348',
  mostaza: '#e0ac4b',
  azul: '#7ea3b0',
  ciruela: '#94697b',
  metal: '#4a423d',
  dorado: '#d9ab52',
  tierra: '#4b3324',
  carbon: '#2a201b'
};
const LIBROS = [C.terracota, C.salvia, C.azul, C.mostaza, C.ciruela, C.crema, C.hojaOscura];

// ---------- Materiales y texturas, compartidos entre objetos ----------
const materiales = new Map();

function mat(color, extra = {}) {
  const clave = color + JSON.stringify(extra);
  if (!materiales.has(clave)) {
    materiales.set(clave, new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...extra }));
  }
  return materiales.get(clave);
}

const tela = (color) => mat(color, { roughness: 1 });
const brillante = (color) => mat(color, { roughness: 0.35 });
const metal = (color) => mat(color, { roughness: 0.38, metalness: 0.45 });
const luz = (color = '#ffe3a6', fuerza = 0.9) =>
  mat(color, { emissive: '#ffbe62', emissiveIntensity: fuerza, side: THREE.DoubleSide });

export function lienzo(ancho, alto, pintar) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  pintar(canvas.getContext('2d'), ancho, alto);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

function matPintado(clave, ancho, alto, pintar, extra = {}) {
  if (!materiales.has(clave)) {
    materiales.set(
      clave,
      new THREE.MeshStandardMaterial({ map: lienzo(ancho, alto, pintar), roughness: 0.95, ...extra })
    );
  }
  return materiales.get(clave);
}

// ---------- Piezas: la posición es siempre el centro ----------
function pieza(geometria, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const malla = new THREE.Mesh(geometria, material);
  malla.position.set(x, y, z);
  malla.rotation.set(rx, ry, rz);
  return malla;
}

const caja = (w, h, d, material, pos, rot, radio = 0.03) =>
  pieza(new RoundedBoxGeometry(w, h, d, 3, Math.min(radio, w / 2.01, h / 2.01, d / 2.01)), material, pos, rot);

const cilindro = (arriba, abajo, alto, material, pos, rot, lados = 28) =>
  pieza(new THREE.CylinderGeometry(arriba, abajo, alto, lados), material, pos, rot);

function bola(radio, material, pos, escala = [1, 1, 1], detalle = 24) {
  const malla = pieza(new THREE.SphereGeometry(radio, detalle, Math.round(detalle * 0.7)), material, pos);
  malla.scale.set(...escala);
  return malla;
}

const torno = (perfil, material, pos, lados = 32) =>
  pieza(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), lados), material, pos);

const tubo = (puntos, radio, material, pos) =>
  pieza(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), 24, radio, 8),
    material,
    pos
  );

const aro = (radio, grosor, material, pos, rot) =>
  pieza(new THREE.TorusGeometry(radio, grosor, 10, 36), material, pos, rot);

// Patas torneadas en las cuatro esquinas, algo abiertas hacia fuera
function patas(ancho, fondo, alto, material, grosor = 0.035) {
  return [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) =>
      cilindro(grosor, grosor * 0.65, alto, material, [(sx * ancho) / 2, alto / 2, (sz * fondo) / 2], [
        -sz * 0.07,
        0,
        sx * 0.07
      ])
    )
  );
}

function mesita(ancho, alto, fondo, material = mat(C.maderaClara)) {
  return [
    caja(ancho, 0.06, fondo, material, [0, alto - 0.03, 0]),
    caja(ancho * 0.88, 0.13, fondo * 0.84, mat(C.madera), [0, alto - 0.12, 0]),
    bola(0.02, metal(C.dorado), [0, alto - 0.12, fondo * 0.43]),
    caja(ancho * 0.82, 0.03, fondo * 0.74, material, [0, 0.14, 0]),
    ...patas(ancho * 0.84, fondo * 0.78, alto - 0.06, mat(C.madera))
  ];
}

function maceta(radio, alto) {
  return [
    torno(
      [[0, 0], [radio * 0.7, 0], [radio * 0.92, alto * 0.78], [radio * 1.04, alto * 0.8], [radio * 1.06, alto], [radio * 0.9, alto], [radio * 0.88, alto * 0.88], [0, alto * 0.88]],
      mat(C.terracota)
    ),
    cilindro(radio * 0.87, radio * 0.87, 0.02, mat(C.tierra), [0, alto * 0.89, 0])
  ];
}

// Hoja de monstera: un corazón con cortes, curvado hacia abajo
function hojaMonstera(tamano) {
  const forma = new THREE.Shape();
  const PASOS = 72;
  for (let i = 0; i <= PASOS; i += 1) {
    const a = (i / PASOS) * TAU;
    const corazon = 0.72 + 0.28 * Math.cos(a) - 0.3 * Math.exp(-((a - Math.PI) ** 2) * 9);
    const lateral = Math.abs(Math.sin(a));
    const corte = lateral > 0.35 && Math.cos(a * 11) > 0.72 ? 0.62 : 1;
    const x = Math.sin(a) * corazon * corte * 0.82;
    const y = Math.cos(a) * corazon + 0.55;
    if (i === 0) forma.moveTo(x, y);
    else forma.lineTo(x, y);
  }
  const geometria = new THREE.ShapeGeometry(forma, 1);
  const pos = geometria.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setXYZ(i, x * tamano, y * tamano, (-0.16 * y * y - 0.22 * x * x) * tamano);
  }
  geometria.computeVertexNormals();
  return geometria;
}

function filaDeLibros(ancho, base, z, semilla, tumbado = false) {
  const piezas = [];
  let x = -ancho / 2;
  for (let i = 0; x < ancho / 2 - 0.05; i += 1) {
    const n = (semilla * 7 + i * 5) % 11;
    const grosor = 0.05 + (n % 4) * 0.012;
    const alto = 0.23 + (n % 5) * 0.018;
    if (x + grosor > ancho / 2) break;
    piezas.push(
      caja(grosor - 0.006, alto, 0.2, tela(LIBROS[(semilla + i * 3) % LIBROS.length]), [x + grosor / 2, base + alto / 2, z], undefined, 0.01)
    );
    x += grosor;
    if (tumbado && i === 5) break;
  }
  return piezas;
}

function estanteria(ancho, alto, fondo, baldas, material, trasera) {
  const g = 0.05;
  return [
    caja(g, alto, fondo, material, [-ancho / 2 + g / 2, alto / 2, 0], undefined, 0.015),
    caja(g, alto, fondo, material, [ancho / 2 - g / 2, alto / 2, 0], undefined, 0.015),
    caja(ancho - g, alto - 0.04, 0.03, trasera, [0, alto / 2, -fondo / 2 + 0.02], undefined, 0.01),
    caja(ancho + 0.05, 0.05, fondo + 0.04, material, [0, alto, 0], undefined, 0.02),
    ...baldas.map((y) => caja(ancho - g, 0.04, fondo - 0.02, material, [0, y, 0], undefined, 0.012))
  ];
}

function animada(malla, mover) {
  malla.userData.animar = mover;
  return malla;
}

function vapor(x, y, z) {
  return [0, 1].map((i) =>
    animada(
      bola(0.035, mat('#fffaf0', { transparent: true, opacity: 0.35, depthWrite: false }), [x, y, z], [1, 1.5, 1], 10),
      (m, t) => {
        const f = (t * 0.35 + i * 0.5) % 1;
        m.position.set(x + Math.sin(f * 7 + i * 2) * 0.025, y + f * 0.26, z);
        m.scale.setScalar(0.25 + Math.sin(f * Math.PI) * 0.8);
      }
    )
  );
}

function taza(x, y, z) {
  return [
    torno([[0, 0], [0.055, 0], [0.075, 0.03], [0.08, 0.11], [0.07, 0.11], [0.062, 0.03], [0, 0.03]], brillante(C.crema), [x, y, z], 20),
    cilindro(0.071, 0.071, 0.005, mat('#6b4128'), [x, y + 0.092, z]),
    aro(0.032, 0.009, brillante(C.crema), [x + 0.09, y + 0.06, z])
  ];
}

const pantallaDeLampara = (arriba, abajo, alto, pos) => [
  pieza(new THREE.CylinderGeometry(arriba, abajo, alto, 32, 1, true), luz(), pos),
  aro(abajo, 0.008, tela(C.lino), [pos[0], pos[1] - alto / 2, pos[2]], [Math.PI / 2, 0, 0]),
  aro(arriba, 0.008, tela(C.lino), [pos[0], pos[1] + alto / 2, pos[2]], [Math.PI / 2, 0, 0])
];

const cojin = (w, h, d, color, pos, rot) => caja(w, h, d, tela(color), pos, rot, Math.min(w, h, d) * 0.48);

// ---------- Catálogo ----------
const MODELOS = {
  'alfombra-tejida': () => {
    const dibujo = matPintado('alfombra', 512, 352, (c, w, h) => {
      c.fillStyle = C.terracota;
      c.fillRect(0, 0, w, h);
      c.fillStyle = C.crema;
      c.fillRect(26, 26, w - 52, h - 52);
      c.fillStyle = C.terracotaClara;
      c.fillRect(42, 42, w - 84, h - 84);
      for (let fila = 0; fila < 3; fila += 1) {
        for (let col = 0; col < 5; col += 1) {
          const x = 90 + col * 83;
          const y = 92 + fila * 84;
          [[36, C.crema], [24, C.terracota], [11, C.mostaza]].forEach(([r, color]) => {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(x, y - r);
            c.lineTo(x + r, y);
            c.lineTo(x, y + r);
            c.lineTo(x - r, y);
            c.fill();
          });
        }
      }
      c.fillStyle = 'rgba(70,35,20,.07)';
      for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
    });
    const flecos = [-1, 1].flatMap((lado) =>
      Array.from({ length: 19 }, (_, i) =>
        caja(0.09, 0.012, 0.03, tela(C.crema), [lado * 1.33, 0.01, -0.83 + i * 0.092], undefined, 0.005)
      )
    );
    return [
      caja(2.6, 0.03, 1.8, tela(C.terracota), [0, 0.015, 0], undefined, 0.012),
      pieza(new THREE.PlaneGeometry(2.58, 1.78), dibujo, [0, 0.032, 0], [-Math.PI / 2, 0, 0]),
      ...flecos
    ];
  },

  'tapete-redondo': () => [
    ...[[1.05, C.crema], [0.9, C.mostaza], [0.78, C.crema], [0.6, C.salvia], [0.46, C.crema], [0.26, C.terracotaClara]].map(
      ([r, color], i) => cilindro(r, r, 0.024, tela(color), [0, 0.012 + i * 0.004, 0], undefined, 48)
    ),
    ...Array.from({ length: 28 }, (_, i) =>
      bola(0.045, tela(C.crema), [Math.cos((i / 28) * TAU) * 1.06, 0.02, Math.sin((i / 28) * TAU) * 1.06], [1, 0.6, 1], 8)
    )
  ],

  'planta-monstera': () => {
    const verdes = [C.hoja, C.hojaOscura].map((c) => mat(c, { side: THREE.DoubleSide, roughness: 0.6 }));
    const hojas = Array.from({ length: 9 }, (_, i) => {
      const giro = i * 2.4;
      const dentro = i / 9;
      const alcance = 0.36 - dentro * 0.24;
      const alto = 0.6 + dentro * 0.52;
      const punta = [Math.sin(giro) * alcance, alto, Math.cos(giro) * alcance];
      const hoja = pieza(hojaMonstera(0.25 - dentro * 0.05), verdes[i % 2], punta);
      hoja.rotation.set(Math.PI / 2 - 0.35 - dentro * 0.5, giro, 0, 'YXZ');
      return [hoja, tubo([[0, 0.3, 0], [punta[0] * 0.35, alto * 0.7, punta[2] * 0.35], punta], 0.012, mat(C.hojaOscura))];
    });
    return [...maceta(0.28, 0.38), ...hojas.flat()];
  },

  'bonsai-calma': () => [
    caja(0.62, 0.15, 0.42, mat(C.azul, { roughness: 0.45 }), [0, 0.11, 0], undefined, 0.05),
    caja(0.55, 0.03, 0.35, mat('#6d7d4b'), [0, 0.185, 0]),
    ...[-0.2, 0.2].map((x) => caja(0.1, 0.05, 0.34, mat(C.azul, { roughness: 0.45 }), [x, 0.025, 0])),
    tubo([[-0.05, 0.17, 0], [0.09, 0.32, 0.02], [-0.06, 0.48, 0], [0.05, 0.68, 0]], 0.042, mat(C.maderaOscura)),
    tubo([[0.02, 0.4, 0], [0.16, 0.47, 0.03], [0.26, 0.5, 0.04]], 0.022, mat(C.maderaOscura)),
    tubo([[-0.03, 0.46, 0], [-0.16, 0.54, 0.02], [-0.24, 0.58, 0]], 0.02, mat(C.maderaOscura)),
    ...[[0.05, 0.76, 0, 0.23], [0.28, 0.55, 0.04, 0.17], [-0.25, 0.63, 0, 0.18], [-0.05, 0.7, 0.13, 0.15], [0.14, 0.68, -0.12, 0.15]].map(
      ([x, y, z, r], i) => bola(r, mat(i % 2 ? C.hojaOscura : C.hoja, { roughness: 1 }), [x, y, z], [1.15, 0.55, 1], 14)
    ),
    bola(0.045, mat('#a59c8d'), [0.2, 0.2, 0.1], [1.3, 0.8, 1], 10)
  ],

  'mesita-cafe': () => [
    cilindro(0.55, 0.53, 0.05, mat(C.maderaClara), [0, 0.45, 0], undefined, 44),
    aro(0.54, 0.02, mat(C.madera), [0, 0.44, 0], [Math.PI / 2, 0, 0]),
    cilindro(0.36, 0.36, 0.025, mat(C.maderaClara), [0, 0.18, 0], undefined, 36),
    ...patas(0.6, 0.6, 0.43, mat(C.madera), 0.034),
    ...taza(0.14, 0.476, 0.1),
    ...vapor(0.14, 0.62, 0.1),
    caja(0.3, 0.035, 0.22, tela(C.salvia), [-0.17, 0.495, -0.04], [0, 0.35, 0], 0.01),
    caja(0.27, 0.03, 0.2, tela(C.crema), [-0.16, 0.527, -0.05], [0, 0.15, 0], 0.01)
  ],

  'mesita-noche': () => [
    caja(0.56, 0.42, 0.44, mat(C.maderaClara), [0, 0.33, 0], undefined, 0.04),
    caja(0.62, 0.045, 0.5, mat(C.madera), [0, 0.55, 0]),
    ...[0.42, 0.24].flatMap((y) => [
      caja(0.46, 0.15, 0.03, mat('#deb887'), [0, y, 0.22]),
      bola(0.02, metal(C.dorado), [0, y, 0.245], undefined, 12)
    ]),
    ...patas(0.44, 0.32, 0.13, mat(C.madera), 0.03),
    bola(0.07, brillante(C.terracota), [-0.13, 0.63, -0.04], [1, 0.9, 1]),
    ...pantallaDeLampara(0.09, 0.15, 0.17, [-0.13, 0.78, -0.04]),
    caja(0.18, 0.035, 0.23, tela(C.azul), [0.13, 0.59, 0.04], [0, -0.25, 0], 0.01),
    caja(0.16, 0.03, 0.21, tela(C.mostaza), [0.13, 0.622, 0.04], [0, 0.1, 0], 0.01)
  ],

  'lampara-mesa': () => [
    torno([[0, 0], [0.13, 0], [0.13, 0.02], [0.05, 0.04], [0.11, 0.13], [0.12, 0.2], [0.03, 0.29], [0.025, 0.36], [0, 0.36]], brillante(C.salvia)),
    ...pantallaDeLampara(0.15, 0.26, 0.24, [0, 0.47, 0]),
    bola(0.022, metal(C.dorado), [0, 0.61, 0], undefined, 12)
  ],

  'puf-cozy': () => [
    torno([[0, 0], [0.38, 0], [0.47, 0.08], [0.5, 0.2], [0.46, 0.33], [0.34, 0.41], [0.12, 0.43], [0, 0.42]], tela(C.terracotaClara), undefined, 40),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU;
      return tubo(
        [[0.36, 0.01], [0.475, 0.08], [0.505, 0.2], [0.465, 0.335], [0.34, 0.418], [0.05, 0.436]].map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r]),
        0.008,
        tela(C.terracota)
      );
    }),
    bola(0.045, tela(C.terracota), [0, 0.43, 0], [1, 0.5, 1], 14)
  ],

  'chimenea-lena': () => {
    const ladrillo = matPintado('ladrillo', 512, 512, (c, w, h) => {
      c.fillStyle = '#d9c7ae';
      c.fillRect(0, 0, w, h);
      const tonos = ['#c98a6b', '#bf7d60', '#d39a7a', '#c48468'];
      for (let f = 0; f < 10; f += 1) {
        for (let k = -1; k < 5; k += 1) {
          c.fillStyle = tonos[(f * 3 + k * 5 + 20) % 4];
          c.beginPath();
          c.roundRect(k * 104 + (f % 2) * 52 + 4, f * 51.2 + 4, 96, 43, 6);
          c.fill();
        }
      }
    });
    const llama = (x, alto, color, fase) =>
      animada(
        pieza(
          new THREE.LatheGeometry([[0, 0], [0.09, 0.05], [0.1, 0.14], [0.05, 0.3], [0, 0.42]].map(([r, y]) => new THREE.Vector2(r, y * alto)), 14),
          new THREE.MeshBasicMaterial({ color }),
          [x, 0.2, 0.12]
        ),
        (m, t) => {
          m.scale.y = 1 + Math.sin(t * 7 + fase) * 0.1 + Math.sin(t * 11.3 + fase) * 0.06;
          m.rotation.z = Math.sin(t * 3.1 + fase) * 0.07;
        }
      );
    return [
      pieza(new THREE.BoxGeometry(0.29, 1.0, 0.5), ladrillo, [-0.51, 0.5, 0]),
      pieza(new THREE.BoxGeometry(0.29, 1.0, 0.5), ladrillo, [0.51, 0.5, 0]),
      pieza(new THREE.BoxGeometry(0.73, 0.32, 0.5), ladrillo, [0, 0.84, 0]),
      caja(0.8, 0.75, 0.06, mat(C.carbon), [0, 0.38, -0.22]),
      caja(1.46, 0.07, 0.68, mat('#b3a28d'), [0, 0.035, 0.05]),
      caja(1.48, 0.09, 0.62, mat(C.madera), [0, 1.04, 0.02]),
      caja(1.34, 0.05, 0.54, mat(C.maderaOscura), [0, 0.98, 0.01]),
      ...[-0.12, 0.12].map((x) => cilindro(0.05, 0.05, 0.44, mat(C.maderaOscura), [x, 0.12, 0.08], [Math.PI / 2, 0, x * 2], 12)),
      cilindro(0.05, 0.05, 0.5, mat(C.madera), [0, 0.2, 0.1], [0, 0.3, Math.PI / 2], 12),
      llama(-0.11, 0.8, '#ff9d3c', 0),
      llama(0.11, 0.9, '#ff8a2a', 2),
      llama(0, 1.1, '#ffc65c', 4),
      cilindro(0.045, 0.05, 0.16, tela(C.crema), [-0.5, 1.165, 0.05], undefined, 16),
      cilindro(0.04, 0.045, 0.11, tela(C.crema), [-0.37, 1.14, 0.1], undefined, 16),
      torno([[0, 0], [0.06, 0], [0.09, 0.08], [0.05, 0.17], [0.06, 0.2], [0, 0.2]], brillante(C.azul), [0.5, 1.085, 0.03], 20),
      ...[-0.05, 0.02, 0.07].map((d, i) =>
        bola(0.05, mat(i % 2 ? C.salvia : C.hoja), [0.5 + d, 1.36 + i * 0.04, 0.03], [0.8, 1.6, 0.8], 10)
      )
    ];
  },

  'silla-lectura': () => [
    ...patas(0.54, 0.5, 0.26, mat(C.madera), 0.035),
    caja(0.72, 0.14, 0.66, tela(C.mostaza), [0, 0.31, 0], undefined, 0.06),
    cojin(0.6, 0.15, 0.56, '#e9bf6d', [0, 0.43, 0.04]),
    caja(0.72, 0.72, 0.15, tela(C.mostaza), [0, 0.72, -0.29], [-0.14, 0, 0], 0.07),
    ...[-0.36, 0.36].map((x) => caja(0.13, 0.32, 0.6, tela(C.mostaza), [x, 0.46, 0], undefined, 0.06)),
    cojin(0.36, 0.32, 0.12, C.crema, [0.03, 0.66, -0.14], [-0.2, 0, 0.08])
  ],

  'sofa-mullido': () => [
    ...patas(1.5, 0.6, 0.14, mat(C.madera), 0.04),
    caja(1.78, 0.24, 0.84, tela(C.salviaOscura), [0, 0.24, 0], undefined, 0.08),
    caja(1.7, 0.62, 0.22, tela(C.salviaOscura), [0, 0.58, -0.33], [-0.08, 0, 0], 0.1),
    ...[-0.85, 0.85].map((x) => caja(0.22, 0.46, 0.84, tela(C.salviaOscura), [x, 0.4, 0], undefined, 0.1)),
    ...[-0.37, 0.37].flatMap((x) => [
      cojin(0.75, 0.2, 0.66, C.salvia, [x, 0.44, 0.07]),
      cojin(0.72, 0.42, 0.2, C.salvia, [x, 0.7, -0.2], [-0.16, 0, 0])
    ]),
    cojin(0.36, 0.34, 0.13, C.terracotaClara, [-0.55, 0.68, 0], [-0.25, 0.25, 0.1]),
    cojin(0.32, 0.3, 0.12, C.crema, [0.58, 0.66, 0.02], [-0.25, -0.3, -0.1])
  ],

  'cama-acogedora': () => [
    ...patas(1.3, 1.8, 0.16, mat(C.madera), 0.05),
    caja(1.46, 0.18, 2.02, mat(C.madera), [0, 0.24, 0], undefined, 0.04),
    caja(1.36, 0.22, 1.9, tela(C.crema), [0, 0.42, 0.01], undefined, 0.09),
    caja(1.5, 0.95, 0.1, mat(C.madera), [0, 0.6, -0.99], undefined, 0.05),
    ...[-0.46, 0, 0.46].map((x) => caja(0.4, 0.5, 0.04, mat(C.maderaClara), [x, 0.74, -0.93], undefined, 0.03)),
    caja(1.48, 0.2, 1.24, tela(C.terracotaClara), [0, 0.5, 0.38], undefined, 0.09),
    caja(1.49, 0.07, 0.26, tela(C.crema), [0, 0.59, -0.2], undefined, 0.035),
    caja(1.5, 0.05, 0.44, tela(C.salvia), [0, 0.6, 0.62], undefined, 0.025),
    ...[-0.35, 0.35].map((x) => cojin(0.6, 0.18, 0.4, '#fff8ea', [x, 0.61, -0.65], [0.28, 0, 0])),
    cojin(0.38, 0.3, 0.13, C.mostaza, [0, 0.72, -0.42], [-0.5, 0, 0])
  ],

  'estanteria-libros': () => [
    ...estanteria(1.1, 1.55, 0.36, [0.06, 0.55, 1.04], mat(C.madera), mat(C.maderaOscura)),
    ...filaDeLibros(0.9, 0.08, 0.02, 1),
    ...filaDeLibros(0.5, 0.57, 0.02, 4).map((m) => m.translateX(-0.2)),
    ...filaDeLibros(0.56, 1.06, 0.02, 2).map((m) => m.translateX(0.17)),
    torno([[0, 0], [0.06, 0], [0.09, 0.09], [0.04, 0.19], [0.05, 0.22], [0, 0.22]], brillante(C.crema), [0.3, 0.57, 0.02], 20),
    cilindro(0.08, 0.06, 0.12, mat(C.terracota), [-0.33, 1.12, 0.02]),
    bola(0.12, mat(C.hoja, { roughness: 1 }), [-0.33, 1.25, 0.02], [1, 0.85, 1], 12)
  ],

  'estanteria-baja': () => [
    ...estanteria(1.52, 0.76, 0.38, [0.06, 0.41], mat(C.maderaClara), mat(C.madera)),
    caja(0.04, 0.7, 0.34, mat(C.maderaClara), [0, 0.38, 0], undefined, 0.012),
    ...[-0.37, 0.37].map((x) => caja(0.52, 0.22, 0.28, tela('#c79a62'), [x, 0.2, 0.03], undefined, 0.05)),
    ...[-0.37, 0.37].map((x) => caja(0.18, 0.035, 0.03, tela(C.crema), [x, 0.24, 0.17], undefined, 0.012)),
    ...filaDeLibros(0.6, 0.43, 0.02, 3).map((m) => m.translateX(-0.37)),
    ...filaDeLibros(0.34, 0.43, 0.02, 5).map((m) => m.translateX(0.24)),
    cilindro(0.1, 0.075, 0.15, mat(C.terracota), [0.48, 0.86, 0]),
    ...Array.from({ length: 7 }, (_, i) =>
      bola(0.075, mat(i % 2 ? C.hoja : C.hojaOscura), [0.48 + Math.cos(i * 0.9) * 0.08, 0.98 + (i % 3) * 0.04, Math.sin(i * 0.9) * 0.08], [0.7, 1.25, 0.7], 10)
    ),
    caja(0.26, 0.32, 0.03, mat(C.madera), [-0.4, 0.94, -0.05], [-0.14, 0.15, 0], 0.01),
    caja(0.2, 0.26, 0.032, tela(C.terracotaClara), [-0.399, 0.94, -0.045], [-0.14, 0.15, 0], 0.01)
  ],

  'estanteria-alta': () => [
    ...estanteria(0.84, 2.15, 0.34, [0.06, 0.48, 0.9, 1.32, 1.74], mat(C.maderaOscura), mat('#8a5a35')),
    ...filaDeLibros(0.68, 0.08, 0.02, 2),
    caja(0.6, 0.24, 0.26, tela('#c79a62'), [0, 0.63, 0.02], undefined, 0.05),
    ...filaDeLibros(0.4, 0.92, 0.02, 6).map((m) => m.translateX(-0.13)),
    bola(0.09, brillante(C.mostaza), [0.24, 1.0, 0.03]),
    ...filaDeLibros(0.68, 1.34, 0.02, 4),
    cilindro(0.09, 0.07, 0.12, brillante(C.crema), [0, 1.82, 0.03]),
    ...Array.from({ length: 6 }, (_, i) =>
      tubo(
        [[0, 1.87, 0.03], [Math.cos(i) * 0.12, 1.96, 0.05 + Math.abs(Math.sin(i)) * 0.09], [Math.cos(i) * 0.21, 1.76 - (i % 3) * 0.07, 0.17]],
        0.02,
        mat(i % 2 ? C.hoja : C.hojaOscura)
      )
    )
  ],

  'lampara-pie': () => [
    ...[0, 1, 2].map((i) => {
      const a = (i / 3) * TAU + 0.5;
      return tubo([[0, 1.2, 0], [Math.cos(a) * 0.14, 0.6, Math.sin(a) * 0.14], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]], 0.021, mat(C.maderaClara));
    }),
    cilindro(0.05, 0.05, 0.09, metal(C.dorado), [0, 1.2, 0]),
    ...pantallaDeLampara(0.24, 0.35, 0.36, [0, 1.42, 0])
  ],

  'reloj-cuco': () => {
    const tejado = (lado) => caja(0.56, 0.07, 0.34, mat(C.maderaOscura), [lado * 0.2, 1.24, 0.15], [0, 0, -lado * 0.72], 0.02);
    const esfera = matPintado('esfera', 256, 256, (c) => {
      c.fillStyle = '#fbf2df';
      c.fillRect(0, 0, 256, 256);
      c.translate(128, 128);
      for (let i = 0; i < 12; i += 1) {
        c.fillStyle = C.maderaOscura;
        c.fillRect(-4, -112, 8, i % 3 ? 14 : 26);
        c.rotate(TAU / 12);
      }
    });
    const aguja = (largo, grosor, minutosPorVuelta) =>
      animada(
        pieza(new THREE.BoxGeometry(grosor, largo, 0.012).translate(0, largo / 2 - 0.02, 0), mat(C.carbon), [0, 0.86, 0.285]),
        (m) => {
          const ahora = new Date();
          m.rotation.z = (-(ahora.getHours() * 60 + ahora.getMinutes()) / minutosPorVuelta) * TAU;
        }
      );
    const pendulo = new THREE.Group();
    pendulo.position.set(0, 0.52, 0.1);
    pendulo.add(
      cilindro(0.01, 0.01, 0.4, metal(C.dorado), [0, -0.2, 0], undefined, 8),
      cilindro(0.075, 0.075, 0.02, metal(C.dorado), [0, -0.42, 0], [Math.PI / 2, 0, 0])
    );
    return [
      caja(0.6, 0.72, 0.24, mat(C.madera), [0, 0.82, 0.13]),
      pieza(new THREE.CylinderGeometry(0.001, 0.3, 0.26, 4, 1).rotateY(Math.PI / 4).scale(1.42, 1, 0.55), mat(C.madera), [0, 1.27, 0.13]),
      tejado(-1),
      tejado(1),
      cilindro(0.22, 0.22, 0.03, mat(C.maderaOscura), [0, 0.86, 0.255], [Math.PI / 2, 0, 0], 40),
      pieza(new THREE.CircleGeometry(0.19, 40), esfera, [0, 0.86, 0.274]),
      aguja(0.12, 0.022, 720),
      aguja(0.17, 0.014, 60),
      caja(0.15, 0.15, 0.02, mat(C.carbon), [0, 1.18, 0.255], undefined, 0.01),
      bola(0.045, mat(C.mostaza), [0, 1.16, 0.28], undefined, 14),
      pieza(new THREE.ConeGeometry(0.014, 0.04, 8), mat(C.terracota), [0, 1.16, 0.335], [Math.PI / 2, 0, 0]),
      caja(0.68, 0.06, 0.28, mat(C.maderaOscura), [0, 0.45, 0.13]),
      ...[-0.24, 0.24].flatMap((x) => [bola(0.055, mat(C.hoja), [x, 0.52, 0.25], [1.4, 0.7, 0.5], 10)]),
      animada(pendulo, (m, t) => {
        m.rotation.z = Math.sin(t * 2.6) * 0.2;
      })
    ];
  },

  'cuadro-paisaje': () => [
    caja(0.98, 0.72, 0.06, mat(C.maderaClara), [0, 0.36, 0.03], undefined, 0.02),
    caja(0.88, 0.62, 0.02, tela('#fff8ea'), [0, 0.36, 0.056], undefined, 0.005),
    pieza(
      new THREE.PlaneGeometry(0.74, 0.48),
      matPintado('paisaje', 512, 332, (c, w, h) => {
        const cielo = c.createLinearGradient(0, 0, 0, h);
        cielo.addColorStop(0, '#f1b98a');
        cielo.addColorStop(1, '#fbe6bd');
        c.fillStyle = cielo;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff3cf';
        c.beginPath();
        c.arc(350, 128, 42, 0, TAU);
        c.fill();
        [['#c58f86', 170, 58, 0.011, 0], ['#94697b', 220, 38, 0.017, 2], ['#7a906c', 270, 20, 0.02, 4]].forEach(([color, y, amp, f, fase]) => {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(0, h);
          for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * f + fase) * amp);
          c.lineTo(w, h);
          c.fill();
        });
      }),
      [0, 0.36, 0.068]
    )
  ],

  'pizarra-notas': () => [
    caja(1.06, 0.78, 0.06, mat(C.maderaClara), [0, 0.4, 0.03], undefined, 0.02),
    pieza(
      new THREE.PlaneGeometry(0.92, 0.64),
      matPintado('pizarra', 512, 356, (c, w, h) => {
        c.fillStyle = '#3e5a4b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(255,250,235,.85)';
        c.lineWidth = 6;
        c.lineCap = 'round';
        c.strokeRect(44, 60, 150, 150);
        c.beginPath();
        [94, 144].forEach((p) => {
          c.moveTo(p, 60);
          c.lineTo(p, 210);
          c.moveTo(44, p + 16);
          c.lineTo(194, p + 16);
        });
        c.stroke();
        [[250, 84, 200], [250, 134, 150], [250, 184, 180]].forEach(([x, y, l]) => {
          c.beginPath();
          for (let i = 0; i <= l; i += 6) c.lineTo(x + i, y + Math.sin(i * 0.25) * 5);
          c.stroke();
        });
        c.strokeStyle = '#f0c667';
        c.beginPath();
        c.moveTo(250, 290);
        c.bezierCurveTo(200, 250, 230, 222, 250, 246);
        c.bezierCurveTo(270, 222, 300, 250, 250, 290);
        c.stroke();
      }),
      [0, 0.4, 0.062]
    ),
    caja(0.98, 0.04, 0.12, mat(C.madera), [0, 0.02, 0.08], undefined, 0.015),
    ...[[-0.2, C.crema], [-0.08, C.mostaza], [0.04, C.terracotaClara]].map(([x, color]) =>
      cilindro(0.014, 0.014, 0.09, tela(color), [x, 0.055, 0.09], [0, 0, Math.PI / 2], 10)
    )
  ],

  'guirnalda-luces': () => {
    const curva = (x) => 0.1 + (x / 0.85) ** 2 * 0.26 - 0.16;
    const puntos = Array.from({ length: 13 }, (_, i) => -0.85 + (i * 1.7) / 12);
    return [
      tubo(puntos.map((x) => [x, curva(x), 0.05]), 0.009, mat(C.metal)),
      ...puntos.slice(1, -1).flatMap((x, i) => [
        cilindro(0.016, 0.016, 0.04, mat(C.metal), [x, curva(x) - 0.025, 0.05], undefined, 10),
        animada(bola(0.045, luz('#ffe09a', 1.3).clone(), [x, curva(x) - 0.08, 0.05], [1, 1.25, 1], 14), (m, t) => {
          m.material.emissiveIntensity = 1.15 + Math.sin(t * 1.4 + i * 1.9) * 0.35;
        })
      ])
    ];
  },

  'cafetera-cozy': () => [
    ...mesita(0.78, 0.5, 0.5),
    caja(0.34, 0.06, 0.3, brillante(C.terracota), [-0.1, 0.53, 0]),
    caja(0.34, 0.4, 0.13, brillante(C.terracota), [-0.1, 0.72, -0.08], undefined, 0.05),
    caja(0.34, 0.13, 0.3, brillante(C.terracota), [-0.1, 0.9, 0], undefined, 0.05),
    cilindro(0.05, 0.035, 0.05, metal(C.metal), [-0.1, 0.815, 0.05], undefined, 18),
    torno([[0, 0], [0.08, 0], [0.105, 0.06], [0.075, 0.16], [0.085, 0.18]], mat('#7a4a2a', { roughness: 0.15 }), [-0.1, 0.56, 0.05], 24),
    aro(0.045, 0.01, mat(C.carbon), [0.015, 0.65, 0.05]),
    bola(0.018, metal(C.dorado), [0.02, 0.9, 0.15], undefined, 12),
    ...taza(0.24, 0.5, 0.06),
    ...vapor(0.24, 0.65, 0.06)
  ],

  'maquina-escribir': () => [
    ...mesita(0.78, 0.5, 0.52),
    caja(0.48, 0.1, 0.38, brillante(C.salviaOscura), [0, 0.55, 0.02], undefined, 0.04),
    caja(0.46, 0.16, 0.18, brillante(C.salviaOscura), [0, 0.63, -0.08], undefined, 0.05),
    ...[0, 1, 2].flatMap((f) =>
      Array.from({ length: 8 }, (_, i) =>
        cilindro(0.018, 0.018, 0.02, mat(C.crema), [-0.165 + i * 0.047 + (f % 2) * 0.012, 0.612 + (2 - f) * 0.014, 0.07 + f * 0.05], undefined, 12)
      )
    ),
    cilindro(0.04, 0.04, 0.5, mat(C.carbon), [0, 0.72, -0.1], [0, 0, Math.PI / 2], 18),
    ...[-0.27, 0.27].map((x) => cilindro(0.045, 0.045, 0.03, metal(C.dorado), [x, 0.72, -0.1], [0, 0, Math.PI / 2], 18)),
    pieza(
      new THREE.PlaneGeometry(0.3, 0.32),
      matPintado('folio', 256, 272, (c, w, h) => {
        c.fillStyle = '#fffaf0';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#8b7a6b';
        for (let i = 0; i < 6; i += 1) c.fillRect(30, 40 + i * 28, i % 3 === 2 ? 110 : 190, 6);
      }, { side: THREE.DoubleSide }),
      [0, 0.89, -0.13],
      [-0.2, 0, 0]
    )
  ],

  'tocadiscos-vinilo': () => {
    const disco = pieza(
      new THREE.CylinderGeometry(0.19, 0.19, 0.014, 40),
      [
        mat(C.carbon, { roughness: 0.4 }),
        matPintado('vinilo', 256, 256, (c) => {
          c.fillStyle = '#2a201b';
          c.fillRect(0, 0, 256, 256);
          c.strokeStyle = 'rgba(255,240,215,.16)';
          for (let r = 52; r < 124; r += 8) {
            c.beginPath();
            c.arc(128, 128, r, 0, TAU);
            c.stroke();
          }
          c.fillStyle = C.terracota;
          c.beginPath();
          c.arc(128, 128, 42, 0, TAU);
          c.fill();
          c.fillStyle = C.crema;
          c.fillRect(104, 100, 48, 9);
          c.beginPath();
          c.arc(128, 128, 6, 0, TAU);
          c.fill();
        }, { roughness: 0.4 }),
        mat(C.carbon, { roughness: 0.4 })
      ],
      [-0.07, 0.635, 0]
    );
    return [
      ...mesita(0.86, 0.52, 0.54, mat(C.madera)),
      ...filaDeLibros(0.5, 0.16, 0, 3).map((m) => {
        m.scale.y = 0.8;
        return m;
      }),
      caja(0.58, 0.09, 0.44, mat(C.maderaClara), [0, 0.57, 0]),
      cilindro(0.2, 0.2, 0.015, metal(C.dorado), [-0.07, 0.622, 0], undefined, 40),
      animada(disco, (m, t) => {
        m.rotation.y = -t * 1.6;
      }),
      cilindro(0.03, 0.03, 0.06, metal(C.dorado), [0.21, 0.64, -0.13], undefined, 16),
      tubo([[0.21, 0.665, -0.13], [0.2, 0.67, 0.02], [0.08, 0.655, 0.1]], 0.009, metal(C.dorado)),
      cilindro(0.02, 0.02, 0.02, mat(C.carbon), [0.22, 0.62, 0.14], undefined, 14)
    ];
  },

  'tele-retro': () => [
    ...mesita(0.9, 0.44, 0.5, mat(C.madera)),
    caja(0.74, 0.54, 0.42, brillante(C.terracotaClara), [0, 0.74, 0], undefined, 0.09),
    caja(0.7, 0.5, 0.03, mat(C.crema), [0, 0.74, 0.2], undefined, 0.014),
    caja(0.47, 0.4, 0.04, mat(C.carbon), [-0.08, 0.74, 0.21], undefined, 0.018),
    pieza(
      new THREE.PlaneGeometry(0.41, 0.34),
      matPintado('tele', 256, 212, (c, w, h) => {
        c.fillStyle = '#8fb9bd';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff3cf';
        c.beginPath();
        c.arc(186, 62, 24, 0, TAU);
        c.fill();
        c.fillStyle = '#6f9468';
        c.beginPath();
        c.ellipse(80, 230, 140, 90, 0, 0, TAU);
        c.fill();
        c.fillStyle = '#5a7d55';
        c.beginPath();
        c.ellipse(220, 235, 110, 74, 0, 0, TAU);
        c.fill();
        c.fillStyle = 'rgba(30,40,40,.10)';
        for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
      }, { emissive: '#ffffff', emissiveIntensity: 0.12, roughness: 0.3 }),
      [-0.08, 0.74, 0.233]
    ),
    ...[0.86, 0.74].map((y) => cilindro(0.035, 0.035, 0.03, metal(C.dorado), [0.25, y, 0.225], [Math.PI / 2, 0, 0], 20)),
    ...[0.62, 0.59, 0.56].map((y) => caja(0.1, 0.012, 0.012, mat(C.maderaOscura), [0.25, y, 0.217], undefined, 0.005)),
    ...[-1, 1].flatMap((s) => [
      tubo([[0, 1.0, 0], [s * 0.1, 1.17, 0], [s * 0.2, 1.34, 0]], 0.008, metal(C.dorado)),
      bola(0.018, metal(C.dorado), [s * 0.2, 1.34, 0], undefined, 10)
    ])
  ],

  'acuario-peces': () => {
    const cristal = mat('#a9dbe0', { transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false });
    const pez = (color, radio, y, ritmo, fase) => {
      const g = new THREE.Group();
      g.add(
        bola(0.045, mat(color), [0, 0, 0], [1.5, 0.95, 0.6], 14),
        pieza(new THREE.ConeGeometry(0.04, 0.06, 10).scale(1, 1, 0.35), mat(color), [-0.085, 0, 0], [0, 0, -Math.PI / 2]),
        ...[-1, 1].map((s) => bola(0.008, mat(C.carbon), [0.04, 0.012, s * 0.023], undefined, 8))
      );
      return animada(g, (m, t) => {
        const a = t * ritmo + fase;
        m.position.set(Math.cos(a) * radio, y + Math.sin(t * 1.3 + fase) * 0.02, Math.sin(a) * 0.09);
        m.rotation.y = Math.atan2(-Math.cos(a) * 0.09, -Math.sin(a) * radio) + (ritmo < 0 ? Math.PI : 0);
      });
    };
    const agua = pieza(new THREE.BoxGeometry(0.64, 0.4, 0.36), cristal, [0, 0.72, 0]);
    agua.renderOrder = 2;
    return [
      ...mesita(0.84, 0.48, 0.5),
      caja(0.7, 0.05, 0.42, mat(C.madera), [0, 0.5, 0]),
      caja(0.7, 0.045, 0.42, mat(C.madera), [0, 0.935, 0]),
      caja(0.62, 0.05, 0.34, mat('#ead3a4', { roughness: 1 }), [0, 0.55, 0]),
      ...[[-0.22, 0.05], [-0.17, -0.06], [0.23, -0.04]].map(([x, z], i) =>
        tubo([[x, 0.56, z], [x + 0.025, 0.66, z], [x - 0.02, 0.76, z], [x + 0.01, 0.84 - i * 0.03, z]], 0.012, mat(i % 2 ? C.hojaOscura : C.hoja))
      ),
      bola(0.06, mat('#a59c8d'), [0.1, 0.58, 0.05], [1.3, 0.8, 1], 12),
      pez('#ef8f45', 0.2, 0.75, 0.55, 0),
      pez(C.mostaza, 0.15, 0.67, -0.4, 2),
      agua
    ];
  },

  'baul-tesoros': () => {
    const tapa = (radio, largo, material, x = 0) =>
      pieza(new THREE.CylinderGeometry(radio, radio, largo, 28, 1, false, 0, Math.PI), material, [x, 0.4, 0], [0, 0, Math.PI / 2]);
    return [
      caja(0.95, 0.38, 0.56, mat(C.madera), [0, 0.21, 0]),
      tapa(0.28, 0.95, mat(C.maderaClara)),
      ...[-0.34, 0.34].flatMap((x) => [
        tapa(0.29, 0.08, metal(C.dorado), x),
        caja(0.08, 0.4, 0.585, metal(C.dorado), [x, 0.21, 0], undefined, 0.012)
      ]),
      caja(0.98, 0.04, 0.59, mat(C.maderaOscura), [0, 0.4, 0]),
      caja(0.13, 0.16, 0.05, metal(C.dorado), [0, 0.39, 0.29]),
      bola(0.02, mat(C.carbon), [0, 0.38, 0.32], undefined, 10)
    ];
  },

  'globo-terraqueo': () => {
    const eje = new THREE.Group();
    eje.position.set(0, 0.68, 0);
    eje.rotation.z = -0.4;
    const mundo = bola(
      0.26,
      matPintado('mundo', 512, 256, (c, w, h) => {
        c.fillStyle = '#86adb8';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#d8c08c';
        const tierra = (puntos) => {
          c.beginPath();
          puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
          c.lineJoin = 'round';
          c.lineWidth = 10;
          c.strokeStyle = '#d8c08c';
          c.stroke();
          c.fill();
        };
        tierra([[48, 52], [120, 40], [160, 62], [132, 92], [112, 104], [120, 118], [96, 106], [74, 80]]);
        tierra([[128, 128], [160, 140], [168, 158], [148, 190], [138, 214], [130, 180], [120, 150]]);
        tierra([[236, 100], [270, 92], [300, 112], [312, 130], [294, 160], [280, 190], [266, 180], [262, 146], [236, 130]]);
        tierra([[242, 74], [262, 52], [320, 40], [420, 44], [468, 62], [430, 86], [410, 112], [378, 104], [366, 126], [346, 106], [310, 94], [272, 80]]);
        tierra([[410, 162], [446, 156], [458, 178], [430, 190], [408, 180]]);
        c.fillStyle = '#f6ead3';
        c.fillRect(0, 238, w, 18);
        c.fillRect(0, 0, w, 14);
      }, { roughness: 0.6 }),
      [0, 0, 0],
      [1, 1, 1],
      36
    );
    eje.add(
      animada(mundo, (m, t) => {
        m.rotation.y = t * 0.18;
      }),
      cilindro(0.012, 0.012, 0.62, metal(C.dorado), [0, 0, 0], undefined, 10)
    );
    eje.userData.conservar = true;
    return [
      torno([[0, 0], [0.23, 0], [0.23, 0.03], [0.1, 0.07], [0.045, 0.14], [0.06, 0.22], [0.03, 0.34], [0, 0.34]], mat(C.madera)),
      pieza(new THREE.TorusGeometry(0.31, 0.015, 10, 40, Math.PI), metal(C.dorado), [0, 0.68, 0], [0, 0, -Math.PI / 2 - 0.4]),
      eje
    ];
  },

  // Piano de pared mirando hacia +z, con su banqueta delante
  'piano-pared': () => {
    const madera = mat(C.madera, { roughness: 0.5 });
    const oscura = mat(C.maderaOscura, { roughness: 0.5 });
    const TECLAS = 28;
    const paso = 1.26 / TECLAS;
    const xTecla = (i) => -0.63 + (i + 0.5) * paso;
    const blancas = Array.from({ length: TECLAS }, (_, i) =>
      caja(paso - 0.005, 0.03, 0.2, brillante(C.crema), [xTecla(i), 0.7, 0.05], undefined, 0.005)
    );
    // Las negras van en grupos de dos y de tres, como en un teclado de verdad
    const negras = Array.from({ length: TECLAS - 1 }, (_, i) => i)
      .filter((i) => ![2, 6].includes(i % 7))
      .map((i) => caja(paso * 0.55, 0.03, 0.12, brillante(C.carbon), [xTecla(i) + paso / 2, 0.727, 0.01], undefined, 0.005));
    const partitura = matPintado('partitura', 256, 168, (c, w, h) => {
      c.fillStyle = '#fffaf0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(74,50,35,.18)';
      c.fillRect(w / 2 - 1, 0, 2, h);
      c.fillStyle = '#4a3223';
      [0, 1].forEach((hoja) => {
        for (let grupo = 0; grupo < 3; grupo += 1) {
          const x = 14 + hoja * 128;
          const y = 22 + grupo * 46;
          for (let linea = 0; linea < 5; linea += 1) c.fillRect(x, y + linea * 6, 100, 1);
          for (let nota = 0; nota < 6; nota += 1) {
            const alto = ((nota * 5 + grupo * 3 + hoja * 2) % 5) * 5;
            c.beginPath();
            c.ellipse(x + 12 + nota * 16, y + 22 - alto, 4, 3, -0.3, 0, TAU);
            c.fill();
            c.fillRect(x + 15 + nota * 16, y + 6 - alto, 1.5, 16);
          }
        }
      });
    });
    return [
      // Mueble
      caja(1.44, 1.12, 0.3, madera, [0, 0.6, -0.32]),
      caja(1.54, 0.05, 0.38, oscura, [0, 1.18, -0.31], undefined, 0.02),
      caja(1.44, 0.08, 0.36, oscura, [0, 0.04, -0.31]),
      caja(1.2, 0.4, 0.02, oscura, [0, 0.36, -0.165], undefined, 0.01),
      caja(1.12, 0.32, 0.02, madera, [0, 0.36, -0.158], undefined, 0.01),
      // Teclado
      caja(1.44, 0.09, 0.4, madera, [0, 0.635, 0]),
      ...[-1, 1].map((l) => caja(0.09, 0.17, 0.4, madera, [l * 0.675, 0.71, 0], undefined, 0.035)),
      ...[-1, 1].map((l) => torno([[0, 0], [0.05, 0], [0.032, 0.08], [0.045, 0.3], [0.03, 0.46], [0.05, 0.6], [0, 0.6]], oscura, [l * 0.65, 0, 0.13], 18)),
      caja(1.26, 0.02, 0.02, tela(C.terracota), [0, 0.722, -0.06], undefined, 0.005),
      ...blancas,
      ...negras,
      // Atril y partitura
      caja(0.7, 0.03, 0.07, oscura, [0, 0.85, -0.14], undefined, 0.01),
      pieza(new THREE.PlaneGeometry(0.4, 0.26), partitura, [0, 0.995, -0.135], [-0.12, 0, 0]),
      // Pedales
      ...[-0.09, 0, 0.09].map((x) => caja(0.04, 0.018, 0.13, metal(C.dorado), [x, 0.07, -0.09], undefined, 0.008)),
      // Encima: metrónomo, planta y libros
      cilindro(0.025, 0.085, 0.2, mat(C.maderaClara), [0.52, 1.305, -0.31], [0, Math.PI / 4, 0], 4),
      caja(0.008, 0.14, 0.008, metal(C.dorado), [0.52, 1.31, -0.245], [0, 0, 0.25], 0.003),
      ...[[0.3, 0.045, C.salvia], [0.26, 0.04, C.terracota]].map(([ancho, alto, color], i) =>
        caja(ancho, alto, 0.2, tela(color), [-0.5, 1.23 + i * 0.044, -0.31], [0, i * 0.2, 0], 0.01)
      ),
      torno([[0, 0], [0.05, 0], [0.075, 0.07], [0.04, 0.13], [0.05, 0.16], [0, 0.16]], brillante(C.azul), [-0.18, 1.205, -0.31], 20),
      ...[[-0.07, 0.32, C.terracotaClara], [0, 0.38, C.mostaza], [0.07, 0.31, C.crema]].flatMap(([x, y, color]) => [
        tubo([[-0.18, 1.33, -0.31], [-0.18 + x * 0.5, 1.2 + y * 0.7, -0.31], [-0.18 + x, 1.2 + y, -0.31]], 0.006, mat(C.hojaOscura)),
        bola(0.04, tela(color), [-0.18 + x, 1.2 + y, -0.31], [1, 0.8, 1], 12)
      ]),
      // Banqueta
      cojin(0.62, 0.11, 0.32, C.terracota, [0, 0.45, 0.56]),
      caja(0.6, 0.06, 0.3, oscura, [0, 0.385, 0.56]),
      ...patas(0.5, 0.22, 0.37, oscura, 0.028).map((m) => {
        m.position.z += 0.56;
        return m;
      })
    ];
  },

  'guitarra-acustica': () => {
    const forma = new THREE.Shape();
    forma.moveTo(0, -0.27);
    forma.bezierCurveTo(0.36, -0.27, 0.34, 0.08, 0.17, 0.12);
    forma.bezierCurveTo(0.13, 0.15, 0.24, 0.24, 0.17, 0.35);
    forma.bezierCurveTo(0.11, 0.42, -0.11, 0.42, -0.17, 0.35);
    forma.bezierCurveTo(-0.24, 0.24, -0.13, 0.15, -0.17, 0.12);
    forma.bezierCurveTo(-0.34, 0.08, -0.36, -0.27, 0, -0.27);
    const cuerpo = (escala, fondo) =>
      new THREE.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 16 })
        .scale(escala, escala, 1)
        .translate(0, 0, -fondo / 2);
    const guitarra = new THREE.Group();
    guitarra.add(
      pieza(cuerpo(1, 0.09), mat(C.madera), [0, 0.33, 0]),
      pieza(cuerpo(0.93, 0.1), mat('#e2b57c', { roughness: 0.5 }), [0, 0.338, 0.005]),
      cilindro(0.075, 0.075, 0.01, mat(C.carbon), [0, 0.47, 0.068], [Math.PI / 2, 0, 0]),
      pieza(new THREE.RingGeometry(0.077, 0.095, 32), mat(C.terracota), [0, 0.47, 0.07]),
      caja(0.16, 0.025, 0.02, mat(C.maderaOscura), [0, 0.24, 0.072], undefined, 0.008),
      caja(0.062, 0.68, 0.035, mat(C.maderaOscura), [0, 0.97, 0.052], undefined, 0.012),
      ...Array.from({ length: 8 }, (_, i) => caja(0.062, 0.006, 0.006, metal(C.dorado), [0, 0.78 + i * 0.065, 0.071], undefined, 0.002)),
      caja(0.1, 0.17, 0.03, mat(C.madera), [0, 1.38, 0.04], undefined, 0.012),
      ...[-1, 1].flatMap((s) => [1.33, 1.38, 1.43].map((y) => bola(0.014, metal(C.dorado), [s * 0.062, y, 0.04], undefined, 8))),
      ...[-0.018, -0.006, 0.006, 0.018].map((x) => cilindro(0.0018, 0.0018, 1.08, mat(C.crema), [x, 0.79, 0.078], undefined, 4))
    );
    guitarra.rotation.x = -0.16;
    guitarra.position.set(0, 0.06, 0.05);
    return [
      guitarra,
      ...[-0.16, 0.16].map((x) => tubo([[x, 0, 0.2], [x, 0.09, 0.12], [x * 0.6, 0.3, -0.1], [0, 0.55, -0.16]], 0.014, mat(C.metal))),
      tubo([[0, 0.55, -0.16], [0, 0.25, -0.24], [0, 0, -0.32]], 0.014, mat(C.metal))
    ];
  },

  'peluche-companero': () => {
    const pelo = tela('#cf9d6c');
    const claro = tela('#f1dcbd');
    return [
      bola(0.23, pelo, [0, 0.24, 0], [1, 1.05, 0.9]),
      bola(0.16, claro, [0, 0.23, 0.095], [1, 1.1, 0.75]),
      bola(0.2, pelo, [0, 0.57, 0.02], [1.08, 0.96, 0.95]),
      bola(0.085, claro, [0, 0.53, 0.18], [1.15, 0.85, 0.8]),
      bola(0.026, mat(C.carbon, { roughness: 0.3 }), [0, 0.555, 0.245], [1.3, 0.9, 0.8], 12),
      ...[-1, 1].flatMap((s) => [
        bola(0.075, pelo, [s * 0.155, 0.72, 0], [1, 1, 0.6], 16),
        bola(0.045, claro, [s * 0.155, 0.72, 0.028], [1, 1, 0.6], 14),
        bola(0.02, mat(C.carbon, { roughness: 0.2 }), [s * 0.075, 0.605, 0.195], undefined, 12),
        cilindro(0.055, 0.07, 0.22, pelo, [s * 0.22, 0.31, 0.07], [-0.55, 0, s * 0.65], 14),
        bola(0.066, pelo, [s * 0.285, 0.23, 0.13], undefined, 14),
        bola(0.095, pelo, [s * 0.15, 0.08, 0.2], [0.95, 0.85, 1.35], 16),
        bola(0.055, claro, [s * 0.155, 0.085, 0.31], [1, 1, 0.4], 14)
      ]),
      aro(0.14, 0.028, tela(C.terracota), [0, 0.425, 0.02], [Math.PI / 2 + 0.12, 0, 0]),
      caja(0.07, 0.18, 0.025, tela(C.terracota), [0.08, 0.34, 0.2], [-0.1, 0, 0.16], 0.01)
    ];
  }
};

// Luz real que desprende cada objeto: altura, color, fuerza y alcance.
const LUCES = {
  'lampara-pie': [1.42, 0, '#ffc983', 6, 5],
  'lampara-mesa': [0.5, 0, '#ffc983', 3, 3.5],
  'mesita-noche': [0.8, 0, '#ffc983', 2.5, 3],
  'chimenea-lena': [0.4, 0.55, '#ff9a4a', 5, 4.5],
  'guirnalda-luces': [0, 0.3, '#ffcf8a', 2, 3]
};

// Une las piezas quietas que comparten material: de decenas de mallas quedan unas pocas.
function fusionar(grupo) {
  grupo.updateMatrixWorld(true);
  const porMaterial = new Map();
  const quietas = [];
  const recorrer = (objeto) => {
    if (objeto.userData.animar || objeto.userData.conservar) return;
    if (objeto.isMesh && !Array.isArray(objeto.material) && !objeto.material.transparent) {
      quietas.push(objeto);
      const geometria = (objeto.geometry.index ? objeto.geometry.toNonIndexed() : objeto.geometry.clone()).applyMatrix4(objeto.matrixWorld);
      if (!porMaterial.has(objeto.material)) porMaterial.set(objeto.material, []);
      porMaterial.get(objeto.material).push(geometria);
    }
    objeto.children.forEach(recorrer);
  };
  recorrer(grupo);
  quietas.forEach((malla) => {
    malla.geometry.dispose();
    malla.removeFromParent();
  });
  porMaterial.forEach((geometrias, material) => {
    grupo.add(new THREE.Mesh(mergeGeometries(geometrias), material));
    geometrias.forEach((g) => g.dispose());
  });
}

export function crearMueble3D(id, { conLuz = false } = {}) {
  const grupo = new THREE.Group();
  const piezas = MODELOS[id]?.() || [caja(0.6, 0.45, 0.4, mat(C.maderaClara), [0, 0.225, 0])];
  grupo.add(...piezas);
  fusionar(grupo);

  const animadas = [];
  grupo.traverse((o) => {
    if (o.userData.animar) animadas.push(o);
    if (o.isMesh) {
      const translucida = !Array.isArray(o.material) && o.material.transparent;
      o.castShadow = !translucida;
      o.receiveShadow = !translucida;
    }
  });
  grupo.userData.animar = animadas.length > 0 ? (t) => animadas.forEach((o) => o.userData.animar(o, t)) : null;
  grupo.userData.animar?.(0);

  if (conLuz && LUCES[id]) {
    const [y, z, color, fuerza, alcance] = LUCES[id];
    const punto = new THREE.PointLight(color, fuerza, alcance, 1.6);
    punto.position.set(0, y, z);
    grupo.add(punto);
    grupo.userData.luz = punto;
    grupo.userData.fuerzaLuz = fuerza;
  }
  return grupo;
}

export function liberarMueble3D(grupo) {
  // Los materiales son compartidos y se quedan para la próxima vez
  grupo.traverse((o) => o.geometry?.dispose());
}
