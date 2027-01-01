import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, cojin, cuadroColgado, enLados, luz, mat, matPintado, metal, mover, patas, pieza, tela,
  torno, tubo, veces, TAU
} from '../piezas3D';

const negro = () => mat('#3a3431', { roughness: 0.4 });
// El latón se ve apagado sin nada que reflejar: se hace más claro y menos metálico
const LATON = '#e6b450';
const laton = () => mat(LATON, { roughness: 0.3, metalness: 0.12 });
const campana = () => mat('#a87228', { side: THREE.DoubleSide });
const TUMBADO = [Math.PI / 2, 0, 0];
const LUCES_DE_BOTON = [C.terracota, C.mostaza, C.salvia, C.azul, C.crema];

// Tubo que se ensancha por el camino: `radios` son los grosores repartidos a lo largo
function conico(puntos, radios, material, pasos = 60) {
  const curva = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)));
  const geometria = new THREE.TubeGeometry(curva, pasos, 1, 18);
  const pos = geometria.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= pasos; i += 1) {
    const centro = curva.getPointAt(i / pasos);
    const sitio = (i / pasos) * (radios.length - 1);
    const n = Math.min(Math.floor(sitio), radios.length - 2);
    const radio = THREE.MathUtils.lerp(radios[n], radios[n + 1], sitio - n);
    for (let k = 0; k <= 18; k += 1) {
      const j = i * 19 + k;
      v.fromBufferAttribute(pos, j).sub(centro).multiplyScalar(radio).add(centro);
      pos.setXYZ(j, v.x, v.y, v.z);
    }
  }
  geometria.computeVertexNormals();
  return pieza(geometria, material);
}

// Silueta cerrada con volumen, a partir de media silueta que se refleja
function silueta(mitad, fondo, material, pos, rot, bisel = 0.01) {
  const borde = new THREE.CatmullRomCurve3(
    [...mitad, ...mitad.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector3(x, y, 0)),
    true
  ).getPoints(64);
  const geometria = new THREE.ExtrudeGeometry(new THREE.Shape(borde.map((p) => new THREE.Vector2(p.x, p.y))), {
    depth: fondo, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2
  }).translate(0, 0, -fondo / 2);
  return pieza(geometria, material, pos, rot);
}

const grupo = (piezas, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], escala = 1) => {
  const g = new THREE.Group();
  g.add(...piezas);
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);
  g.scale.setScalar(escala);
  return g;
};

const tripode = (alto, radio, material, x = 0, z = 0) => [
  cilindro(0.013, 0.013, alto - 0.08, material, [x, 0.08 + (alto - 0.08) / 2, z], undefined, 10),
  ...veces(3, (i) => {
    const a = (i / 3) * TAU + Math.PI / 6;
    return tubo([[x, 0.24, z], [x + Math.cos(a) * radio * 0.6, 0.12, z + Math.sin(a) * radio * 0.6], [x + Math.cos(a) * radio, 0.012, z + Math.sin(a) * radio]], 0.011, material);
  })
];

// Violín de frente, con el centro en medio de la caja. El violonchelo es el mismo más grande
const CINTURA = [[0, -0.2], [0.09, -0.19], [0.13, -0.12], [0.11, -0.055], [0.066, -0.035], [0.066, 0.025], [0.095, 0.055], [0.108, 0.11], [0.07, 0.165], [0, 0.175]];
const violin = (madera) => [
  silueta(CINTURA, 0.05, mat(madera, { roughness: 0.4 })),
  silueta(CINTURA.map(([x, y]) => [x * 0.9, y * 0.93]), 0.066, mat('#c98a4b', { roughness: 0.4 })),
  caja(0.03, 0.3, 0.02, negro(), [0, 0.19, 0.055], undefined, 0.008),
  caja(0.024, 0.2, 0.03, mat(madera, { roughness: 0.4 }), [0, 0.27, 0.035], undefined, 0.008),
  aro(0.018, 0.01, mat(madera, { roughness: 0.4 }), [0, 0.385, 0.035], [0, Math.PI / 2, 0]),
  caja(0.035, 0.1, 0.015, negro(), [0, -0.14, 0.055], undefined, 0.007),
  caja(0.05, 0.03, 0.008, mat(C.maderaClara), [0, -0.03, 0.06], undefined, 0.003),
  ...enLados((l) => [
    tubo([[l * 0.05, 0.02, 0.046], [l * 0.04, -0.01, 0.047], [l * 0.052, -0.04, 0.047], [l * 0.042, -0.07, 0.046]], 0.0035, negro()),
    ...[0.34, 0.365].map((y) => cilindro(0.006, 0.006, 0.05, negro(), [l * 0.025, y, 0.03], [0, 0, Math.PI / 2], 8))
  ]),
  ...[-0.009, -0.003, 0.003, 0.009].map((x) => cilindro(0.0012, 0.0012, 0.46, mat(C.blanco), [x, 0.12, 0.071], undefined, 4))
];

const tambor = (radio, alto, color, pos, rot) => {
  return grupo(
    [
      cilindro(radio, radio, alto, brillante(color), [0, 0, 0], undefined, 36),
      ...[1, -1].flatMap((l) => [
        aro(radio + 0.004, 0.012, acero(), [0, (l * alto) / 2, 0], TUMBADO),
        cilindro(radio - 0.006, radio - 0.006, 0.008, mat(C.blanco), [0, l * (alto / 2 + 0.002), 0], undefined, 36)
      ]),
      ...veces(8, (i) => caja(0.014, alto * 0.7, 0.014, acero(), [Math.cos((i / 8) * TAU) * (radio + 0.008), 0, Math.sin((i / 8) * TAU) * (radio + 0.008)], undefined, 0.005))
    ],
    pos,
    rot
  );
};
const plato = (radio, pos, rot) => torno([[0, 0.03], [radio * 0.18, 0.025], [radio * 0.25, 0.008], [radio, 0], [radio * 0.25, 0.002], [0, 0.02]], laton(), pos, 40).rotateX(rot?.[0] ?? 0).rotateZ(rot?.[2] ?? 0);

// Teclado de `octavas` octavas, apoyado en `y` y con las teclas hacia delante
const teclas = (octavas, ancho, y, z, fondo = 0.17) => {
  const blancas = octavas * 7;
  const paso = ancho / blancas;
  return [
    ...veces(blancas, (i) => caja(paso * 0.93, 0.02, fondo, mat(C.blanco, { roughness: 0.3 }), [-ancho / 2 + (i + 0.5) * paso, y, z], undefined, 0.004)),
    ...veces(blancas, (i) =>
      [0, 1, 3, 4, 5].includes(i % 7)
        ? caja(paso * 0.5, 0.02, fondo * 0.6, negro(), [-ancho / 2 + (i + 1) * paso, y + 0.014, z - fondo * 0.2], undefined, 0.004)
        : []
    )
  ];
};

// Una corchea o dos unidas, para cuadros y luces
const notaDoble = (c, x, y, t, color) => {
  c.fillStyle = color;
  [0, 1].forEach((i) => {
    c.beginPath();
    c.ellipse(x + i * t * 1.5, y, t * 0.52, t * 0.38, -0.35, 0, TAU);
    c.fill();
    c.fillRect(x + i * t * 1.5 + t * 0.36, y - t * 2.2, t * 0.14, t * 2.2);
  });
  c.fillRect(x + t * 0.36, y - t * 2.3, t * 1.64, t * 0.4);
};

const guitarraElectrica = (color) => [
  silueta(
    [[0, -0.2], [0.13, -0.19], [0.17, -0.08], [0.12, 0.02], [0.13, 0.1], [0.17, 0.2], [0.11, 0.2], [0.05, 0.11], [0, 0.1]],
    0.035, brillante(color), [0, 0, 0], undefined, 0.012
  ),
  silueta([[0, -0.14], [0.08, -0.12], [0.07, 0], [0.05, 0.07], [0, 0.08]], 0.004, mat(C.crema), [0, 0, 0.032], undefined, 0.002),
  caja(0.045, 0.62, 0.025, mat(C.maderaClara), [0, 0.36, 0.035], undefined, 0.008),
  ...veces(9, (i) => caja(0.045, 0.004, 0.004, acero(), [0, 0.18 + i * 0.05, 0.049], undefined, 0.001)),
  caja(0.075, 0.15, 0.022, mat(C.maderaClara), [0.01, 0.73, 0.03], [0, 0, -0.1], 0.012),
  ...veces(5, (i) => bola(0.01, acero(), [-0.04 + i * 0.002, 0.68 + i * 0.026, 0.035], undefined, 8)),
  ...[0.02, -0.05].map((y) => caja(0.07, 0.022, 0.012, negro(), [0, y, 0.04], undefined, 0.005)),
  caja(0.075, 0.03, 0.014, acero(), [0, -0.11, 0.04], undefined, 0.005),
  ...[-0.05, -0.09].map((y, i) => cilindro(0.012, 0.012, 0.014, laton(), [0.09 + i * 0.01, y, 0.04], TUMBADO, 14)),
  ...[-0.014, -0.005, 0.005, 0.014].map((x) => cilindro(0.001, 0.001, 0.78, mat(C.blanco), [x, 0.28, 0.054], undefined, 4))
];

const altavoz = (x, color = '#3a3431') => [
  caja(0.34, 0.86, 0.3, mat(color, { roughness: 0.6 }), [x, 0.47, 0], undefined, 0.02),
  caja(0.36, 0.04, 0.32, mat(C.maderaOscura), [x, 0.02, 0], undefined, 0.01),
  ...[[0.11, 0.3], [0.11, 0.56], [0.045, 0.78]].flatMap(([r, y]) => [
    aro(r, 0.012, acero(), [x, y, 0.15]),
    cilindro(r, r * 0.45, 0.02, mat('#57504b', { roughness: 0.9 }), [x, y, 0.147], TUMBADO, 28),
    bola(r * 0.34, mat('#2f2a27', { roughness: 0.5 }), [x, y, 0.15], [1, 1, 0.5], 16)
  ])
];

export default {
  saxofon: () => [
    grupo(
      [
        // Cuerpo, codo y campana
        conico(
          [[0, 1.12, 0], [0, 0.85, 0], [0, 0.55, 0], [0.01, 0.33, 0], [0.07, 0.19, 0.01], [0.17, 0.17, 0.02], [0.245, 0.27, 0.03], [0.275, 0.43, 0.045], [0.295, 0.56, 0.065]],
          [0.022, 0.027, 0.032, 0.038, 0.044, 0.05, 0.056, 0.064, 0.075], laton(), 80
        ),
        conico([[0.295, 0.56, 0.065], [0.31, 0.63, 0.083], [0.33, 0.69, 0.107], [0.338, 0.708, 0.116]], [0.075, 0.092, 0.135, 0.165], laton(), 20),
        conico([[0.338, 0.709, 0.1165], [0.329, 0.687, 0.106], [0.31, 0.63, 0.083], [0.296, 0.565, 0.066]], [0.162, 0.126, 0.075, 0.001], campana(), 20),
        // Tudel y boquilla
        conico([[0, 1.11, 0], [-0.005, 1.21, 0], [-0.06, 1.27, 0], [-0.16, 1.25, 0]], [0.021, 0.018, 0.016, 0.013], laton(), 30),
        conico([[-0.14, 1.257, 0], [-0.21, 1.225, 0], [-0.27, 1.19, 0]], [0.02, 0.022, 0.01], negro(), 14),
        ...[[1.11, 0.027], [0.36, 0.043]].map(([y, r]) => aro(r, 0.007, laton(), [0, y, 0], TUMBADO)),
        caja(0.25, 0.014, 0.014, laton(), [0.14, 0.5, 0.03], undefined, 0.005),
        // Llaves con su nácar y varillas
        ...[1.0, 0.93, 0.86, 0.76, 0.69, 0.62].flatMap((y) => [
          cilindro(0.026, 0.026, 0.012, laton(), [0, y, 0.037], TUMBADO, 20),
          cilindro(0.016, 0.016, 0.01, mat(C.blanco, { roughness: 0.25 }), [0, y, 0.044], TUMBADO, 18)
        ]),
        ...[[0.034, 0.52, 0.04], [0.038, 0.42, 0.044]].map(([r, y, z]) => cilindro(r, r, 0.014, laton(), [0, y, z], TUMBADO, 22)),
        ...[[0.25, 0.3, 0.095], [0.282, 0.43, 0.118]].map((pos) => cilindro(0.04, 0.04, 0.014, laton(), pos, [Math.PI / 2 - 0.1, 0, 0], 24)),
        ...[-0.032, 0.036].map((x) => cilindro(0.005, 0.005, 0.6, laton(), [x, 0.72, 0.024], undefined, 8)),
        ...[0.9, 0.82, 0.6].map((y) => tubo([[0.036, y, 0.024], [0.07, y + 0.01, 0.02], [0.085, y - 0.03, 0.02]], 0.007, laton()))
      ],
      [-0.12, 0.05, 0.02],
      [-0.1, 0.22, 0.06]
    ),
    // Soporte
    ...veces(3, (i) => {
      const a = (i / 3) * TAU + 0.5;
      return tubo([[0, 0.2, -0.06], [Math.cos(a) * 0.15, 0.11, -0.06 + Math.sin(a) * 0.15], [Math.cos(a) * 0.29, 0.014, -0.06 + Math.sin(a) * 0.29]], 0.013, negro());
    }),
    cilindro(0.014, 0.014, 0.72, negro(), [-0.07, 0.5, -0.1], [0, 0, 0.17], 12),
    tubo([[-0.22, 0.8, 0], [-0.2, 0.8, -0.06], [-0.13, 0.8, -0.12], [-0.08, 0.8, -0.08], [-0.07, 0.8, 0]], 0.012, negro()),
    tubo([[0.02, 0.17, 0.08], [0.02, 0.17, 0], [0, 0.2, -0.07]], 0.015, negro())
  ],

  trompeta: () => [
    cilindro(0.13, 0.15, 0.03, negro(), [0, 0.015, 0], undefined, 30),
    cilindro(0.014, 0.014, 0.72, negro(), [0, 0.38, 0], undefined, 12),
    bola(0.03, negro(), [0, 0.75, 0], undefined, 14),
    grupo(
      [
        conico([[-0.3, 0, 0], [0.1, 0, 0], [0.24, 0, 0], [0.33, 0, 0]], [0.012, 0.013, 0.022, 0.045], laton()),
        conico([[0.32, 0, 0], [0.36, 0, 0], [0.39, 0, 0]], [0.042, 0.068, 0.115], laton(), 14),
        conico([[0.386, 0, 0], [0.35, 0, 0], [0.31, 0, 0]], [0.1, 0.055, 0.001], campana(), 10),
        tubo([[-0.16, 0, 0], [0.2, -0.005, 0], [0.26, -0.06, 0], [0.2, -0.115, 0], [-0.1, -0.115, 0], [-0.17, -0.06, 0], [-0.1, -0.01, 0]], 0.0125, laton()),
        ...veces(3, (i) => [
          cilindro(0.024, 0.024, 0.17, laton(), [-0.02 + i * 0.055, -0.055, 0], undefined, 18),
          cilindro(0.006, 0.006, 0.05, acero(), [-0.02 + i * 0.055, 0.05, 0], undefined, 8),
          cilindro(0.015, 0.015, 0.01, mat(C.blanco), [-0.02 + i * 0.055, 0.078, 0], undefined, 16)
        ]),
        conico([[-0.29, 0, 0], [-0.34, 0, 0], [-0.37, 0, 0]], [0.011, 0.013, 0.026], acero(), 10)
      ],
      [0, 0.9, 0],
      [0, -0.35, 0.22]
    )
  ],

  bateria: () => [
    cilindro(0.95, 0.95, 0.012, tela(C.lino), [0, 0.006, 0.02], undefined, 48),
    tambor(0.3, 0.34, C.terracota, [0, 0.33, 0.14], TUMBADO),
    aro(0.3, 0.02, mat(C.maderaClara), [0, 0.33, 0.325]),
    ...enLados((l) => tubo([[l * 0.26, 0.24, 0.2], [l * 0.33, 0.1, 0.25], [l * 0.36, 0.02, 0.28]], 0.012, acero())),
    ...enLados((l) => [
      tambor(0.16, 0.18, C.terracota, [l * 0.18, 0.8, 0.02], [-0.32, 0, l * 0.14]),
      cilindro(0.012, 0.012, 0.22, acero(), [l * 0.1, 0.66, 0.06], [0, 0, l * 0.5], 10)
    ]),
    tambor(0.2, 0.3, C.terracota, [0.52, 0.42, -0.26]),
    ...veces(3, (i) => cilindro(0.01, 0.01, 0.44, acero(), [0.52 + Math.cos((i / 3) * TAU) * 0.22, 0.23, -0.26 + Math.sin((i / 3) * TAU) * 0.22], undefined, 8)),
    tambor(0.18, 0.12, C.terracota, [-0.46, 0.58, -0.2]),
    ...tripode(0.52, 0.2, acero(), -0.46, -0.2),
    ...tripode(0.84, 0.24, acero(), -0.74, 0.02),
    plato(0.19, [-0.74, 0.83, 0.02]),
    plato(0.19, [-0.74, 0.86, 0.02]),
    ...tripode(1.18, 0.26, acero(), -0.5, 0.42),
    animada(plato(0.25, [-0.5, 1.18, 0.42]), (m, t) => {
      m.rotation.x = -0.14 + Math.sin(t * 1.4) * 0.025;
    }),
    ...tripode(1.1, 0.26, acero(), 0.62, 0.3),
    plato(0.28, [0.62, 1.1, 0.3], [-0.14, 0, 0.1]),
    // Banqueta y baquetas
    cojin(0.36, 0.09, 0.36, C.carbon, [0, 0.47, -0.62]),
    ...tripode(0.44, 0.2, acero(), 0, -0.62),
    ...enLados((l) => cilindro(0.008, 0.005, 0.34, mat(C.maderaClara), [-0.46 + l * 0.03, 0.655, -0.2], [Math.PI / 2, 0, 0.4 + l * 0.25], 8))
  ],

  'piano-cola': () => {
    const laca = brillante(C.carbon);
    const contorno = new THREE.Shape();
    contorno.moveTo(-0.72, 0.38);
    contorno.lineTo(-0.72, -1.02);
    contorno.bezierCurveTo(-0.72, -1.3, -0.24, -1.3, -0.14, -1.0);
    contorno.bezierCurveTo(0, -0.55, 0.72, -0.72, 0.72, -0.2);
    contorno.lineTo(0.72, 0.38);
    contorno.closePath();
    const plancha = (alto, material, pos, rot) => {
      const g = new THREE.ExtrudeGeometry(contorno, { depth: alto, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 24 });
      g.rotateX(Math.PI / 2);
      return pieza(g, material, pos, rot);
    };
    const tapa = plancha(0.02, laca, [0.72, 0, 0]);
    return [
      plancha(0.24, laca, [0, 0.86, 0]),
      (() => {
        const dentro = plancha(0.01, mat('#c99a4e', { roughness: 0.45 }), [0, 0.882, -0.07]);
        dentro.scale.set(0.93, 1, 0.86);
        return dentro;
      })(),
      ...veces(13, (i) => cilindro(0.002, 0.002, 1.05 - i * 0.055, metal('#e7d3a0'), [-0.58 + i * 0.09, 0.894, -0.46 + i * 0.022], [Math.PI / 2, 0, -0.1], 4)),
      // Tapa abierta con su varilla
      grupo([tapa], [-0.72, 0.9, 0], [0, 0, 0.62]),
      cilindro(0.01, 0.01, 0.78, laca, [0.45, 1.24, -0.2], [0, 0, 0.385], 10),
      // Teclado
      caja(1.44, 0.07, 0.24, laca, [0, 0.66, 0.5], undefined, 0.02),
      ...enLados((l) => caja(0.08, 0.14, 0.26, laca, [l * 0.68, 0.74, 0.49], undefined, 0.03)),
      ...teclas(5, 1.26, 0.71, 0.5, 0.2),
      caja(1.28, 0.02, 0.02, tela(C.terracota), [0, 0.725, 0.39], undefined, 0.005),
      caja(0.62, 0.2, 0.02, laca, [-0.02, 1.0, 0.26], [-0.25, 0, 0], 0.012),
      caja(0.4, 0.24, 0.008, mat(C.blanco), [-0.02, 1.03, 0.277], [-0.25, 0, 0], 0.003),
      // Patas y pedales
      ...[[-0.6, 0.3], [0.6, 0.3], [-0.42, -0.95]].flatMap(([x, z]) => [
        torno([[0, 0], [0.035, 0], [0.03, 0.08], [0.045, 0.3], [0.065, 0.56], [0.075, 0.62], [0, 0.62]], laca, [x, 0.03, z], 20),
        bola(0.03, laton(), [x, 0.03, z], undefined, 12)
      ]),
      ...enLados((l) => cilindro(0.01, 0.01, 0.5, laca, [l * 0.06, 0.36, 0.22], undefined, 10)),
      caja(0.24, 0.05, 0.08, laca, [0, 0.11, 0.22], undefined, 0.02),
      ...[-0.07, 0, 0.07].map((x) => caja(0.035, 0.014, 0.1, laton(), [x, 0.08, 0.29], undefined, 0.006)),
      // Banqueta
      cojin(0.62, 0.1, 0.32, C.terracota, [0, 0.46, 0.98]),
      caja(0.6, 0.05, 0.3, laca, [0, 0.395, 0.98], undefined, 0.02),
      ...mover(patas(0.5, 0.22, 0.38, laca, 0.026), 0, 0, 0.98)
    ];
  },

  teclado: () => [
    ...enLados((l) => [
      caja(0.04, 0.9, 0.04, negro(), [l * 0.28, 0.36, 0], [0, 0, l * 0.72], 0.012),
      caja(0.05, 0.04, 0.42, negro(), [l * 0.56, 0.03, 0], undefined, 0.015),
      caja(0.05, 0.03, 0.34, negro(), [l * 0.5, 0.7, 0], undefined, 0.012)
    ]),
    caja(1.24, 0.08, 0.36, brillante(C.ciruela), [0, 0.755, 0], undefined, 0.03),
    ...teclas(5, 1.14, 0.8, 0.07, 0.18),
    caja(0.24, 0.006, 0.08, luz('#a9d6c6', 0.35), [0, 0.797, -0.1], undefined, 0.003),
    ...enLados((l) => veces(4, (i) => cilindro(0.013, 0.013, 0.018, mat(i % 2 ? C.mostaza : C.crema), [l * (0.2 + i * 0.07), 0.8, -0.1], undefined, 14))),
    ...veces(5, (i) => caja(0.03, 0.012, 0.022, mat(LUCES_DE_BOTON[i]), [-0.1 + i * 0.05, 0.799, -0.152], undefined, 0.004))
  ],

  violin: () => [
    ...tripode(0.5, 0.2, negro()),
    tubo([[-0.07, 0.56, 0.07], [-0.05, 0.5, 0.02], [0, 0.48, -0.01], [0.05, 0.5, 0.02], [0.07, 0.56, 0.07]], 0.011, negro()),
    cilindro(0.01, 0.01, 0.4, negro(), [0, 0.68, -0.05], undefined, 10),
    grupo(violin('#a4562c'), [0, 0.77, 0.02], [-0.14, 0, 0], 1.25),
    cilindro(0.006, 0.006, 0.84, mat(C.maderaOscura), [0.2, 0.62, 0.05], [0, 0, 0.1], 8),
    cilindro(0.004, 0.004, 0.76, mat(C.blanco), [0.188, 0.62, 0.05], [0, 0, 0.1], 6),
    caja(0.02, 0.05, 0.02, negro(), [0.235, 0.22, 0.05], [0, 0, 0.1], 0.006)
  ],

  violonchelo: () => [
    grupo(violin('#8f4a26'), [0, 0.72, 0], [-0.16, 0, 0], 2.35),
    cilindro(0.008, 0.008, 0.26, acero(), [0, 0.13, 0.09], [-0.16, 0, 0], 8),
    ...veces(3, (i) => {
      const a = (i / 3) * TAU + Math.PI / 6;
      return tubo([[0, 0.3, -0.12], [Math.cos(a) * 0.2, 0.12, -0.08 + Math.sin(a) * 0.2], [Math.cos(a) * 0.3, 0.014, -0.06 + Math.sin(a) * 0.3]], 0.014, negro());
    }),
    cilindro(0.014, 0.014, 0.8, negro(), [0, 0.68, -0.14], [-0.05, 0, 0], 10),
    cilindro(0.009, 0.009, 1.1, mat(C.maderaOscura), [0.34, 0.6, 0.02], [-0.1, 0, 0.14], 8),
    cilindro(0.006, 0.006, 1, mat(C.blanco), [0.325, 0.6, 0.022], [-0.1, 0, 0.14], 6)
  ],

  arpa: () => [
    caja(0.5, 0.07, 0.34, mat(C.madera), [-0.16, 0.035, 0], undefined, 0.025),
    conico([[-0.17, 0.06, 0], [0.07, 0.72, 0], [0.28, 1.42, 0]], [0.12, 0.085, 0.05], mat(C.maderaClara)),
    bola(0.056, laton(), [0.28, 1.42, 0], undefined, 16),
    cilindro(0.032, 0.04, 1.54, laton(), [-0.34, 0.83, 0], undefined, 20),
    bola(0.06, laton(), [-0.34, 1.63, 0], undefined, 16),
    conico([[-0.34, 1.6, 0], [-0.2, 1.66, 0], [-0.04, 1.54, 0], [0.12, 1.44, 0], [0.28, 1.42, 0]], [0.05, 0.045, 0.04, 0.045, 0.055], laton()),
    torno([[0, 0], [0.07, 0], [0.05, 0.05], [0.06, 0.1], [0, 0.1]], laton(), [-0.34, 0.06, 0], 20),
    ...veces(15, (i) => {
      const x = -0.27 + i * 0.033;
      const arriba = 1.62 - Math.max(0, x + 0.2) * 0.45;
      const abajo = Math.max(0.1, 0.06 + (x + 0.17) * 3);
      return cilindro(0.0028, 0.0028, arriba - abajo, mat(i % 7 === 0 ? C.terracota : C.blanco), [x, (arriba + abajo) / 2, 0], undefined, 5);
    })
  ],

  'guitarra-electrica': () => [
    caja(0.56, 0.48, 0.28, mat('#4a4340', { roughness: 0.9 }), [0.2, 0.26, -0.1], undefined, 0.03),
    caja(0.48, 0.28, 0.01, tela('#b9a88c'), [0.2, 0.2, 0.042], undefined, 0.01),
    caja(0.48, 0.07, 0.01, laton(), [0.2, 0.41, 0.042], undefined, 0.005),
    ...veces(5, (i) => cilindro(0.016, 0.016, 0.02, mat(C.crema), [0.04 + i * 0.08, 0.41, 0.055], TUMBADO, 14)),
    tubo([[0.06, 0.51, -0.1], [0.12, 0.55, -0.1], [0.28, 0.55, -0.1], [0.34, 0.51, -0.1]], 0.014, negro()),
    grupo(guitarraElectrica(C.terracota), [-0.3, 0.3, 0.1], [-0.16, 0.2, 0], 1.28),
    ...enLados((l) => tubo([[-0.3 + l * 0.14, 0.012, 0.2], [-0.3 + l * 0.1, 0.07, 0.15], [-0.3 + l * 0.05, 0.3, -0.02]], 0.012, negro())),
    tubo([[-0.3, 0.44, -0.02], [-0.3, 0.2, -0.12], [-0.3, 0.012, -0.18]], 0.012, negro()),
    tubo([[-0.16, 0.22, 0.14], [-0.08, 0.05, 0.26], [0.06, 0.015, 0.3], [0.22, 0.02, 0.24], [0.16, 0.2, 0.1], [0.12, 0.4, 0.06]], 0.008, negro())
  ],

  microfono: () => [
    cilindro(0.17, 0.18, 0.03, negro(), [0, 0.015, 0], undefined, 32),
    cilindro(0.013, 0.015, 1.3, acero(), [0, 0.68, 0], undefined, 12),
    grupo(
      [
        caja(0.11, 0.17, 0.09, mat('#d9dad6', { roughness: 0.25 }), [0, 0.03, 0], undefined, 0.045),
        ...veces(5, (i) => caja(0.008, 0.13, 0.096, negro(), [-0.036 + i * 0.018, 0.035, 0.002], undefined, 0.006)),
        caja(0.118, 0.018, 0.102, mat('#d9dad6', { roughness: 0.25 }), [0, 0.04, 0], undefined, 0.008),
        cilindro(0.022, 0.018, 0.06, acero(), [0, -0.08, 0], undefined, 14)
      ],
      [0, 1.43, 0.02],
      [-0.2, 0, 0],
      1.25
    ),
    tubo([[0.01, 1.3, -0.01], [0.05, 0.9, -0.03], [0.02, 0.4, -0.03], [0.14, 0.03, 0.05], [0.28, 0.012, 0.12]], 0.007, mat(C.terracota))
  ],

  'atril-partituras': () => [
    ...tripode(0.98, 0.28, negro()),
    caja(0.56, 0.38, 0.015, mat(C.madera), [0, 1.13, 0], [-0.3, 0, 0], 0.01),
    caja(0.56, 0.025, 0.06, mat(C.madera), [0, 0.95, 0.08], [-0.3, 0, 0], 0.008),
    ...enLados((l) =>
      pieza(
        new THREE.PlaneGeometry(0.23, 0.31),
        matPintado('partitura-atril', 184, 248, (c, w, h) => {
          c.fillStyle = '#fdf6e6';
          c.fillRect(0, 0, w, h);
          for (let p = 0; p < 5; p += 1) {
            const y = 30 + p * 42;
            c.fillStyle = '#b39f84';
            for (let i = 0; i < 5; i += 1) c.fillRect(14, y + i * 5, w - 28, 1);
            for (let n = 0; n < 7; n += 1) {
              const ny = y + 18 - ((n * 7 + p * 5) % 5) * 4;
              c.fillStyle = '#4a382b';
              c.beginPath();
              c.ellipse(28 + n * 20, ny, 4, 3, -0.3, 0, TAU);
              c.fill();
              c.fillRect(31 + n * 20, ny - 15, 1.5, 15);
            }
          }
        }),
        [l * 0.118, 1.135, 0.016],
        [-0.3, 0, 0]
      )
    )
  ],

  bongos: () => [
    ...tripode(0.62, 0.28, negro()),
    ...[[-0.14, 0.13], [0.15, 0.155]].flatMap(([x, r]) => [
      torno([[0, 0], [r * 0.78, 0], [r, 0.2], [r * 0.99, 0.24], [0, 0.24]], mat(C.madera, { roughness: 0.45 }), [x, 0.64, 0], 32),
      cilindro(r * 0.97, r * 0.97, 0.012, mat('#ead9b8'), [x, 0.884, 0], undefined, 32),
      aro(r + 0.004, 0.011, acero(), [x, 0.865, 0], TUMBADO),
      aro(r * 0.84, 0.008, acero(), [x, 0.68, 0], TUMBADO),
      ...veces(5, (i) => cilindro(0.006, 0.006, 0.19, acero(), [x + Math.cos((i / 5) * TAU) * r * 0.97, 0.77, Math.sin((i / 5) * TAU) * r * 0.97], undefined, 6))
    ]),
    caja(0.1, 0.07, 0.07, mat(C.maderaOscura), [0, 0.76, 0], undefined, 0.015)
  ],

  xilofono: () => [
    ...enLados((l) => caja(0.98, 0.05, 0.04, mat(C.madera), [0, 0.68, l * 0.12], [0, l * 0.09, 0], 0.014)),
    ...enLados((l) => [
      ...enLados((k) => cilindro(0.02, 0.016, 0.7, mat(C.madera), [l * 0.44, 0.34, k * (l < 0 ? 0.2 : 0.13)], [k * 0.07, 0, 0], 12)),
      caja(0.03, 0.03, l < 0 ? 0.36 : 0.24, mat(C.madera), [l * 0.44, 0.22, 0], undefined, 0.01)
    ]),
    ...[C.terracota, '#e08a4a', C.mostaza, '#b9c46a', C.salvia, C.azul, '#7e8fc0', C.ciruela].flatMap((color, i) => {
      const fondo = 0.5 - i * 0.03;
      const x = -0.4 + i * 0.114;
      return [
        caja(0.095, 0.03, fondo, mat(color, { roughness: 0.4 }), [x, 0.725, 0], undefined, 0.012),
        ...enLados((l) => bola(0.01, acero(), [x, 0.742, l * (fondo / 2 - 0.06)], undefined, 8)),
        cilindro(0.032, 0.032, 0.34 - i * 0.028, laton(), [x, 0.5 + i * 0.014, 0], undefined, 16)
      ];
    }),
    ...enLados((l) => [
      cilindro(0.006, 0.006, 0.36, mat(C.maderaClara), [l * 0.12, 0.76, 0.1], [Math.PI / 2, 0, l * 0.5], 8),
      bola(0.024, mat(l < 0 ? C.terracota : C.azul), [l * 0.12 - l * -0.086, 0.765, -0.055], undefined, 12)
    ])
  ],

  acordeon: () => [
    ...patas(0.5, 0.26, 0.42, mat(C.maderaOscura), 0.026),
    caja(0.62, 0.05, 0.36, mat(C.maderaClara), [0, 0.43, 0], undefined, 0.02),
    ...enLados((l) => caja(0.12, 0.4, 0.22, brillante(C.terracota), [l * 0.23, 0.66, 0], [0, 0, -l * 0.07], 0.025)),
    ...veces(9, (i) => caja(0.03, 0.36 - Math.abs(i - 4) * 0.003, 0.2, tela(i % 2 ? C.crema : '#8d3f2c'), [-0.144 + i * 0.036, 0.645 + Math.abs(i - 4) * 0.004, 0], [0, 0, (4 - i) * 0.014], 0.008)),
    ...veces(11, (i) => caja(0.05, 0.026, 0.02, mat(C.blanco, { roughness: 0.3 }), [0.24 + (i - 5) * 0.002, 0.5 + i * 0.03, 0.117], undefined, 0.004)),
    ...veces(7, (i) => caja(0.026, 0.014, 0.014, negro(), [0.225, 0.53 + i * 0.045, 0.126], undefined, 0.003)),
    ...veces(5, (f) => veces(3, (k) => bola(0.01, mat(C.crema), [-0.26 + k * 0.026, 0.54 + f * 0.05, 0.113], undefined, 8))),
    ...enLados((l) => caja(0.1, 0.02, 0.006, laton(), [l * 0.23, 0.83, 0.112], [0, 0, -l * 0.07], 0.002))
  ],

  ukelele: () => [
    grupo(
      [
        silueta([[0, -0.16], [0.09, -0.15], [0.115, -0.07], [0.075, 0], [0.085, 0.07], [0.06, 0.12], [0, 0.13]], 0.05, mat(C.mostaza, { roughness: 0.4 })),
        cilindro(0.034, 0.034, 0.01, mat(C.carbon), [0, 0.02, 0.034], TUMBADO, 24),
        caja(0.07, 0.014, 0.014, mat(C.maderaOscura), [0, -0.08, 0.04], undefined, 0.005),
        caja(0.036, 0.3, 0.02, mat(C.maderaOscura), [0, 0.2, 0.035], undefined, 0.006),
        caja(0.06, 0.09, 0.02, mat(C.madera), [0, 0.39, 0.03], undefined, 0.01),
        ...enLados((l) => [0.37, 0.41].map((y) => bola(0.009, mat(C.crema), [l * 0.036, y, 0.03], undefined, 8))),
        ...[-0.01, -0.0035, 0.0035, 0.01].map((x) => cilindro(0.001, 0.001, 0.44, mat(C.blanco), [x, 0.14, 0.047], undefined, 4))
      ],
      [0, -0.06, 0.06],
      [0, 0, 0.12],
      1.3
    ),
    caja(0.12, 0.05, 0.05, mat(C.maderaOscura), [-0.05, 0.37, 0.025], undefined, 0.015)
  ],

  'equipo-musica': () => [
    ...enLados((l) => altavoz(l * 0.62)),
    caja(0.72, 0.42, 0.38, mat(C.madera), [0, 0.25, 0], undefined, 0.02),
    ...enLados((l) => caja(0.3, 0.3, 0.015, mat(C.maderaClara), [l * 0.165, 0.25, 0.19], undefined, 0.008)),
    caja(0.6, 0.13, 0.32, acero(), [0, 0.525, 0], undefined, 0.016),
    caja(0.2, 0.05, 0.008, luz('#a9d6c6', 0.35), [-0.12, 0.535, 0.161], undefined, 0.003),
    ...[[0.12, 0.028], [0.21, 0.02]].map(([x, r]) => cilindro(r, r, 0.03, negro(), [x, 0.525, 0.17], TUMBADO, 20)),
    caja(0.6, 0.1, 0.32, mat(C.carbon, { roughness: 0.4 }), [0, 0.64, 0], undefined, 0.014),
    cilindro(0.13, 0.13, 0.014, negro(), [-0.08, 0.7, 0], undefined, 36),
    cilindro(0.045, 0.045, 0.016, mat(C.terracota), [-0.08, 0.701, 0], undefined, 20),
    tubo([[0.2, 0.71, -0.1], [0.19, 0.74, 0], [0.08, 0.72, 0.06]], 0.008, laton()),
    ...veces(6, (i) => caja(0.02, 0.07 + ((i * 5) % 4) * 0.012, 0.004, luz(i % 2 ? '#f0c27a' : '#a9d6c6', 0.5), [-0.2 + i * 0.03, 0.64, 0.161], undefined, 0.001))
  ],

  'estante-vinilos': () => [
    ...[0.03, 0.42, 0.81].map((y) => caja(0.94, 0.035, 0.38, mat(C.maderaClara), [0, y, 0], undefined, 0.01)),
    ...[-0.455, 0, 0.455].map((x) => caja(0.035, 0.8, 0.38, mat(C.maderaClara), [x, 0.42, 0], undefined, 0.01)),
    caja(0.92, 0.78, 0.02, mat(C.madera), [0, 0.42, -0.18], undefined, 0.006),
    ...veces(4, (h) =>
      veces(13, (i) => {
        const x = (h % 2 ? 0.03 : -0.43) + i * 0.031;
        return caja(0.022, 0.3, 0.3, mat([C.terracota, C.crema, C.azul, C.mostaza, C.ciruela, C.salvia, C.carbon][(i * 3 + h * 2) % 7]), [x, h < 2 ? 0.2 : 0.59, 0.01 + ((i * 7) % 3) * 0.008], undefined, 0.003);
      })
    ),
    grupo([caja(0.3, 0.3, 0.012, mat(C.terracotaClara), [0, 0.15, 0], undefined, 0.004), cilindro(0.08, 0.08, 0.006, mat(C.crema), [0, 0.16, 0.008], TUMBADO, 24)], [-0.22, 0.83, 0.02], [-0.2, 0, 0]),
    cilindro(0.06, 0.05, 0.1, brillante(C.salviaOscura), [0.28, 0.88, 0], undefined, 20),
    ...veces(6, (i) => bola(0.045, mat(C.hoja, { roughness: 1 }), [0.28 + Math.cos(i * 1.05) * 0.045, 0.97 + (i % 2) * 0.035, Math.sin(i * 1.05) * 0.045], undefined, 9))
  ],

  'taburete-piano': () => [
    cilindro(0.2, 0.2, 0.05, mat(C.madera), [0, 0.45, 0], undefined, 32),
    cilindro(0.19, 0.2, 0.07, tela(C.terracota), [0, 0.505, 0], undefined, 32),
    bola(0.02, laton(), [0, 0.545, 0], [1, 0.4, 1], 12),
    cilindro(0.03, 0.03, 0.2, acero(), [0, 0.34, 0], undefined, 16),
    torno([[0, 0], [0.05, 0], [0.06, 0.05], [0.045, 0.12], [0, 0.12]], mat(C.madera), [0, 0.17, 0], 20),
    ...veces(4, (i) => {
      const a = (i / 4) * TAU + Math.PI / 4;
      return tubo([[0, 0.23, 0], [Math.cos(a) * 0.12, 0.15, Math.sin(a) * 0.12], [Math.cos(a) * 0.22, 0.02, Math.sin(a) * 0.22]], 0.02, mat(C.madera));
    })
  ],

  'alfombra-piano': () => [
    caja(2.2, 0.025, 0.9, tela(C.carbon), [0, 0.0125, 0], undefined, 0.01),
    ...veces(8, (i) => caja(0.255, 0.006, 0.82, tela(C.blanco), [-0.931 + i * 0.266, 0.027, 0], undefined, 0.002)),
    ...veces(7, (i) => ([0, 1, 3, 4, 5].includes(i) ? caja(0.15, 0.006, 0.48, tela(C.carbon), [-0.798 + i * 0.266, 0.032, -0.17], undefined, 0.002) : []))
  ],

  'discos-oro': () =>
    [[-0.44, 0, C.dorado], [0, 0.05, C.acero], [0.44, 0, C.dorado]].flatMap(([x, y, color]) => [
      caja(0.38, 0.46, 0.03, mat(C.maderaOscura), [x, y, 0.015], undefined, 0.01),
      caja(0.33, 0.41, 0.01, mat(C.crema), [x, y, 0.029], undefined, 0.004),
      cilindro(0.135, 0.135, 0.01, metal(color), [x, y + 0.04, 0.036], TUMBADO, 36),
      ...[0.115, 0.09, 0.065].map((r) => aro(r, 0.0018, metal('#a8843c'), [x, y + 0.04, 0.0415])),
      cilindro(0.04, 0.04, 0.012, mat(C.terracota), [x, y + 0.04, 0.037], TUMBADO, 20),
      caja(0.16, 0.03, 0.006, metal(color), [x, y - 0.15, 0.035], undefined, 0.002)
    ]),

  'cuadro-notas': () =>
    cuadroColgado(0.96, 0.6, 'cuadro-notas', (c, w, h) => {
      c.fillStyle = '#f4e8d0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#c9b594';
      for (let i = 0; i < 5; i += 1) c.fillRect(14, h * 0.3 + i * 15, w - 28, 1.6);
      notaDoble(c, 44, h * 0.3 + 52, 15, '#c4694a');
      notaDoble(c, 112, h * 0.3 + 30, 15, '#7a906c');
      notaDoble(c, 184, h * 0.3 + 46, 15, '#5f8795');
    }),

  'neon-nota': () => {
    const neon = mat('#ffd9a0', { emissive: '#ffb347', emissiveIntensity: 1 });
    return [
      caja(0.56, 0.62, 0.02, mat('#4a4340', { roughness: 0.6 }), [0, 0, 0.012], undefined, 0.02),
      ...enLados((l) => [
        cilindro(0.014, 0.014, 0.34, neon, [l * 0.12 + 0.045, 0.04 + l * 0.02, 0.05], undefined, 10),
        pieza(new THREE.TorusGeometry(0.05, 0.014, 10, 26).scale(1.15, 0.85, 1), neon, [l * 0.12 - 0.005, -0.14 + l * 0.02, 0.05], [0, 0, 0.35])
      ]),
      ...[0, 0.055].map((y) => cilindro(0.014, 0.014, 0.245, neon, [0.045, 0.21 - y, 0.05], [0, 0, Math.PI / 2 + 0.165], 10))
    ];
  }
};
