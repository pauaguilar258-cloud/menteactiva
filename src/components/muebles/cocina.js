import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, enLados, luz, mat, metal, mover, muebleBajo, patas, pieza, taza, tela,
  tirador, torno, vapor, veces
} from '../piezas3D';

const olla = (x, y, z, color, r = 0.1) => [
  cilindro(r, r * 0.95, r * 1.1, brillante(color), [x, y + r * 0.55, z], undefined, 24),
  cilindro(r * 1.04, r * 1.04, 0.015, brillante(color), [x, y + r * 1.13, z], undefined, 24),
  bola(0.018, metal(C.dorado), [x, y + r * 1.13 + 0.02, z], undefined, 10),
  ...enLados((l) => caja(0.05, 0.018, 0.05, mat(C.carbon), [x + l * (r + 0.02), y + r * 0.8, z], undefined, 0.008))
];

const grifo = (x, y, z) => [
  cilindro(0.022, 0.028, 0.03, acero(), [x, y + 0.015, z], undefined, 14),
  cilindro(0.012, 0.012, 0.2, acero(), [x, y + 0.12, z], undefined, 12),
  pieza(new THREE.TorusGeometry(0.06, 0.012, 8, 18, Math.PI), acero(), [x, y + 0.22, z + 0.06], [0, Math.PI / 2, 0]),
  cilindro(0.012, 0.012, 0.04, acero(), [x, y + 0.2, z + 0.12], undefined, 12)
];

export default {
  nevera: () => [
    caja(0.78, 1.62, 0.62, brillante('#a9c0a4'), [0, 0.86, 0], undefined, 0.09),
    caja(0.72, 0.012, 0.02, mat(C.salviaOscura), [0, 1.12, 0.305]),
    caja(0.025, 0.26, 0.035, acero(), [-0.3, 1.32, 0.325], undefined, 0.01),
    caja(0.025, 0.36, 0.035, acero(), [-0.3, 0.86, 0.325], undefined, 0.01),
    ...enLados((l) => cilindro(0.03, 0.025, 0.06, mat(C.carbon), [l * 0.3, 0.03, 0.22], undefined, 12)),
    // Imanes y una nota
    caja(0.13, 0.16, 0.006, tela(C.blanco), [0.12, 1.36, 0.312], [0, 0, 0.06], 0.002),
    bola(0.018, brillante(C.terracota), [0.12, 1.43, 0.318], [1, 1, 0.5], 10),
    bola(0.022, brillante(C.mostaza), [-0.06, 1.3, 0.314], [1, 1, 0.5], 10),
    bola(0.02, brillante(C.azul), [0.24, 1.24, 0.314], [1, 1, 0.5], 10)
  ],

  'cocina-gas': () => [
    caja(0.82, 0.66, 0.55, brillante(C.crema), [0, 0.37, 0], undefined, 0.025),
    caja(0.82, 0.04, 0.57, acero(), [0, 0.72, 0], undefined, 0.012),
    caja(0.82, 0.16, 0.03, brillante(C.crema), [0, 0.82, -0.26], undefined, 0.012),
    // Horno
    caja(0.62, 0.34, 0.02, mat(C.carbon, { roughness: 0.3 }), [0, 0.32, 0.275], undefined, 0.02),
    caja(0.5, 0.2, 0.012, luz('#e9a34c', 0.55), [0, 0.32, 0.284], undefined, 0.015),
    tirador(0, 0.52, 0.3, 0.56),
    ...veces(5, (i) => cilindro(0.026, 0.03, 0.03, mat(C.carbon), [-0.28 + i * 0.14, 0.62, 0.285], [Math.PI / 2, 0, 0], 16)),
    // Fogones con su llama
    ...[[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.12], [0.2, 0.12]].flatMap(([x, z], i) => [
      aro(0.085, 0.009, mat(C.carbon), [x, 0.762, z], [Math.PI / 2, 0, 0]),
      caja(0.2, 0.01, 0.012, mat(C.carbon), [x, 0.762, z], undefined, 0.004),
      caja(0.012, 0.01, 0.2, mat(C.carbon), [x, 0.762, z], undefined, 0.004),
      cilindro(0.035, 0.04, 0.015, acero(), [x, 0.745, z], undefined, 16),
      ...(i === 0 || i === 3
        ? [animada(aro(0.05, 0.008, luz('#8fc7ef', 0.4), [x, 0.755, z], [Math.PI / 2, 0, 0]), (m, t) => m.scale.setScalar(1 + Math.sin(t * 11 + i) * 0.06))]
        : [])
    ]),
    ...olla(-0.2, 0.77, -0.12, C.terracota, 0.105),
    ...vapor(-0.2, 0.92, -0.12),
    torno([[0, 0], [0.09, 0], [0.1, 0.05], [0.09, 0.06], [0.08, 0.02], [0, 0.02]], mat(C.carbon), [0.2, 0.77, 0.12], 24),
    caja(0.03, 0.018, 0.2, mat(C.maderaClara), [0.2, 0.81, 0.3], undefined, 0.008)
  ],

  vitro: () => [
    ...muebleBajo({ cajones: 3, color: C.crema, encima: C.maderaClara }),
    caja(0.62, 0.012, 0.42, mat('#25211f', { roughness: 0.15 }), [0, 0.745, 0], undefined, 0.006),
    ...[[-0.16, -0.09, 0.085], [0.17, -0.08, 0.07], [-0.17, 0.11, 0.065], [0.15, 0.1, 0.085]].map(([x, z, r], i) =>
      i === 0
        ? animada(aro(r, 0.006, luz('#ff6a3c', 1.1), [x, 0.754, z], [Math.PI / 2, 0, 0]), (m, t) => {
            m.scale.setScalar(0.98 + Math.sin(t * 1.5) * 0.02);
          })
        : aro(r, 0.003, mat('#8a827c'), [x, 0.753, z], [Math.PI / 2, 0, 0])
    ),
    ...olla(0.15, 0.755, 0.1, C.azul, 0.085)
  ],

  fregadero: () => [
    ...muebleBajo({ color: C.salvia, encima: C.maderaClara }),
    caja(0.5, 0.02, 0.36, brillante(C.blanco), [0, 0.745, 0.03], undefined, 0.01),
    caja(0.42, 0.012, 0.28, mat('#d9d3c7', { roughness: 0.4 }), [0, 0.753, 0.03], undefined, 0.006),
    cilindro(0.025, 0.025, 0.006, acero(), [0, 0.76, 0.03], undefined, 16),
    ...grifo(0, 0.745, -0.17),
    cilindro(0.028, 0.03, 0.12, brillante(C.mostaza), [0.32, 0.8, -0.14], undefined, 16),
    cilindro(0.008, 0.012, 0.04, mat(C.carbon), [0.32, 0.88, -0.14], undefined, 10),
    caja(0.09, 0.03, 0.06, tela(C.mostaza), [0.34, 0.755, 0.06], [0, 0.4, 0], 0.01)
  ],

  encimera: () => [
    ...muebleBajo({ color: C.salvia, encima: C.maderaClara }),
    caja(0.3, 0.02, 0.2, mat(C.madera), [-0.18, 0.75, 0.05], [0, 0.2, 0], 0.01),
    caja(0.17, 0.09, 0.09, mat('#c98f52', { roughness: 1 }), [-0.2, 0.8, 0.05], [0, 0.2, 0], 0.045),
    ...[[0.2, 0.17, C.crema], [0.32, 0.13, C.terracotaClara]].flatMap(([x, h, color]) => [
      cilindro(0.055, 0.055, h, brillante(color), [x, 0.74 + h / 2, -0.12], undefined, 20),
      cilindro(0.058, 0.058, 0.02, mat(C.maderaClara), [x, 0.75 + h, -0.12], undefined, 20)
    ])
  ],

  'isla-cocina': () => [
    ...muebleBajo({ ancho: 1.5, fondo: 0.7, cajones: 0, puertas: 4, color: C.azul, encima: C.crema }),
    torno([[0, 0], [0.08, 0], [0.17, 0.09], [0.16, 0.095], [0.07, 0.015], [0, 0.015]], mat(C.maderaClara), [0.35, 0.74, 0], 28),
    ...[[0.3, 0.8, 0.03, C.terracota], [0.4, 0.8, -0.03, '#c9b04b'], [0.35, 0.8, -0.05, C.terracota], [0.36, 0.86, 0.01, '#8aa455']].map(([x, y, z, color]) =>
      bola(0.05, brillante(color), [x, y, z], undefined, 14)
    ),
    caja(0.34, 0.02, 0.24, mat(C.maderaClara), [-0.3, 0.75, 0.08], undefined, 0.01),
    ...veces(4, (i) => cilindro(0.028, 0.028, 0.012, brillante('#d98a4a'), [-0.4 + i * 0.05, 0.768, 0.08], undefined, 12)),
    caja(0.16, 0.004, 0.03, acero(), [-0.24, 0.764, 0.15], [0, 0.3, 0], 0.002)
  ],

  lavavajillas: () => [
    caja(0.8, 0.64, 0.52, brillante(C.blanco), [0, 0.38, 0], undefined, 0.02),
    caja(0.72, 0.07, 0.48, mat(C.carbon), [0, 0.035, 0]),
    caja(0.82, 0.05, 0.57, mat(C.maderaClara, { roughness: 0.5 }), [0, 0.715, 0], undefined, 0.012),
    caja(0.8, 0.1, 0.02, mat('#d8d2c5'), [0, 0.63, 0.262], undefined, 0.008),
    tirador(0, 0.55, 0.28, 0.6),
    ...veces(3, (i) => cilindro(0.014, 0.014, 0.012, mat(C.carbon), [0.2 + i * 0.05, 0.63, 0.275], [Math.PI / 2, 0, 0], 12)),
    caja(0.03, 0.012, 0.006, luz('#9fe08a', 0.8), [-0.3, 0.63, 0.274], undefined, 0.002),
    ...veces(4, (i) => pieza(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 24), brillante(i % 2 ? C.azul : C.crema), [-0.22, 0.75 + i * 0.016, 0]))
  ],

  'mueble-microondas': () => [
    ...muebleBajo({ cajones: 2, color: C.salvia, encima: C.maderaClara }),
    caja(0.56, 0.3, 0.38, brillante(C.crema), [0, 0.9, -0.03], undefined, 0.025),
    caja(0.36, 0.2, 0.012, mat(C.carbon, { roughness: 0.2 }), [-0.07, 0.9, 0.162], undefined, 0.015),
    caja(0.09, 0.03, 0.01, luz('#ffcf8a', 0.7), [0.2, 0.98, 0.162], undefined, 0.004),
    ...veces(2, (i) => cilindro(0.022, 0.022, 0.02, mat(C.terracota), [0.2, 0.91 - i * 0.07, 0.168], [Math.PI / 2, 0, 0], 14))
  ],

  'armario-cocina': () => [
    caja(0.9, 0.6, 0.3, mat(C.salvia), [0, 0, 0.15], undefined, 0.015),
    ...enLados((l) => [
      caja(0.42, 0.55, 0.02, mat(C.salvia, { roughness: 0.65 }), [l * 0.22, 0, 0.305], undefined, 0.008),
      caja(0.3, 0.42, 0.012, mat(C.salviaOscura), [l * 0.22, 0, 0.312], undefined, 0.008),
      bola(0.018, metal(C.dorado), [l * 0.05, -0.2, 0.33], undefined, 12)
    ]),
    caja(0.96, 0.04, 0.34, mat(C.maderaClara), [0, 0.32, 0.16], undefined, 0.012)
  ],

  campana: () => [
    pieza(new THREE.CylinderGeometry(0.17, 0.56, 0.3, 4, 1), acero(), [0, 0, 0.27], [0, Math.PI / 4, 0]),
    caja(0.8, 0.07, 0.54, acero(), [0, -0.17, 0.27], undefined, 0.012),
    caja(0.24, 0.55, 0.24, acero(), [0, 0.4, 0.2], undefined, 0.01),
    caja(0.3, 0.01, 0.14, luz('#ffe3a6', 0.9), [0, -0.207, 0.27], undefined, 0.004)
  ],

  'estante-especias': () => [
    ...[-0.16, 0.16].map((y) => caja(0.8, 0.03, 0.16, mat(C.maderaClara), [0, y, 0.08], undefined, 0.01)),
    ...enLados((l) => caja(0.03, 0.4, 0.14, mat(C.madera), [l * 0.36, -0.01, 0.07], undefined, 0.01)),
    ...[C.terracota, C.mostaza, C.hoja, C.ciruela, C.maderaOscura].flatMap((color, i) => [
      cilindro(0.038, 0.038, 0.1, brillante(color), [-0.26 + i * 0.13, -0.095, 0.08], undefined, 16),
      cilindro(0.04, 0.04, 0.02, mat(C.crema), [-0.26 + i * 0.13, -0.035, 0.08], undefined, 16)
    ]),
    ...mover(taza(0, 0, 0), -0.22, 0.175, 0.08),
    ...mover(taza(0, 0, 0), 0.02, 0.175, 0.08),
    cilindro(0.06, 0.05, 0.12, mat(C.terracota), [0.24, 0.235, 0.08], undefined, 18),
    ...veces(5, (i) => bola(0.045, mat(C.hoja, { roughness: 1 }), [0.24 + Math.cos(i * 1.3) * 0.04, 0.33 + (i % 2) * 0.03, 0.08 + Math.sin(i * 1.3) * 0.04], undefined, 10))
  ],

  'cubo-basura': () => [
    cilindro(0.17, 0.14, 0.46, acero(), [0, 0.25, 0], undefined, 28),
    bola(0.172, acero(), [0, 0.48, 0], [1, 0.4, 1]),
    cilindro(0.145, 0.145, 0.04, mat(C.carbon), [0, 0.02, 0], undefined, 28),
    caja(0.09, 0.015, 0.06, mat(C.carbon), [0, 0.03, 0.17], undefined, 0.006)
  ],

  'taburete-alto': () => [
    ...patas(0.28, 0.28, 0.6, mat(C.maderaClara), 0.022),
    aro(0.19, 0.01, metal(C.dorado), [0, 0.24, 0], [Math.PI / 2, 0, 0]),
    cilindro(0.18, 0.17, 0.04, mat(C.madera), [0, 0.61, 0], undefined, 28),
    torno([[0, 0], [0.17, 0], [0.185, 0.03], [0.16, 0.065], [0, 0.07]], tela(C.terracotaClara), [0, 0.625, 0])
  ],

  'carrito-cocina': () => [
    ...[0.18, 0.46, 0.74].map((y) => caja(0.66, 0.035, 0.4, mat(C.maderaClara), [0, y, 0], undefined, 0.012)),
    ...enLados((l) => enLados((k) => [
      cilindro(0.014, 0.014, 0.66, metal(C.metal), [l * 0.3, 0.42, k * 0.17], undefined, 10),
      cilindro(0.04, 0.04, 0.025, mat(C.carbon), [l * 0.3, 0.045, k * 0.17], [0, 0, Math.PI / 2], 16)
    ])),
    pieza(new THREE.TorusGeometry(0.17, 0.012, 8, 20, Math.PI), metal(C.metal), [0.32, 0.76, 0], [0, Math.PI / 2, -Math.PI / 2]),
    ...olla(-0.15, 0.2, 0, C.mostaza, 0.1),
    ...veces(3, (i) => cilindro(0.04, 0.04, 0.16, brillante([C.terracota, C.hoja, C.crema][i]), [-0.18 + i * 0.14, 0.56, 0], undefined, 16)),
    torno([[0, 0], [0.06, 0], [0.13, 0.07], [0.12, 0.075], [0.05, 0.015], [0, 0.015]], brillante(C.azul), [0.05, 0.76, 0], 24),
    ...veces(3, (i) => bola(0.045, brillante('#d9a441'), [0.05 + Math.cos(i * 2.1) * 0.05, 0.82, Math.sin(i * 2.1) * 0.05], undefined, 12))
  ]
};
