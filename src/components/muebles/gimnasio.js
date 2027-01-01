import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, cojin, enLados, luz, mat, metal, mover, pieza, tela, torno, tubo, veces, TAU
} from '../piezas3D';
import { espejo } from './bano';

const oscuro = () => mat('#403a36', { roughness: 0.5 });
const disco = (x, y, z, r, color) => cilindro(r, r, 0.045, mat(color, { roughness: 0.5 }), [x, y, z], [0, 0, Math.PI / 2], 28);
const mancuerna = (x, y, z, color, r = 0.06) => [
  cilindro(0.014, 0.014, 0.16, acero(), [x, y, z], [Math.PI / 2, 0, 0], 10),
  ...enLados((l) => cilindro(r, r, 0.06, mat(color, { roughness: 0.6 }), [x, y, z + l * 0.09], [Math.PI / 2, 0, 0], 8))
];

export default {
  remo: () => [
    caja(0.09, 0.07, 1.7, acero(), [0, 0.2, 0.1], undefined, 0.02),
    caja(0.5, 0.05, 0.08, oscuro(), [0, 0.03, 0.9], undefined, 0.02),
    caja(0.07, 0.2, 0.07, oscuro(), [0, 0.11, 0.88], undefined, 0.016),
    caja(0.5, 0.05, 0.08, oscuro(), [0, 0.03, -0.72], undefined, 0.02),
    caja(0.07, 0.2, 0.07, oscuro(), [0, 0.11, -0.7], undefined, 0.016),
    cilindro(0.26, 0.26, 0.16, brillante(C.azul), [0, 0.36, -0.78], [0, 0, Math.PI / 2], 36),
    ...enLados((l) => [
      cilindro(0.18, 0.18, 0.01, oscuro(), [l * 0.083, 0.36, -0.78], [0, 0, Math.PI / 2], 30),
      caja(0.12, 0.28, 0.03, oscuro(), [l * 0.13, 0.28, -0.42], [-0.7, 0, 0], 0.012)
    ]),
    caja(0.04, 0.5, 0.05, oscuro(), [0, 0.72, -0.72], [0.2, 0, 0], 0.014),
    caja(0.24, 0.17, 0.03, oscuro(), [0, 0.98, -0.66], [-0.2, 0, 0], 0.014),
    caja(0.18, 0.11, 0.006, luz('#a9d6c6', 0.35), [0, 0.985, -0.643], [-0.2, 0, 0], 0.002),
    (() => {
      const carro = new THREE.Group();
      carro.add(cojin(0.32, 0.08, 0.26, C.carbon, [0, 0.31, 0]), caja(0.14, 0.05, 0.18, oscuro(), [0, 0.255, 0], undefined, 0.012));
      return animada(carro, (m, t) => {
        m.position.z = 0.3 + Math.sin(t * 1.5) * 0.25;
      });
    })(),
    cilindro(0.015, 0.015, 0.44, mat(C.madera), [0, 0.45, -0.46], [0, 0, Math.PI / 2], 12)
  ],

  'cuerda-comba': () => [
    caja(0.34, 0.07, 0.05, mat(C.maderaClara), [0, 0.3, 0.025], undefined, 0.014),
    ...enLados((l) => cilindro(0.012, 0.012, 0.08, metal(C.dorado), [l * 0.09, 0.3, 0.08], [Math.PI / 2, 0, 0], 10)),
    ...[0.24, 0.31, 0.38].map((h, i) => tubo([[-0.1, 0.31, 0.09], [-0.15 - i * 0.012, 0.1, 0.085 + i * 0.006], [0, 0.28 - h * 1.4, 0.09], [0.15 + i * 0.012, 0.1, 0.085 + i * 0.006], [0.1, 0.31, 0.09]], 0.009, tela(C.terracota))),
    ...enLados((l) => cilindro(0.018, 0.022, 0.16, mat(C.madera), [l * 0.2, 0.06, 0.1], [0, 0, l * 0.16], 14))
  ],

  'steps-aerobic': () => [
    ...veces(3, (i) => caja(0.94 - i * 0.02, 0.075, 0.4 - i * 0.02, mat([C.ciruela, '#a87d8f', C.ciruela][i], { roughness: 0.7 }), [0, 0.04 + i * 0.08, 0], undefined, 0.02)),
    ...veces(7, (i) => caja(0.06, 0.006, 0.3, mat('#57504b', { roughness: 1 }), [-0.36 + i * 0.12, 0.24, 0], undefined, 0.002)),
    cilindro(0.045, 0.045, 0.2, mat(C.azul, { roughness: 0.35 }), [0.56, 0.1, 0.12], undefined, 18),
    cilindro(0.024, 0.024, 0.04, mat(C.crema), [0.56, 0.22, 0.12], undefined, 14),
    cojin(0.3, 0.05, 0.2, C.crema, [-0.18, 0.265, 0.02])
  ],

  'cinta-correr': () => [
    caja(0.66, 0.12, 1.5, oscuro(), [0, 0.1, 0], undefined, 0.03),
    caja(0.48, 0.02, 1.4, mat('#26221f', { roughness: 1 }), [0, 0.165, 0], undefined, 0.006),
    ...veces(5, (i) =>
      animada(caja(0.46, 0.003, 0.03, mat('#5b534d'), [0, 0.177, 0], undefined, 0.001), (m, t) => {
        m.position.z = -0.66 + ((t * 0.35 + i * 0.264) % 1.32);
      })
    ),
    ...enLados((l) => [
      caja(0.05, 1.05, 0.07, brillante(C.salvia), [l * 0.32, 0.62, -0.62], [-0.12, 0, 0], 0.02),
      cilindro(0.02, 0.02, 0.48, oscuro(), [l * 0.32, 0.98, -0.44], [Math.PI / 2, 0, 0], 12)
    ]),
    caja(0.7, 0.26, 0.07, oscuro(), [0, 1.18, -0.66], [-0.35, 0, 0], 0.03),
    caja(0.36, 0.14, 0.01, luz('#a9d6c6', 0.35), [0, 1.19, -0.622], [-0.35, 0, 0], 0.004),
    cilindro(0.028, 0.028, 0.16, brillante(C.terracota), [0.26, 1.3, -0.66], undefined, 14)
  ],

  'bici-estatica': () => [
    ...[-0.42, 0.42].map((z) => caja(0.5, 0.05, 0.07, oscuro(), [0, 0.03, z], undefined, 0.02)),
    caja(0.07, 0.07, 0.9, brillante(C.terracota), [0, 0.1, 0], undefined, 0.02),
    caja(0.07, 0.72, 0.08, brillante(C.terracota), [0, 0.46, 0.24], [-0.16, 0, 0], 0.02),
    caja(0.07, 0.9, 0.08, brillante(C.terracota), [0, 0.55, -0.32], [0.12, 0, 0], 0.02),
    cojin(0.24, 0.08, 0.3, C.carbon, [0, 0.86, 0.32]),
    cilindro(0.27, 0.27, 0.09, oscuro(), [0, 0.36, -0.24], [0, 0, Math.PI / 2], 36),
    cilindro(0.2, 0.2, 0.1, acero(), [0, 0.36, -0.24], [0, 0, Math.PI / 2], 36),
    (() => {
      const pedales = new THREE.Group();
      pedales.position.set(0, 0.32, 0.06);
      enLados((l) => {
        pedales.add(caja(0.02, 0.2, 0.03, acero(), [l * 0.08, l * 0.08, 0], undefined, 0.008));
        pedales.add(caja(0.12, 0.025, 0.07, oscuro(), [l * 0.14, l * 0.17, 0], undefined, 0.01));
        return [];
      });
      return animada(pedales, (m, t) => {
        m.rotation.x = t * 2;
      });
    })(),
    tubo([[-0.22, 1.06, -0.18], [-0.16, 1.08, -0.34], [0, 1.04, -0.4], [0.16, 1.08, -0.34], [0.22, 1.06, -0.18]], 0.018, oscuro()),
    caja(0.2, 0.13, 0.03, oscuro(), [0, 1.14, -0.4], [-0.5, 0, 0], 0.014),
    caja(0.15, 0.08, 0.006, luz('#a9d6c6', 0.35), [0, 1.148, -0.383], [-0.5, 0, 0], 0.002)
  ],

  'banco-pesas': () => [
    cojin(0.32, 0.1, 1.1, C.carbon, [0, 0.44, 0.12]),
    caja(0.07, 0.07, 1.1, acero(), [0, 0.35, 0.1], undefined, 0.016),
    ...[-0.34, 0.56].map((z) => [caja(0.5, 0.05, 0.06, oscuro(), [0, 0.03, z], undefined, 0.016), caja(0.06, 0.32, 0.06, acero(), [0, 0.19, z], undefined, 0.014)]).flat(),
    ...enLados((l) => [caja(0.05, 0.95, 0.05, oscuro(), [l * 0.36, 0.48, -0.5], undefined, 0.014), caja(0.05, 0.05, 0.4, oscuro(), [l * 0.36, 0.03, -0.45], undefined, 0.014), caja(0.05, 0.05, 0.12, acero(), [l * 0.36, 0.93, -0.45], undefined, 0.012)]),
    caja(0.72, 0.05, 0.05, oscuro(), [0, 0.18, -0.5], undefined, 0.014),
    cilindro(0.014, 0.014, 1.5, acero(), [0, 0.98, -0.44], [0, 0, Math.PI / 2], 12),
    ...enLados((l) => [disco(l * 0.56, 0.98, -0.44, 0.19, C.terracota), disco(l * 0.62, 0.98, -0.44, 0.15, C.mostaza), disco(l * 0.68, 0.98, -0.44, 0.1, '#403a36')])
  ],

  mancuernas: () => [
    ...enLados((l) => caja(0.05, 0.72, 0.4, oscuro(), [l * 0.52, 0.37, 0], undefined, 0.016)),
    ...[0.24, 0.48, 0.7].map((y, f) => caja(1.04, 0.03, 0.2, acero(), [0, y, 0.1 - f * 0.09], [0.25, 0, 0], 0.01)),
    ...veces(3, (f) => veces(6, (i) => mancuerna(-0.42 + i * 0.168, 0.31 + f * 0.235, 0.1 - f * 0.09, [C.terracota, C.mostaza, C.azul][f], 0.075 - f * 0.012)))
  ],

  esterilla: () => [
    caja(0.72, 0.022, 1.6, tela(C.ciruela), [0, 0.011, 0], undefined, 0.01),
    caja(0.6, 0.004, 1.48, tela('#a87d8f'), [0, 0.023, 0], undefined, 0.001),
    cilindro(0.075, 0.075, 0.74, tela('#a87d8f'), [0, 0.08, -0.78], [0, 0, Math.PI / 2], 24),
    caja(0.2, 0.1, 0.13, mat('#d8a56b', { roughness: 1 }), [0.52, 0.05, 0.2], [0, 0.3, 0], 0.016),
    cilindro(0.032, 0.032, 0.2, brillante(C.azul), [0.5, 0.1, 0.5], undefined, 16),
    cilindro(0.02, 0.024, 0.04, mat(C.carbon), [0.5, 0.22, 0.5], undefined, 12)
  ],

  'pelota-yoga': () => [
    aro(0.24, 0.05, tela(C.lino), [0, 0.05, 0], [Math.PI / 2, 0, 0]),
    bola(0.34, mat(C.azul, { roughness: 0.5 }), [0, 0.36, 0], undefined, 34),
    ...[-0.12, 0, 0.12].map((y) => aro(Math.sqrt(0.34 ** 2 - y ** 2), 0.006, mat('#6b909d'), [0, 0.36 + y, 0], [Math.PI / 2, 0, 0]))
  ],

  'saco-boxeo': () => [
    caja(0.9, 0.06, 0.8, oscuro(), [0, 0.03, 0], undefined, 0.02),
    caja(0.07, 1.8, 0.07, oscuro(), [0, 0.93, -0.36], undefined, 0.016),
    caja(0.07, 0.07, 0.5, oscuro(), [0, 1.8, -0.14], undefined, 0.016),
    (() => {
      const saco = new THREE.Group();
      saco.position.set(0, 1.78, 0.06);
      saco.add(
        cilindro(0.17, 0.17, 0.86, tela(C.terracota), [0, -0.72, 0], undefined, 28),
        bola(0.17, tela(C.terracota), [0, -0.29, 0], [1, 0.35, 1], 22),
        bola(0.17, tela(C.terracota), [0, -1.15, 0], [1, 0.35, 1], 22),
        cilindro(0.173, 0.173, 0.1, tela(C.crema), [0, -0.5, 0], undefined, 28),
        ...veces(3, (i) => cilindro(0.005, 0.005, 0.3, acero(), [Math.cos((i * TAU) / 3) * 0.07, -0.15, Math.sin((i * TAU) / 3) * 0.07], [Math.sin((i * TAU) / 3) * 0.45, 0, -Math.cos((i * TAU) / 3) * -0.45], 6))
      );
      return animada(saco, (m, t) => {
        m.rotation.z = Math.sin(t * 1.3) * 0.035;
      });
    })()
  ],

  'espejo-gimnasio': () => [
    ...enLados((l) => [
      caja(0.86, 1.5, 0.03, acero(), [l * 0.44, 0.2, 0.015], undefined, 0.01),
      caja(0.82, 1.46, 0.008, espejo(), [l * 0.44, 0.2, 0.033], undefined, 0.003),
      caja(0.06, 1.3, 0.003, mat('#eaf4f4', { roughness: 0.2 }), [l * 0.44 - 0.12, 0.26, 0.038], [0, 0, -0.45], 0.001)
    ])
  ],

  espalderas: () => [
    ...enLados((l) => caja(0.07, 1.8, 0.12, mat(C.madera), [l * 0.42, 0.3, 0.06], undefined, 0.02)),
    ...veces(9, (i) => cilindro(0.02, 0.02, 0.82, mat(C.maderaClara), [0, -0.48 + i * 0.195, 0.08], [0, 0, Math.PI / 2], 14))
  ],

  'pesas-rusas': () => [
    ...[[-0.3, 0.1, C.mostaza], [0, 0.125, C.terracota], [0.34, 0.15, C.azul]].flatMap(([x, r, color]) => [
      bola(r, mat(color, { roughness: 0.5 }), [x, r * 0.95, 0], undefined, 24),
      pieza(new THREE.TorusGeometry(r * 0.55, r * 0.16, 12, 24, Math.PI), acero(), [x, r * 1.75, 0]),
      ...enLados((l) => cilindro(r * 0.16, r * 0.2, r * 0.4, acero(), [x + l * r * 0.55, r * 1.62, 0], undefined, 12)),
      cilindro(r * 0.4, r * 0.4, 0.004, tela(C.crema), [x, r * 0.95, r * 0.995], [Math.PI / 2, 0, 0], 18)
    ])
  ],

  taquilla: () => [
    caja(0.96, 1.5, 0.44, brillante(C.salvia), [0, 0.79, 0], undefined, 0.02),
    ...veces(3, (i) => [
      caja(0.28, 1.36, 0.02, brillante([C.crema, C.terracotaClara, C.crema][i]), [-0.31 + i * 0.31, 0.79, 0.225], undefined, 0.01),
      ...veces(3, (k) => caja(0.14, 0.012, 0.006, mat(C.metal), [-0.31 + i * 0.31, 1.32 - k * 0.04, 0.238], undefined, 0.002)),
      caja(0.02, 0.08, 0.02, metal(C.dorado), [-0.21 + i * 0.31, 0.8, 0.242], undefined, 0.006)
    ]),
    caja(0.96, 0.05, 0.42, mat(C.carbon), [0, 0.025, 0]),
    cojin(0.4, 0.2, 0.26, C.azul, [0.1, 1.64, 0], [0, 0.2, 0]),
    ...mover([aro(0.09, 0.012, tela(C.crema), [0, 0, 0])], 0.1, 1.75, 0)
  ],

  'fuente-agua': () => [
    caja(0.4, 0.86, 0.36, brillante(C.blanco), [0, 0.44, 0], undefined, 0.035),
    caja(0.3, 0.2, 0.05, mat(C.lino), [0, 0.68, 0.17], undefined, 0.012),
    ...enLados((l) => cilindro(0.016, 0.016, 0.05, brillante(l > 0 ? C.terracota : C.azul), [l * 0.07, 0.75, 0.2], [Math.PI / 2, 0, 0], 12)),
    cilindro(0.06, 0.15, 0.08, mat('#a9d0da', { transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false }), [0, 0.92, 0], undefined, 26),
    cilindro(0.15, 0.15, 0.34, mat('#a9d0da', { transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false }), [0, 1.12, 0], undefined, 26),
    torno([[0, 0.05], [0.1, 0.04], [0.15, 0], [0, 0]], mat('#a9d0da', { transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false }), [0, 1.29, 0], 26)
  ]
};
