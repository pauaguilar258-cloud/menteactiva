import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, cojin, cuadroColgado, enLados, luz, mat, metal, mover, patas, taza, tela,
  tirador, torno, veces, TAU
} from '../piezas3D';

const mesaDeTrabajo = (madera = C.maderaClara) => [
  caja(1.4, 0.05, 0.66, mat(madera), [0, 0.68, 0]),
  ...enLados((l) => caja(0.04, 0.64, 0.56, mat(C.madera), [-0.64 * l, 0.33, 0], undefined, 0.012)),
  caja(0.36, 0.52, 0.54, mat(C.crema), [0.44, 0.39, 0], undefined, 0.012),
  ...veces(3, (i) => [
    caja(0.32, 0.15, 0.02, mat(madera), [0.44, 0.22 + i * 0.17, 0.275], undefined, 0.008),
    tirador(0.44, 0.24 + i * 0.17, 0.295, 0.1)
  ])
];
const flexo = (x, y, z) => [
  cilindro(0.07, 0.08, 0.02, brillante(C.salvia), [x, y + 0.01, z], undefined, 22),
  cilindro(0.01, 0.01, 0.24, metal(C.dorado), [x - 0.04, y + 0.12, z], [0, 0, 0.35], 8),
  cilindro(0.01, 0.01, 0.24, metal(C.dorado), [x + 0.0, y + 0.31, z], [0, 0, -0.75], 8),
  torno([[0.02, 0.1], [0.045, 0.07], [0.08, 0], [0.074, 0], [0.04, 0.062], [0.02, 0.09]], brillante(C.salvia), [x + 0.1, y + 0.32, z], 22),
  bola(0.032, luz(), [x + 0.1, y + 0.34, z], undefined, 12)
];

export default {
  telescopio: () => [
    ...veces(3, (i) => {
      const a = (i / 3) * TAU + Math.PI / 6;
      return [
        cilindro(0.018, 0.014, 0.96, mat(C.madera), [Math.cos(a) * 0.17, 0.46, Math.sin(a) * 0.17], [-Math.sin(a) * 0.36, 0, Math.cos(a) * 0.36], 12),
        bola(0.02, metal(C.dorado), [Math.cos(a) * 0.335, 0.02, Math.sin(a) * 0.335], undefined, 10)
      ];
    }),
    cilindro(0.06, 0.05, 0.07, metal(C.dorado), [0, 0.92, 0], undefined, 20),
    cilindro(0.02, 0.02, 0.14, metal(C.dorado), [0, 1, 0], undefined, 12),
    (() => {
      const tuboLargo = new THREE.Group();
      tuboLargo.position.set(0, 1.1, 0);
      tuboLargo.rotation.set(-0.45, -0.6, 0, 'YXZ');
      tuboLargo.add(
        cilindro(0.075, 0.062, 0.6, brillante(C.azul), [0, 0, 0.12], [Math.PI / 2, 0, 0], 28),
        cilindro(0.088, 0.084, 0.12, metal(C.dorado), [0, 0, 0.45], [Math.PI / 2, 0, 0], 28),
        cilindro(0.07, 0.07, 0.006, mat('#cfe0e2', { roughness: 0.1 }), [0, 0, 0.512], [Math.PI / 2, 0, 0], 28),
        cilindro(0.045, 0.045, 0.16, metal(C.dorado), [0, 0, -0.25], [Math.PI / 2, 0, 0], 20),
        cilindro(0.032, 0.026, 0.1, mat(C.carbon), [0, 0, -0.37], [Math.PI / 2, 0, 0], 18),
        cilindro(0.02, 0.02, 0.26, metal(C.dorado), [0, 0.1, 0], [Math.PI / 2, 0, 0], 12)
      );
      return tuboLargo;
    })()
  ],

  'mesa-dibujo': () => [
    ...enLados((l) => [
      caja(0.05, 0.05, 0.6, mat(C.madera), [l * 0.46, 0.03, 0], undefined, 0.012),
      caja(0.05, 0.78, 0.05, mat(C.madera), [l * 0.46, 0.42, -0.05], undefined, 0.012),
      caja(0.04, 0.5, 0.04, mat(C.madera), [l * 0.46, 0.3, 0.1], [-0.55, 0, 0], 0.01)
    ]),
    caja(0.9, 0.05, 0.05, mat(C.madera), [0, 0.24, -0.05], undefined, 0.012),
    caja(1.16, 0.035, 0.74, mat(C.maderaClara), [0, 0.86, 0], [0.42, 0, 0], 0.012),
    caja(1.1, 0.03, 0.04, mat(C.madera), [0, 0.735, 0.34], [0.42, 0, 0], 0.01),
    caja(0.7, 0.004, 0.48, mat(C.blanco), [-0.08, 0.886, -0.005], [0.42, 0, 0], 0.001),
    caja(0.5, 0.005, 0.02, mat(C.azul), [-0.08, 0.925, -0.08], [0.42, 0, 0], 0.001),
    caja(0.3, 0.005, 0.2, mat(C.terracotaClara), [-0.14, 0.868, 0.05], [0.42, 0, 0], 0.001),
    caja(0.1, 0.005, 0.1, mat(C.mostaza), [0.12, 0.862, 0.06], [0.42, 0, 0], 0.001),
    ...veces(4, (i) => cilindro(0.007, 0.007, 0.16, mat([C.terracota, C.azul, C.salvia, C.mostaza][i]), [0.3 + i * 0.045, 0.79, 0.29], [0, 0, Math.PI / 2 + 0.06 * i], 6)),
    cilindro(0.012, 0.012, 0.34, metal(C.dorado), [0.5, 1.14, -0.3], [0.1, 0, 0.1], 10),
    cilindro(0.01, 0.01, 0.34, metal(C.dorado), [0.38, 1.36, -0.24], [0, 0, 1], 10),
    torno([[0.02, 0.12], [0.05, 0.1], [0.1, 0], [0.095, 0], [0.04, 0.09]], metal(C.dorado), [0.23, 1.34, -0.24], 24),
    bola(0.035, luz('#ffe9bd', 1), [0.23, 1.36, -0.24], undefined, 12)
  ],

  'silla-gaming': () => [
    ...veces(5, (i) => {
      const a = (i / 5) * TAU;
      return [
        caja(0.3, 0.035, 0.05, mat(C.carbon), [Math.cos(a) * 0.16, 0.08, Math.sin(a) * 0.16], [0, -a, 0], 0.014),
        bola(0.034, mat(C.carbon), [Math.cos(a) * 0.3, 0.034, Math.sin(a) * 0.3], undefined, 12)
      ];
    }),
    cilindro(0.028, 0.034, 0.3, acero(), [0, 0.24, 0], undefined, 14),
    cojin(0.54, 0.12, 0.52, '#4a4340', [0, 0.44, 0.01]),
    ...enLados((l) => [
      cojin(0.1, 0.15, 0.52, C.terracota, [l * 0.24, 0.47, 0.01]),
      cojin(0.1, 0.7, 0.14, C.terracota, [l * 0.22, 0.9, -0.24], [-0.1, 0, l * 0.04]),
      caja(0.06, 0.03, 0.28, mat(C.carbon), [l * 0.33, 0.66, 0.02], undefined, 0.014),
      caja(0.035, 0.24, 0.05, mat(C.carbon), [l * 0.33, 0.54, 0], undefined, 0.012)
    ]),
    cojin(0.42, 0.84, 0.12, '#4a4340', [0, 0.92, -0.25], [-0.1, 0, 0]),
    cojin(0.28, 0.13, 0.1, C.terracota, [0, 1.2, -0.21], [-0.1, 0, 0]),
    cojin(0.3, 0.16, 0.1, C.terracota, [0, 0.66, -0.16], [-0.1, 0, 0])
  ],

  escritorio: () => [
    ...mesaDeTrabajo(),
    ...flexo(-0.52, 0.705, -0.16),
    // Portátil
    caja(0.38, 0.015, 0.25, acero(), [0, 0.715, 0.04], undefined, 0.006),
    caja(0.32, 0.004, 0.12, mat(C.carbon), [0, 0.725, 0.01], undefined, 0.001),
    caja(0.38, 0.25, 0.012, acero(), [0, 0.84, -0.115], [-0.22, 0, 0], 0.005),
    caja(0.34, 0.21, 0.004, luz('#dfeef0', 0.12), [0, 0.841, -0.106], [-0.22, 0, 0], 0.001),
    ...mover(taza(0, 0, 0), 0.36, 0.705, 0.1),
    cilindro(0.035, 0.035, 0.09, mat(C.terracota), [0.52, 0.75, -0.18], undefined, 16),
    ...veces(4, (i) => cilindro(0.006, 0.006, 0.17, mat([C.mostaza, C.azul, C.ciruela, C.hoja][i]), [0.51 + i * 0.008, 0.83, -0.18], [0.1 * (i - 1.5), 0, 0.12 * (i - 1.5)], 6))
  ],

  ordenador: () => [
    ...mesaDeTrabajo(C.madera),
    caja(0.66, 0.4, 0.035, mat(C.carbon, { roughness: 0.3 }), [-0.05, 1.03, -0.16], undefined, 0.014),
    caja(0.61, 0.35, 0.006, luz('#a9cbd3', 0.1), [-0.05, 1.03, -0.14], undefined, 0.002),
    ...veces(4, (i) => caja(0.18 + (i % 3) * 0.08, 0.018, 0.002, mat(i % 2 ? C.crema : C.mostaza), [-0.2 + (i % 3) * 0.04, 1.13 - i * 0.05, -0.136], undefined, 0.0005)),
    caja(0.05, 0.16, 0.04, acero(), [-0.05, 0.78, -0.18]),
    caja(0.24, 0.015, 0.16, acero(), [-0.05, 0.71, -0.17], undefined, 0.006),
    caja(0.42, 0.02, 0.14, brillante(C.crema), [-0.08, 0.715, 0.1], undefined, 0.008),
    ...veces(3, (i) => caja(0.38, 0.006, 0.03, mat(C.lino), [-0.08, 0.728, 0.06 + i * 0.038], undefined, 0.002)),
    bola(0.035, brillante(C.crema), [0.22, 0.72, 0.1], [0.8, 0.5, 1.3], 14),
    ...enLados((l) => caja(0.09, 0.18, 0.1, mat(C.maderaOscura), [-0.05 + l * 0.44, 0.795, -0.16], undefined, 0.012)),
    ...enLados((l) => cilindro(0.028, 0.028, 0.006, mat(C.carbon), [-0.05 + l * 0.44, 0.78, -0.108], [Math.PI / 2, 0, 0], 16))
  ],

  'silla-oficina': () => [
    ...veces(5, (i) => {
      const a = (i * TAU) / 5;
      return [
        caja(0.26, 0.025, 0.045, mat(C.carbon), [Math.cos(a) * 0.13, 0.075, Math.sin(a) * 0.13], [0, -a, 0], 0.01),
        bola(0.032, mat(C.carbon), [Math.cos(a) * 0.25, 0.032, Math.sin(a) * 0.25], undefined, 10)
      ];
    }),
    cilindro(0.022, 0.028, 0.34, acero(), [0, 0.24, 0], undefined, 14),
    cojin(0.5, 0.1, 0.48, C.azul, [0, 0.45, 0]),
    cojin(0.46, 0.54, 0.09, C.azul, [0, 0.8, -0.22], [-0.1, 0, 0]),
    caja(0.05, 0.3, 0.03, mat(C.carbon), [0, 0.55, -0.26], undefined, 0.01),
    ...enLados((l) => [caja(0.045, 0.03, 0.26, mat(C.carbon), [l * 0.27, 0.64, 0], undefined, 0.012), caja(0.03, 0.18, 0.04, mat(C.carbon), [l * 0.27, 0.54, -0.04], undefined, 0.01)])
  ],

  archivador: () => [
    caja(0.5, 0.96, 0.5, brillante(C.salvia), [0, 0.5, 0], undefined, 0.02),
    ...veces(3, (i) => [
      caja(0.44, 0.27, 0.02, brillante(C.salviaOscura), [0, 0.2 + i * 0.3, 0.25], undefined, 0.01),
      tirador(0, 0.26 + i * 0.3, 0.272, 0.13),
      caja(0.11, 0.045, 0.006, tela(C.crema), [0, 0.17 + i * 0.3, 0.263], undefined, 0.002)
    ]),
    caja(0.3, 0.1, 0.22, tela(C.terracotaClara), [-0.04, 1.03, 0], [0, 0.2, 0], 0.01),
    caja(0.32, 0.03, 0.24, tela(C.crema), [-0.04, 1.09, 0], [0, 0.2, 0], 0.01)
  ],

  caballete: () => [
    ...enLados((l) => caja(0.035, 1.5, 0.035, mat(C.maderaClara), [l * 0.2, 0.74, 0.04], [-0.14, 0, l * -0.14], 0.01)),
    caja(0.035, 1.4, 0.035, mat(C.maderaClara), [0, 0.68, -0.26], [0.22, 0, 0], 0.01),
    caja(0.62, 0.035, 0.09, mat(C.madera), [0, 0.56, 0.1], undefined, 0.01),
    ...cuadroColgado(0.62, 0.74, 'lienzo-caballete', (c, w, h) => {
      c.fillStyle = '#fbf4e4';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#a9c9d3';
      c.fillRect(24, 28, w - 48, 120);
      c.fillStyle = '#93a883';
      c.beginPath();
      c.ellipse(90, 190, 90, 60, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#e0ac4b';
      c.beginPath();
      c.arc(180, 80, 24, 0, TAU);
      c.fill();
      c.fillStyle = '#c4694a';
      [[80, 230], [120, 244], [160, 226]].forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 13, 0, TAU);
        c.fill();
      });
    }).map((m) => {
      m.position.applyAxisAngle(m.position.clone().set(1, 0, 0), -0.14);
      m.rotation.x = -0.14;
      m.position.y += 0.95;
      m.position.z += 0.06;
      return m;
    }),
    cilindro(0.16, 0.16, 0.02, mat(C.maderaClara), [0.42, 0.02, 0.2], undefined, 26),
    ...veces(5, (i) => bola(0.028, brillante([C.terracota, C.mostaza, C.azul, C.hoja, C.ciruela][i]), [0.42 + Math.cos(i * 1.1) * 0.1, 0.035, 0.2 + Math.sin(i * 1.1) * 0.1], [1, 0.4, 1], 10))
  ],

  'maquina-coser': () => [
    ...patas(0.86, 0.36, 0.62, mat(C.metal), 0.022),
    caja(1.04, 0.05, 0.5, mat(C.madera), [0, 0.65, 0]),
    caja(0.5, 0.05, 0.2, brillante(C.crema), [0, 0.7, 0], undefined, 0.018),
    caja(0.12, 0.26, 0.15, brillante(C.crema), [0.18, 0.84, 0], undefined, 0.04),
    caja(0.44, 0.11, 0.14, brillante(C.crema), [0, 0.96, 0], undefined, 0.045),
    caja(0.09, 0.16, 0.11, brillante(C.crema), [-0.18, 0.89, 0], undefined, 0.03),
    cilindro(0.005, 0.005, 0.1, acero(), [-0.18, 0.77, 0], undefined, 6),
    cilindro(0.06, 0.06, 0.03, brillante(C.terracota), [0.26, 0.95, 0], [0, 0, Math.PI / 2], 20),
    cilindro(0.025, 0.025, 0.06, tela(C.terracota), [0.06, 1.05, 0], undefined, 14),
    caja(0.42, 0.012, 0.3, tela(C.azul), [-0.3, 0.73, 0.06], [0, 0.15, 0], 0.005),
    ...veces(3, (i) => cilindro(0.028, 0.028, 0.055, tela([C.mostaza, C.salvia, C.ciruela][i]), [0.34 + i * 0.065, 0.705, 0.16], undefined, 14))
  ],

  corcho: () => [
    caja(1, 0.68, 0.04, mat(C.maderaClara), [0, 0, 0.02], undefined, 0.012),
    caja(0.9, 0.58, 0.01, mat('#c99b66', { roughness: 1 }), [0, 0, 0.041], undefined, 0.003),
    ...[[-0.28, 0.12, 0.2, 0.16, C.crema, 0.08], [0, 0.1, 0.16, 0.2, C.terracotaClara, -0.06], [0.26, 0.13, 0.22, 0.15, C.azul, 0.05], [-0.24, -0.13, 0.17, 0.17, C.mostaza, -0.1], [0.05, -0.15, 0.22, 0.13, C.crema, 0.04], [0.31, -0.12, 0.14, 0.18, C.salvia, -0.07]].flatMap(([x, y, w, h, color, giro]) => [
      caja(w, h, 0.004, tela(color), [x, y, 0.05], [0, 0, giro], 0.001),
      bola(0.013, brillante(C.terracota), [x, y + h / 2 - 0.02, 0.058], undefined, 10)
    ])
  ],

  impresora: () => [
    ...patas(0.4, 0.34, 0.42, mat(C.maderaOscura), 0.02),
    caja(0.58, 0.04, 0.46, mat(C.maderaClara), [0, 0.44, 0], undefined, 0.012),
    caja(0.46, 0.2, 0.36, brillante(C.blanco), [0, 0.56, 0], undefined, 0.03),
    caja(0.36, 0.04, 0.02, mat(C.carbon), [0, 0.54, 0.176], undefined, 0.006),
    caja(0.26, 0.004, 0.2, tela(C.crema), [0, 0.53, 0.27], [0.08, 0, 0], 0.001),
    caja(0.28, 0.2, 0.01, tela(C.crema), [0, 0.74, -0.13], [-0.2, 0, 0], 0.003),
    caja(0.09, 0.012, 0.05, luz('#a9cbd3', 0.3), [0.14, 0.663, 0.1], undefined, 0.004)
  ],

  'planta-colgante-pie': () => [
    aro(0.32, 0.014, metal(C.dorado), [0, 1.18, 0]),
    cilindro(0.014, 0.014, 0.88, metal(C.dorado), [0, 0.44, 0], undefined, 10),
    cilindro(0.2, 0.22, 0.03, metal(C.dorado), [0, 0.015, 0], undefined, 28),
    ...enLados((l) => cilindro(0.003, 0.003, 0.36, tela(C.crema), [l * 0.055, 1.33, 0], [0, 0, l * 0.32], 5)),
    torno([[0, 0], [0.08, 0], [0.13, 0.08], [0.12, 0.15], [0, 0.15]], brillante(C.crema), [0, 1.03, 0], 24),
    ...veces(9, (i) => {
      const a = (i * TAU) / 9;
      return veces(4, (k) => bola(0.034, mat((i + k) % 2 ? C.hoja : C.hojaOscura, { roughness: 1 }), [Math.cos(a) * (0.09 + k * 0.022), 1.2 - k * 0.075 * (1 + (i % 3) * 0.3), Math.sin(a) * (0.09 + k * 0.022)], [1, 0.8, 1], 8));
    })
  ],

  'reloj-arena': () => [
    ...patas(0.28, 0.28, 0.4, mat(C.madera), 0.02),
    cilindro(0.26, 0.26, 0.03, mat(C.maderaClara), [0, 0.42, 0], undefined, 30),
    ...[0.45, 0.83].map((y) => cilindro(0.13, 0.13, 0.025, mat(C.maderaOscura), [0, y, 0], undefined, 26)),
    ...veces(3, (i) => cilindro(0.01, 0.01, 0.38, metal(C.dorado), [Math.cos((i * TAU) / 3) * 0.11, 0.64, Math.sin((i * TAU) / 3) * 0.11], undefined, 8)),
    torno([[0, 0], [0.085, 0.01], [0.085, 0.09], [0.012, 0.18], [0.085, 0.27], [0.085, 0.35], [0, 0.36]], mat('#dcebec', { transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }), [0, 0.462, 0], 24),
    cilindro(0.01, 0.075, 0.08, mat(C.mostaza), [0, 0.51, 0], undefined, 20),
    cilindro(0.06, 0.012, 0.06, mat(C.mostaza), [0, 0.7, 0], undefined, 20),
    animada(cilindro(0.003, 0.003, 0.13, mat(C.mostaza), [0, 0.61, 0], undefined, 6), (m, t) => {
      m.scale.x = 0.8 + Math.sin(t * 13) * 0.3;
    })
  ],

  'lampara-setas': () => [
    ...[[0, 0.42, 0.24, C.terracotaClara], [0.26, 0.26, 0.15, C.mostaza]].flatMap(([x, alto, r, color]) => [
      torno([[0, 0], [r * 0.5, 0], [r * 0.32, alto * 0.5], [r * 0.4, alto], [0, alto]], mat(C.crema), [x, 0, x * 0.5], 22),
      torno([[0, r * 0.85], [r * 0.6, r * 0.65], [r, 0], [r * 0.9, -0.01], [0, 0.02]], mat(color, { emissive: '#ffb25a', emissiveIntensity: 0.35 }), [x, alto, x * 0.5], 30)
    ]),
  ]
};
