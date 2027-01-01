import * as THREE from 'three';
import {
  C, aro, bola, brillante, caja, cilindro, cojin, enLados, luz, mat, metal, pantallaDeLampara, patas, pieza, tela, tirador, torno, tubo,
  veces, TAU
} from '../piezas3D';
import { espejo } from './bano';

const colchon = (ancho, largo, y, colcha, almohadas = 1) => [
  cojin(ancho, 0.16, largo, C.blanco, [0, y, 0]),
  cojin(ancho + 0.05, 0.13, largo * 0.66, colcha, [0, y + 0.045, largo * 0.17]),
  caja(ancho + 0.06, 0.04, largo * 0.12, tela(C.crema), [0, y + 0.105, -largo * 0.12], undefined, 0.018),
  ...veces(almohadas, (i) => cojin(0.42, 0.13, 0.26, C.crema, [(i - (almohadas - 1) / 2) * 0.46, y + 0.12, -largo * 0.36], [0.15, 0, 0]))
];

export default {
  'cama-dosel': () => [
    ...enLados((l) => enLados((k) => [
      cilindro(0.03, 0.036, 1.86, mat(C.madera), [l * 0.72, 0.93, k * 0.94], undefined, 16),
      bola(0.045, mat(C.madera), [l * 0.72, 1.88, k * 0.94], undefined, 14)
    ])),
    ...enLados((l) => [
      cilindro(0.018, 0.018, 1.88, mat(C.madera), [l * 0.72, 1.8, 0], [Math.PI / 2, 0, 0], 12),
      cilindro(0.018, 0.018, 1.44, mat(C.madera), [0, 1.8, l * 0.94], [0, 0, Math.PI / 2], 12),
      caja(0.05, 1.28, 0.3, tela(C.blanco), [l * 0.74, 1.14, -0.72], undefined, 0.024),
      caja(0.05, 1.28, 0.16, tela(C.blanco), [l * 0.74, 1.14, 0.82], undefined, 0.024)
    ]),
    caja(1.4, 0.05, 1.84, tela(C.blanco), [0, 1.8, 0], undefined, 0.02),
    caja(1.44, 0.18, 1.88, mat(C.madera), [0, 0.24, 0], undefined, 0.03),
    caja(1.44, 0.62, 0.06, mat(C.madera), [0, 0.64, -0.92], undefined, 0.03),
    cojin(1.38, 0.2, 1.8, C.blanco, [0, 0.4, 0.02]),
    cojin(1.44, 0.14, 1.24, C.rosa, [0, 0.47, 0.3]),
    caja(1.46, 0.05, 0.3, tela(C.ciruela), [0, 0.53, 0.66], undefined, 0.024),
    ...enLados((l) => cojin(0.56, 0.16, 0.34, C.crema, [l * 0.33, 0.57, -0.64], [-0.35, 0, 0])),
    cojin(0.36, 0.26, 0.12, C.ciruela, [0, 0.62, -0.44], [-0.35, 0, 0])
  ],

  'cama-suelo': () => [
    caja(1.7, 0.1, 2, mat(C.maderaClara), [0, 0.07, 0], undefined, 0.02),
    ...veces(6, (i) => caja(0.1, 0.5, 0.04, mat(C.maderaClara), [-0.7 + i * 0.28, 0.34, -0.97], undefined, 0.012)),
    caja(1.7, 0.07, 0.05, mat(C.maderaClara), [0, 0.6, -0.97], undefined, 0.014),
    cojin(1.46, 0.2, 1.82, C.blanco, [0, 0.21, 0.02]),
    cojin(1.52, 0.13, 1.2, C.salvia, [0, 0.28, 0.34]),
    ...enLados((l) => cojin(0.58, 0.15, 0.36, C.crema, [l * 0.34, 0.37, -0.66], [-0.3, 0, 0])),
    cojin(0.34, 0.3, 0.12, C.terracotaClara, [0.3, 0.44, -0.46], [-0.4, 0.15, 0]),
    caja(0.5, 0.03, 0.8, tela(C.mostaza), [-0.42, 0.355, 0.5], [0, 0.1, 0], 0.014)
  ],

  'zapatero': () => [
    caja(0.9, 0.9, 0.28, mat(C.crema), [0, 0.5, 0], undefined, 0.014),
    ...patas(0.76, 0.18, 0.08, mat(C.maderaOscura), 0.02),
    caja(0.94, 0.04, 0.32, mat(C.maderaClara), [0, 0.96, 0], undefined, 0.012),
    ...veces(3, (i) => [
      caja(0.84, 0.26, 0.02, mat(C.crema, { roughness: 0.6 }), [0, 0.21 + i * 0.285, 0.145], undefined, 0.008),
      tirador(0, 0.3 + i * 0.285, 0.162, 0.2)
    ]),
    ...enLados((l) => [
      cojin(0.1, 0.05, 0.25, l < 0 ? C.terracota : C.terracota, [0.2 + l * 0.065, 1.01, 0]),
      cojin(0.09, 0.07, 0.11, C.terracota, [0.2 + l * 0.065, 1.03, -0.06])
    ]),
    cilindro(0.06, 0.05, 0.1, brillante(C.azul), [-0.26, 1.03, 0], undefined, 18),
    ...veces(6, (i) => bola(0.045, mat(C.hoja, { roughness: 1 }), [-0.26 + Math.cos(i * 1.05) * 0.045, 1.12 + (i % 2) * 0.035, Math.sin(i * 1.05) * 0.045], undefined, 9))
  ],

  'alfombra-corazon': () => [
    ...[[1, C.rosa, 0], [0.8, C.blanco, 1], [0.66, C.rosa, 2]].map(([e, color, n]) => {
      const puntos = veces(48, (i) => {
        const a = (i / 48) * TAU;
        return [[0.056 * e * 16 * Math.sin(a) ** 3, 0.056 * e * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]];
      });
      const forma = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
      return pieza(new THREE.ExtrudeGeometry(forma, { depth: 0.02, bevelEnabled: false }), tela(color), [0, n * 0.004, 0], [-Math.PI / 2, 0, 0]);
    })
  ],

  'cama-individual': () => [
    ...patas(0.72, 1.5, 0.16, mat(C.madera), 0.035),
    caja(0.86, 0.14, 1.7, mat(C.maderaClara), [0, 0.2, 0]),
    caja(0.9, 0.62, 0.07, mat(C.maderaClara), [0, 0.44, -0.86], undefined, 0.06),
    caja(0.9, 0.3, 0.06, mat(C.maderaClara), [0, 0.3, 0.86], undefined, 0.05),
    ...colchon(0.8, 1.62, 0.33, C.azul),
    cojin(0.24, 0.2, 0.1, C.mostaza, [0, 0.5, -0.4], [-0.5, 0, 0])
  ],

  litera: () => [
    ...enLados((l) => enLados((k) => caja(0.07, 1.65, 0.07, mat(C.maderaClara), [l * 0.44, 0.825, k * 0.86], undefined, 0.02))),
    ...[0.24, 1.08].flatMap((y, i) => [
      caja(0.86, 0.09, 1.7, mat(C.madera), [0, y, 0], undefined, 0.02),
      ...colchon(0.78, 1.6, y + 0.12, i ? C.salvia : C.terracotaClara).map((m) => m)
    ]),
    ...[1.36, 1.5].map((y) => caja(0.03, 0.05, 1.1, mat(C.maderaClara), [0.45, y, -0.28], undefined, 0.012)),
    ...enLados((k) => caja(0.86, 0.05, 0.04, mat(C.maderaClara), [0, 1.5, k * 0.86], undefined, 0.012)),
    ...enLados((k) => caja(0.035, 1.3, 0.05, mat(C.madera), [0.54, 0.65, 0.55 + k * 0.16], [0, 0, 0.06], 0.012)),
    ...veces(4, (i) => caja(0.04, 0.035, 0.32, mat(C.madera), [0.56 - i * 0.017, 0.24 + i * 0.28, 0.55], undefined, 0.012))
  ],

  'armario-ropa': () => [
    ...patas(1, 0.42, 0.1, mat(C.maderaOscura), 0.03),
    caja(1.2, 1.55, 0.56, mat(C.crema), [0, 0.87, 0]),
    caja(1.28, 0.07, 0.62, mat(C.maderaClara), [0, 1.67, 0], undefined, 0.025),
    ...enLados((l) => [
      caja(0.56, 1.08, 0.025, mat(C.crema, { roughness: 0.6 }), [l * 0.29, 1.07, 0.285], undefined, 0.012),
      caja(0.42, 0.9, 0.012, mat(C.lino), [l * 0.29, 1.07, 0.297], undefined, 0.012),
      bola(0.022, metal(C.dorado), [l * 0.06, 1.05, 0.32], undefined, 12)
    ]),
    ...veces(2, (i) => [
      caja(1.14, 0.17, 0.025, mat(C.crema, { roughness: 0.6 }), [0, 0.22 + i * 0.19, 0.285], undefined, 0.012),
      tirador(0, 0.24 + i * 0.19, 0.31, 0.2)
    ])
  ],

  comoda: () => [
    ...patas(0.86, 0.36, 0.14, mat(C.maderaOscura), 0.028),
    caja(1, 0.66, 0.48, mat(C.madera), [0, 0.46, 0]),
    ...veces(3, (i) => [
      caja(0.92, 0.18, 0.022, mat(C.maderaClara), [0, 0.24 + i * 0.21, 0.24], undefined, 0.012),
      ...enLados((l) => bola(0.018, metal(C.dorado), [l * 0.22, 0.24 + i * 0.21, 0.262], undefined, 12))
    ]),
    caja(0.24, 0.3, 0.03, mat(C.maderaClara), [-0.24, 0.94, -0.12], [-0.12, 0, 0], 0.01),
    caja(0.18, 0.24, 0.01, tela(C.azul), [-0.24, 0.94, -0.1], [-0.12, 0, 0], 0.003),
    cilindro(0.06, 0.05, 0.09, brillante(C.terracota), [0.26, 0.835, 0], undefined, 18),
    ...veces(6, (i) => bola(0.05, mat(i % 2 ? C.hoja : C.hojaOscura, { roughness: 1 }), [0.26 + Math.cos((i / 6) * TAU) * 0.05, 0.93 + (i % 2) * 0.04, Math.sin((i / 6) * TAU) * 0.05], undefined, 10))
  ],

  tocador: () => [
    ...patas(0.94, 0.36, 0.58, mat(C.maderaClara), 0.028),
    caja(1.08, 0.13, 0.46, mat(C.crema), [0, 0.62, 0], undefined, 0.02),
    ...enLados((l) => [caja(0.46, 0.09, 0.02, mat(C.rosa), [l * 0.25, 0.62, 0.23], undefined, 0.01), bola(0.016, metal(C.dorado), [l * 0.25, 0.62, 0.25], undefined, 12)]),
    cilindro(0.3, 0.3, 0.035, metal(C.dorado), [0, 1.04, -0.17], [Math.PI / 2 - 0.08, 0, 0], 40),
    cilindro(0.27, 0.27, 0.01, espejo(), [0, 1.04, -0.15], [Math.PI / 2 - 0.08, 0, 0], 40),
    ...veces(8, (i) => bola(0.02, luz('#fff0cf', 0.9), [Math.cos((i / 8) * TAU) * 0.3, 1.04 + Math.sin((i / 8) * TAU) * 0.3, -0.145], undefined, 10)),
    ...veces(3, (i) => cilindro(0.022, 0.026, 0.08 + i * 0.02, brillante([C.terracota, C.mostaza, C.ciruela][i]), [0.24 + i * 0.07, 0.73 + i * 0.01, 0], undefined, 14)),
    caja(0.16, 0.05, 0.1, mat(C.madera), [-0.32, 0.71, 0.02], undefined, 0.012),
    // Banqueta
    ...patas(0.24, 0.2, 0.34, mat(C.maderaClara), 0.02).map((m) => {
      m.position.z += 0.5;
      return m;
    }),
    torno([[0, 0], [0.18, 0], [0.2, 0.05], [0.16, 0.1], [0, 0.11]], tela(C.rosa), [0, 0.33, 0.5])
  ],

  'espejo-pie': () => [
    caja(0.62, 1.5, 0.05, mat(C.maderaClara), [0, 0.8, 0], [-0.1, 0, 0], 0.06),
    caja(0.52, 1.38, 0.02, espejo(), [0, 0.805, 0.024], [-0.1, 0, 0], 0.05),
    caja(0.05, 0.9, 0.004, mat('#eaf4f4', { roughness: 0.2 }), [-0.08, 0.9, 0.032], [-0.1, 0, -0.4], 0.001),
    caja(0.05, 1.1, 0.04, mat(C.madera), [0, 0.55, -0.24], [0.28, 0, 0], 0.015)
  ],

  perchero: () => [
    cilindro(0.025, 0.03, 1.5, mat(C.madera), [0, 0.8, 0], undefined, 16),
    ...veces(4, (i) => tubo([[0, 0.18, 0], [Math.cos((i * TAU) / 4) * 0.15, 0.1, Math.sin((i * TAU) / 4) * 0.15], [Math.cos((i * TAU) / 4) * 0.25, 0.01, Math.sin((i * TAU) / 4) * 0.25]], 0.02, mat(C.madera))),
    ...veces(6, (i) => {
      const a = (i * TAU) / 6;
      const y = 1.32 + (i % 2) * 0.14;
      return [
        tubo([[0, y, 0], [Math.cos(a) * 0.12, y + 0.02, Math.sin(a) * 0.12], [Math.cos(a) * 0.17, y + 0.09, Math.sin(a) * 0.17]], 0.013, mat(C.maderaClara)),
        bola(0.022, mat(C.maderaClara), [Math.cos(a) * 0.17, y + 0.1, Math.sin(a) * 0.17], undefined, 10)
      ];
    }),
    cojin(0.3, 0.72, 0.13, C.mostaza, [0.17, 0.98, 0.06], [0, 0.35, 0.05]),
    cojin(0.09, 0.5, 0.05, C.terracota, [-0.15, 1.12, 0.1], [0, 0, -0.04]),
    torno([[0, 0.1], [0.09, 0.1], [0.1, 0.02], [0.17, 0], [0.17, 0.012], [0, 0.012]], tela(C.salvia), [0, 1.56, 0], 26)
  ],

  'banqueta-cama': () => [
    ...patas(0.9, 0.28, 0.3, mat(C.madera), 0.028),
    caja(1.06, 0.05, 0.4, mat(C.madera), [0, 0.32, 0]),
    cojin(1.06, 0.13, 0.4, C.salvia, [0, 0.4, 0]),
    caja(0.36, 0.05, 0.44, tela(C.crema), [0.26, 0.46, 0], undefined, 0.022),
    caja(0.36, 0.2, 0.03, tela(C.crema), [0.26, 0.37, 0.215], undefined, 0.014)
  ],

  'alfombra-nube': () => [
    ...[[0, 0, 0.62], [-0.55, 0.1, 0.42], [0.55, 0.08, 0.44], [-0.25, -0.28, 0.42], [0.28, -0.26, 0.45], [0.05, 0.3, 0.46]].map(([x, z, r]) =>
      cilindro(r, r, 0.05, mat('#fff8ec', { roughness: 1 }), [x, 0.025, z], undefined, 36)
    )
  ],

  atrapasuenos: () => [
    aro(0.24, 0.016, mat(C.maderaClara), [0, 0.12, 0.03]),
    ...veces(8, (i) => {
      const a = (i / 8) * TAU;
      const b = ((i + 3) / 8) * TAU;
      return tubo([[Math.cos(a) * 0.235, 0.12 + Math.sin(a) * 0.235, 0.03], [(Math.cos(a) + Math.cos(b)) * 0.1, 0.12 + (Math.sin(a) + Math.sin(b)) * 0.1, 0.03], [Math.cos(b) * 0.235, 0.12 + Math.sin(b) * 0.235, 0.03]], 0.004, tela(C.crema));
    }),
    bola(0.025, brillante(C.azul), [0, 0.12, 0.035], undefined, 12),
    ...[-0.14, 0, 0.14].flatMap((x, i) => [
      cilindro(0.004, 0.004, 0.2 + (i === 1 ? 0.08 : 0), tela(C.crema), [x, -0.2 - (i === 1 ? 0.06 : 0), 0.03], undefined, 6),
      bola(0.018, brillante([C.terracota, C.mostaza, C.terracota][i]), [x, -0.26, 0.03], undefined, 10),
      bola(0.045, tela([C.crema, C.terracotaClara, C.crema][i]), [x, -0.38 - (i === 1 ? 0.08 : 0), 0.03], [0.55, 1.7, 0.2], 12)
    ])
  ],

  'lampara-luna': () => [
    ...patas(0.16, 0.16, 0.1, mat(C.maderaClara), 0.014),
    aro(0.11, 0.012, mat(C.maderaClara), [0, 0.1, 0], [Math.PI / 2, 0, 0]),
    bola(0.2, luz('#fff1cf', 0.85), [0, 0.28, 0], undefined, 28),
    ...[[0.08, 0.36, 0.165, 0.04], [-0.08, 0.27, 0.18, 0.055], [0.06, 0.2, 0.18, 0.03]].map(([x, y, z, r]) => bola(r, mat('#eacb91'), [x, y, z], [1, 1, 0.25], 12))
  ],

  'mesita-redonda': () => [
    ...patas(0.24, 0.24, 0.46, mat(C.maderaClara), 0.02),
    cilindro(0.26, 0.25, 0.035, mat(C.maderaClara), [0, 0.47, 0], undefined, 32),
    ...pantallaDeLampara(0.07, 0.12, 0.13, [0, 0.76, 0]),
    torno([[0, 0], [0.06, 0], [0.07, 0.07], [0.02, 0.17], [0, 0.17]], brillante(C.salvia), [0, 0.488, 0], 20)
  ]
};
