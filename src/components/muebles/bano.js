import * as THREE from 'three';
import {
  C, acero, agua, animada, aro, bola, brillante, caja, cilindro, cojin, cristal, enLados, mat, metal, muebleBajo, patas, pieza, tela,
  torno, tubo, vapor, veces, TAU
} from '../piezas3D';

const loza = () => brillante(C.blanco);
export const espejo = () => mat('#cfe0e2', { roughness: 0.12, metalness: 0.35 });
const toalla = (color, pos, w = 0.3, h = 0.36) => [
  caja(w, h, 0.05, tela(color), pos, undefined, 0.022),
  caja(w + 0.004, 0.03, 0.054, tela(C.crema), [pos[0], pos[1] - h / 2 + 0.07, pos[2]], undefined, 0.01)
];
const toallasDobladas = (x, y, z, colores) =>
  colores.map((color, i) => caja(0.3, 0.075, 0.22, tela(color), [x, y + 0.04 + i * 0.077, z], undefined, 0.035));

const pila = (x, y, z) => [
  torno([[0, 0], [0.12, 0], [0.21, 0.1], [0.22, 0.13], [0.2, 0.13], [0.12, 0.03], [0, 0.02]], loza(), [x, y, z], 32),
  cilindro(0.012, 0.014, 0.16, acero(), [x, y + 0.13, z - 0.19], undefined, 12),
  cilindro(0.011, 0.011, 0.12, acero(), [x, y + 0.2, z - 0.14], [Math.PI / 2, 0, 0], 12)
];

export default {
  'armario-bano': () => [
    ...patas(0.38, 0.24, 0.14, mat(C.madera), 0.022),
    caja(0.5, 1.5, 0.34, mat(C.azul), [0, 0.88, 0], undefined, 0.016),
    caja(0.54, 0.04, 0.38, mat(C.maderaClara), [0, 1.65, 0], undefined, 0.012),
    ...[[0.45, 0.58], [1.33, 0.52]].map(([y, h]) => caja(0.44, h, 0.02, mat(C.azul, { roughness: 0.6 }), [0, y, 0.172], undefined, 0.01)),
    caja(0.44, 0.24, 0.02, mat('#5b7884'), [0, 0.9, 0.165], undefined, 0.006),
    ...[[-0.11, C.crema], [0.11, C.rosa]].flatMap(([x, color]) => veces(2, (i) => cilindro(0.05, 0.05, 0.16, tela(color), [x, 0.835 + i * 0.1, 0.13], [Math.PI / 2, 0, 0], 18))),
    ...[[0.19, 0.66], [0.19, 1.14]].map(([x, y]) => bola(0.018, metal(C.dorado), [x, y, 0.19], undefined, 12)),
    cilindro(0.06, 0.05, 0.1, brillante(C.crema), [0.1, 1.72, 0], undefined, 18),
    ...veces(6, (i) => tubo([[0.1, 1.77, 0], [0.1 + Math.cos(i * 1.05) * 0.08, 1.84, Math.sin(i * 1.05) * 0.08], [0.1 + Math.cos(i * 1.05) * 0.16, 1.72 - (i % 3) * 0.04, Math.sin(i * 1.05) * 0.13]], 0.009, mat(C.hoja)))
  ],

  'bano-japones': () => [
    ...veces(20, (i) => {
      const a = (i / 20) * TAU;
      return caja(0.17, 0.66, 0.05, mat(i % 2 ? C.maderaClara : '#c69a66'), [Math.sin(a) * 0.5, 0.33, Math.cos(a) * 0.5], [0, a, 0], 0.012);
    }),
    ...[0.12, 0.54].map((y) => aro(0.53, 0.012, metal(C.dorado), [0, y, 0], [Math.PI / 2, 0, 0])),
    cilindro(0.48, 0.48, 0.02, agua(), [0, 0.56, 0], undefined, 40),
    ...veces(5, (i) => bola(0.045, tela(i % 2 ? C.rosa : C.terracotaClara), [Math.cos(i * 2.4) * (0.12 + i * 0.05), 0.575, Math.sin(i * 2.4) * (0.12 + i * 0.05)], [1, 0.25, 1], 10)),
    caja(0.5, 0.14, 0.26, mat(C.madera), [0, 0.07, 0.7], undefined, 0.016),
    caja(0.26, 0.03, 1.1, mat(C.madera), [0.2, 0.675, 0], undefined, 0.01),
    ...toalla(C.crema, [0.2, 0.62, 0.55], 0.22, 0.2),
    ...vapor(-0.15, 0.62, 0)
  ],

  'estante-bano': () => [
    ...[0, 0.3].map((y) => caja(0.74, 0.03, 0.18, mat(C.maderaClara), [0, y - 0.15, 0.09], undefined, 0.01)),
    ...enLados((l) => caja(0.02, 0.5, 0.02, metal(C.dorado), [l * 0.33, 0, 0.02], undefined, 0.005)),
    ...[[-0.26, C.terracota, 0.13], [-0.15, C.crema, 0.1], [-0.05, C.azul, 0.15]].flatMap(([x, color, h]) => [
      cilindro(0.036, 0.036, h, mat(color, { roughness: 0.4 }), [x, -0.135 + h / 2, 0.09], undefined, 18),
      cilindro(0.016, 0.016, 0.03, metal(C.dorado), [x, -0.12 + h, 0.09], undefined, 12)
    ]),
    ...veces(3, (i) => caja(0.24, 0.055, 0.15, tela([C.rosa, C.crema, C.salvia][i]), [0.2, -0.105 + i * 0.057, 0.09], undefined, 0.025)),
    cilindro(0.055, 0.045, 0.09, brillante(C.terracota), [-0.2, 0.21, 0.09], undefined, 18),
    ...veces(7, (i) => tubo([[-0.2, 0.25, 0.09], [-0.2 + Math.cos(i * 0.9) * 0.08, 0.3, 0.09 + Math.sin(i * 0.9) * 0.05], [-0.2 + Math.cos(i * 0.9) * 0.14, 0.18 - (i % 3) * 0.05, 0.12 + Math.sin(i * 0.9) * 0.05]], 0.008, mat(C.hoja))),
    cilindro(0.045, 0.045, 0.09, mat(C.crema), [0.16, 0.21, 0.09], undefined, 18),
    cilindro(0.003, 0.003, 0.03, mat(C.carbon), [0.16, 0.268, 0.09], undefined, 6)
  ],

  ducha: () => [
    caja(1.05, 0.08, 1.05, loza(), [0, 0.04, 0], undefined, 0.03),
    cilindro(0.04, 0.04, 0.008, acero(), [0, 0.084, 0], undefined, 18),
    caja(0.04, 1.75, 1.05, mat('#a9c6c4', { roughness: 0.4 }), [-0.5, 0.92, 0], undefined, 0.01),
    caja(1.05, 1.75, 0.04, mat('#a9c6c4', { roughness: 0.4 }), [0, 0.92, -0.5], undefined, 0.01),
    ...veces(7, (i) => caja(1.0, 0.008, 0.006, mat(C.blanco), [0.02, 0.25 + i * 0.22, -0.477], undefined, 0.002)),
    ...veces(7, (i) => caja(0.006, 0.008, 1.0, mat(C.blanco), [-0.477, 0.25 + i * 0.22, 0.02], undefined, 0.002)),
    caja(0.015, 1.65, 1.0, cristal(), [0.5, 0.9, 0], undefined, 0.004),
    cilindro(0.016, 0.016, 1.7, acero(), [0.5, 0.92, 0.5], undefined, 10),
    cilindro(0.013, 0.013, 1.1, acero(), [-0.25, 1.1, -0.44], undefined, 12),
    tubo([[-0.25, 1.64, -0.44], [-0.23, 1.72, -0.36], [-0.18, 1.7, -0.22]], 0.013, acero()),
    cilindro(0.11, 0.12, 0.025, acero(), [-0.17, 1.67, -0.18], undefined, 26),
    caja(0.16, 0.05, 0.05, acero(), [-0.25, 0.85, -0.45], undefined, 0.015),
    ...veces(9, (i) =>
      animada(caja(0.006, 0.09, 0.006, agua(), [0, 1, 0], undefined, 0.002), (m, t) => {
        const f = (t * 0.9 + i * 0.37) % 1;
        const a = i * 2.4;
        m.position.set(-0.17 + Math.cos(a) * 0.07 * (1 + f * 0.5), 1.62 - f * 1.5, -0.18 + Math.sin(a) * 0.07 * (1 + f * 0.5));
      })
    )
  ],

  banera: () => [
    pieza(new THREE.LatheGeometry([[0, 0.1], [0.3, 0.1], [0.42, 0.2], [0.47, 0.5], [0.5, 0.56], [0.47, 0.57], [0.43, 0.5], [0.38, 0.24], [0, 0.18]].map(([r, y]) => new THREE.Vector2(r, y)), 44), loza()),
    pieza(new THREE.CylinderGeometry(0.425, 0.42, 0.01, 40), agua(), [0, 0.46, 0])
  ]
    .map((m) => {
      m.scale.x = 1.65;
      return m;
    })
    .concat([
      ...enLados((l) => enLados((k) => bola(0.06, metal(C.dorado), [l * 0.45, 0.06, k * 0.2], [1, 1.1, 1], 14))),
      // Espuma y patito
      ...veces(11, (i) => bola(0.05 + (i % 3) * 0.02, mat('#ffffff', { roughness: 1 }), [-0.42 + (i % 4) * 0.12, 0.47 + (i % 2) * 0.02, -0.15 + (i % 5) * 0.075], undefined, 10)),
      animada(bola(0.055, brillante('#ecc04e'), [0.28, 0.49, 0.08], [1.2, 0.85, 1], 14), (m, t) => {
        m.position.y = 0.485 + Math.sin(t * 1.4) * 0.008;
      }),
      animada(bola(0.035, brillante('#ecc04e'), [0.33, 0.55, 0.08], undefined, 12), (m, t) => {
        m.position.y = 0.55 + Math.sin(t * 1.4) * 0.008;
      }),
      cilindro(0.014, 0.014, 0.62, metal(C.dorado), [0.86, 0.33, 0], undefined, 12),
      tubo([[0.86, 0.62, 0], [0.84, 0.72, 0], [0.74, 0.72, 0], [0.7, 0.64, 0]], 0.014, metal(C.dorado)),
      ...vapor(-0.1, 0.55, 0)
    ]),

  vater: () => [
    torno([[0, 0], [0.14, 0], [0.12, 0.1], [0.13, 0.2], [0.2, 0.34], [0.21, 0.38], [0, 0.38]], loza(), [0, 0, 0.08], 32),
    pieza(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 32), loza(), [0, 0.4, 0.09]),
    cilindro(0.2, 0.205, 0.025, mat(C.maderaClara, { roughness: 0.5 }), [0, 0.425, 0.09], undefined, 32),
    caja(0.44, 0.36, 0.18, loza(), [0, 0.58, -0.2], undefined, 0.04),
    caja(0.46, 0.03, 0.2, loza(), [0, 0.77, -0.2], undefined, 0.012),
    cilindro(0.03, 0.03, 0.015, acero(), [0, 0.79, -0.2], undefined, 18),
    caja(0.26, 0.3, 0.2, loza(), [0, 0.24, -0.16], undefined, 0.04)
  ],

  lavabo: () => [
    ...muebleBajo({ ancho: 0.8, alto: 0.66, fondo: 0.5, color: C.maderaClara, encima: C.blanco }),
    ...pila(0, 0.66, 0.02),
    cilindro(0.03, 0.032, 0.11, brillante(C.salvia), [0.3, 0.715, -0.12], undefined, 16),
    cilindro(0.006, 0.006, 0.04, metal(C.dorado), [0.3, 0.79, -0.12], undefined, 8),
    cilindro(0.032, 0.028, 0.09, brillante(C.terracotaClara), [-0.3, 0.705, -0.12], undefined, 16),
    ...enLados((l) => cilindro(0.005, 0.005, 0.13, mat(l > 0 ? C.azul : C.mostaza), [-0.3 + l * 0.012, 0.77, -0.12], [0, 0, l * 0.2], 6))
  ],

  'lavabo-doble': () => [
    ...muebleBajo({ ancho: 1.5, alto: 0.66, fondo: 0.52, color: C.azul, encima: C.blanco, puertas: 4 }),
    ...pila(-0.38, 0.66, 0.02),
    ...pila(0.38, 0.66, 0.02),
    ...toallasDobladas(0, 0.66, 0.02, [C.crema, C.rosa])
  ],

  'espejo-bano': () => [
    cilindro(0.36, 0.36, 0.035, metal(C.dorado), [0, 0, 0.018], [Math.PI / 2, 0, 0], 44),
    cilindro(0.33, 0.33, 0.01, espejo(), [0, 0, 0.036], [Math.PI / 2, 0, 0], 44),
    caja(0.05, 0.34, 0.004, mat('#eaf4f4', { roughness: 0.2 }), [-0.1, 0.04, 0.042], [0, 0, -0.6], 0.001)
  ],

  toallero: () => [
    ...enLados((l) => caja(0.03, 0.05, 0.1, metal(C.dorado), [l * 0.36, 0.2, 0.05], undefined, 0.01)),
    cilindro(0.012, 0.012, 0.74, metal(C.dorado), [0, 0.2, 0.09], [0, 0, Math.PI / 2], 12),
    ...toalla(C.terracotaClara, [-0.16, 0.03, 0.09]),
    ...toalla(C.salvia, [0.18, 0.06, 0.09], 0.26, 0.3)
  ],

  'alfombra-bano': () => [
    caja(1, 0.04, 0.64, tela(C.salvia), [0, 0.02, 0], undefined, 0.018),
    caja(0.84, 0.012, 0.48, tela(C.crema), [0, 0.042, 0], undefined, 0.005),
    ...[[-0.18, -0.02], [0.2, 0.06]].map(([x, z]) => caja(0.1, 0.03, 0.22, tela(C.terracotaClara), [x, 0.06, z], [0, x * 0.8, 0], 0.014))
  ],

  'cesto-ropa': () => [
    ...veces(6, (i) => aro(0.2 + i * 0.008, 0.032, mat(i % 2 ? '#c9a069' : '#b98c55', { roughness: 1 }), [0, 0.04 + i * 0.075, 0], [Math.PI / 2, 0, 0])),
    cilindro(0.21, 0.19, 0.4, mat('#b98c55', { roughness: 1 }), [0, 0.21, 0], undefined, 28),
    bola(0.14, tela(C.azul), [-0.05, 0.45, 0.02], [1.1, 0.6, 1], 14),
    bola(0.12, tela(C.crema), [0.08, 0.46, -0.04], [1, 0.6, 1], 14),
    cojin(0.12, 0.2, 0.03, C.terracotaClara, [0.1, 0.38, 0.22], [0.15, 0.3, 0.1])
  ],

  bascula: () => [
    caja(0.42, 0.05, 0.42, brillante(C.rosa), [0, 0.03, 0], undefined, 0.025),
    caja(0.34, 0.01, 0.24, mat(C.crema), [0, 0.057, 0.06], undefined, 0.004),
    cilindro(0.06, 0.06, 0.012, brillante(C.blanco), [0, 0.06, -0.13], undefined, 24),
    caja(0.006, 0.004, 0.05, mat(C.terracota), [0.01, 0.068, -0.14], [0, -0.3, 0], 0.001)
  ],

  'estante-toallas': () => [
    ...patas(0.56, 0.28, 0.1, mat(C.madera), 0.02),
    ...enLados((l) => enLados((k) => cilindro(0.016, 0.016, 1.25, mat(C.maderaClara), [l * 0.3, 0.66, k * 0.15], undefined, 10))),
    ...[0.14, 0.54, 0.94].map((y) => caja(0.66, 0.03, 0.36, mat(C.maderaClara), [0, y, 0], undefined, 0.01)),
    ...toallasDobladas(-0.12, 0.155, 0, [C.salvia, C.crema, C.terracotaClara]),
    ...toallasDobladas(0.1, 0.555, 0, [C.azul, C.rosa]),
    ...veces(3, (i) => cilindro(0.035, 0.038, 0.13 - i * 0.015, brillante([C.mostaza, C.crema, C.salvia][i]), [-0.18 + i * 0.1, 1.02 - i * 0.007, 0], undefined, 16)),
    cilindro(0.07, 0.055, 0.1, mat(C.terracota), [0.2, 1.0, 0], undefined, 18),
    ...veces(6, (i) => bola(0.05, mat(C.hoja, { roughness: 1 }), [0.2 + Math.cos((i / 6) * TAU) * 0.05, 1.09 + (i % 2) * 0.04, Math.sin((i / 6) * TAU) * 0.05], undefined, 10))
  ],

  'taburete-bano': () => [
    ...patas(0.28, 0.24, 0.36, mat(C.maderaClara), 0.022),
    caja(0.4, 0.04, 0.34, mat(C.maderaClara), [0, 0.37, 0], undefined, 0.018),
    ...toallasDobladas(0, 0.39, 0, [C.rosa]),
    cilindro(0.04, 0.04, 0.09, mat(C.crema), [0.1, 0.51, 0.04], undefined, 18)
  ]
};
