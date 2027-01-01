import * as THREE from 'three';
import {
  C, acero, agua, animada, aro, bola, brillante, caja, cilindro, cojin, enLados, luz, maceta, mat, metal, mover, patas, pieza, tela, torno,
  tubo, vapor, veces, TAU
} from '../piezas3D';

const verde = (i) => mat([C.hoja, C.hojaOscura, '#7aa36a'][i % 3], { roughness: 1 });
const PIEDRA = '#b9b0a2';
const copaDeArbol = (y, r, n = 9) => veces(n, (i) => {
  const a = i * 2.4;
  const d = i === 0 ? 0 : r * 0.62;
  return [bola(r * (0.62 + (i % 3) * 0.07), verde(i), [Math.cos(a) * d, y + ((i % 4) - 1.5) * r * 0.32, Math.sin(a) * d], undefined, 14)];
});
const flor = (x, y, z, color, r = 0.035) => [
  cilindro(0.005, 0.005, y, mat(C.hojaOscura), [x, y / 2, z], undefined, 5),
  bola(r, tela(color), [x, y, z], [1, 0.7, 1], 10),
  bola(r * 0.45, tela(C.mostaza), [x, y + r * 0.55, z], undefined, 8)
];

export default {
  'sofa-exterior': () => [
    ...enLados((l) => [
      caja(0.1, 0.5, 0.78, mat('#b98c55', { roughness: 1 }), [l * 0.86, 0.3, 0], undefined, 0.03),
      ...veces(5, (i) => caja(0.106, 0.008, 0.784, mat('#9c7342', { roughness: 1 }), [l * 0.86, 0.12 + i * 0.09, 0], undefined, 0.003))
    ]),
    caja(1.66, 0.24, 0.76, mat('#b98c55', { roughness: 1 }), [0, 0.18, 0], undefined, 0.02),
    caja(1.66, 0.6, 0.1, mat('#b98c55', { roughness: 1 }), [0, 0.42, -0.35], undefined, 0.03),
    ...enLados((l) => [cojin(0.78, 0.16, 0.66, C.crema, [l * 0.4, 0.37, 0.03]), cojin(0.76, 0.42, 0.16, C.crema, [l * 0.4, 0.62, -0.24], [-0.15, 0, 0])]),
    cojin(0.34, 0.32, 0.12, C.azul, [-0.58, 0.58, -0.08], [-0.3, 0.3, 0]),
    cojin(0.34, 0.32, 0.12, C.terracota, [0.58, 0.58, -0.08], [-0.3, -0.3, 0])
  ],

  brasero: () => [
    ...veces(10, (i) => {
      const a = (i / 10) * TAU;
      return bola(0.13, mat(['#b9b0a2', '#a59c8d', '#c6bdae'][i % 3], { roughness: 1 }), [Math.cos(a) * 0.48, 0.09, Math.sin(a) * 0.48], [1, 0.8, 1], 12);
    }),
    cilindro(0.42, 0.42, 0.04, mat(C.tierra, { roughness: 1 }), [0, 0.03, 0], undefined, 30),
    ...veces(5, (i) => cilindro(0.045, 0.045, 0.52, mat(i % 2 ? C.madera : C.maderaOscura, { roughness: 1 }), [Math.cos((i / 5) * TAU) * 0.13, 0.18, Math.sin((i / 5) * TAU) * 0.13], [Math.sin((i / 5) * TAU) * -0.9, 0, Math.cos((i / 5) * TAU) * 0.9], 12)),
    ...[[0.13, 0.52, '#f08a3c', -0.05, -0.04], [0.1, 0.38, '#f7b64c', 0.08, 0.05], [0.07, 0.26, '#ffe08a', -0.02, 0.12]].map(([r, h, color, x, z], i) =>
      animada(pieza(new THREE.ConeGeometry(r, h, 14), new THREE.MeshBasicMaterial({ color }), [x, 0.2 + h / 2, z]), (m, t) => {
        m.scale.y = 1 + Math.sin(t * 7 + i * 2) * 0.1;
        m.rotation.z = Math.sin(t * 4 + i) * 0.05;
      })
    )
  ],

  invernadero: () => {
    const marco = mat(C.salvia);
    const vidrio = mat('#d8ebe6', { transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false });
    return [
      caja(1.5, 0.16, 1.1, mat('#b9785a', { roughness: 1 }), [0, 0.08, 0], undefined, 0.016),
      ...enLados((l) => [
        ...enLados((k) => caja(0.05, 1.2, 0.05, marco, [l * 0.72, 0.74, k * 0.52], undefined, 0.01)),
        caja(1.48, 0.05, 0.05, marco, [0, 1.34, l * 0.52], undefined, 0.01),
        caja(0.05, 0.05, 1.06, marco, [l * 0.72, 1.34, 0], undefined, 0.01),
        caja(1.52, 0.03, 0.05, marco, [0, 1.52, l * 0.28], undefined, 0.008),
        caja(1.5, 0.015, 0.68, vidrio, [0, 1.54, l * 0.27], [l * 0.66, 0, 0], 0.004),
        ...enLados((k) => caja(0.045, 0.045, 0.68, marco, [k * 0.73, 1.55, l * 0.27], [l * 0.66, 0, 0], 0.01)),
        caja(0.015, 1.15, 1, vidrio, [l * 0.72, 0.74, 0], undefined, 0.004)
      ]),
      caja(1.56, 0.06, 0.06, marco, [0, 1.76, 0], undefined, 0.012),
      caja(1.42, 1.15, 0.015, vidrio, [0, 0.74, -0.52], undefined, 0.004),
      ...enLados((l) => caja(0.45, 1.15, 0.015, vidrio, [l * 0.48, 0.74, 0.52], undefined, 0.004)),
      ...enLados((l) => caja(0.04, 1.16, 0.05, marco, [l * 0.26, 0.74, 0.52], undefined, 0.008)),
      caja(1.34, 0.04, 0.32, mat(C.maderaClara), [0, 0.62, -0.32], undefined, 0.01),
      ...enLados((l) => caja(0.04, 0.48, 0.28, mat(C.madera), [l * 0.6, 0.38, -0.32], undefined, 0.01)),
      ...veces(5, (i) => [
        cilindro(0.075, 0.055, 0.12, mat(C.terracota), [-0.52 + i * 0.26, 0.7, -0.32], undefined, 18),
        ...veces(6, (k) => bola(0.06, mat(k % 2 ? C.hoja : C.hojaOscura, { roughness: 1 }), [-0.52 + i * 0.26 + Math.cos(k * 1.05) * 0.055, 0.82 + (k % 3) * 0.045, -0.32 + Math.sin(k * 1.05) * 0.055], undefined, 9)),
        ...(i % 2 ? [] : veces(3, (k) => bola(0.025, tela(C.terracotaClara), [-0.52 + i * 0.26 + Math.cos(k * 2.1) * 0.08, 0.9, -0.3 + Math.sin(k * 2.1) * 0.06], undefined, 8)))
      ]),
      ...veces(4, (i) => bola(0.1, mat(i % 2 ? C.hoja : '#7aa36a', { roughness: 1 }), [-0.5 + i * 0.33, 0.22, 0.2], [1, 0.8, 1], 10))
    ];
  },

  tobogan: () => [
    ...enLados((l) => [
      caja(0.05, 1.5, 0.05, mat(C.madera), [l * 0.24, 0.72, -0.74], [0.12, 0, 0], 0.012),
      tubo([[l * 0.24, 1.26, -0.56], [l * 0.24, 1.02, -0.36], [l * 0.24, 0.55, 0.16], [l * 0.24, 0.26, 0.56], [l * 0.24, 0.2, 0.92]], 0.03, brillante(C.mostaza)),
      cilindro(0.02, 0.02, 1, mat(C.madera), [l * 0.24, 0.5, -0.44], undefined, 12),
      cilindro(0.02, 0.02, 0.2, mat(C.madera), [l * 0.24, 0.1, 0.86], undefined, 12)
    ]),
    ...veces(5, (i) => cilindro(0.016, 0.016, 0.46, mat(C.maderaClara), [0, 0.2 + i * 0.2, -0.805 + i * 0.024], [0, 0, Math.PI / 2], 10)),
    caja(0.48, 0.04, 0.3, mat(C.maderaClara), [0, 1.02, -0.53], undefined, 0.01),
    (() => {
      const rampa = new THREE.CatmullRomCurve3([[0, 1.03, -0.4], [0, 0.97, -0.28], [0, 0.5, 0.18], [0, 0.22, 0.56], [0, 0.17, 0.94]].map((p) => new THREE.Vector3(...p)));
      const tramos = veces(14, (i) => {
        const a = rampa.getPointAt(i / 14);
        const b = rampa.getPointAt((i + 1) / 14);
        return [caja(0.46, 0.025, a.distanceTo(b) + 0.02, brillante(C.terracota), [0, (a.y + b.y) / 2, (a.z + b.z) / 2], [Math.atan2(a.y - b.y, b.z - a.z), 0, 0], 0.008)];
      });
      const g = new THREE.Group();
      g.add(...tramos);
      return g;
    })()
  ],

  'cama-elastica': () => [
    cilindro(0.86, 0.86, 0.02, mat('#4a4340', { roughness: 1 }), [0, 0.44, 0], undefined, 48),
    aro(0.94, 0.05, tela(C.azul), [0, 0.45, 0], [Math.PI / 2, 0, 0]),
    ...veces(6, (i) => {
      const a = (i / 6) * TAU;
      return [
        cilindro(0.02, 0.02, 1.7, acero(), [Math.cos(a) * 0.97, 0.85, Math.sin(a) * 0.97], undefined, 12),
        bola(0.035, mat(C.terracota), [Math.cos(a) * 0.97, 1.72, Math.sin(a) * 0.97], undefined, 12)
      ];
    }),
    ...[0.75, 1.05, 1.35, 1.62].map((y) => aro(0.96, 0.006, mat(C.crema), [0, y, 0], [Math.PI / 2, 0, 0])),
    cilindro(0.955, 0.955, 1.16, mat('#f6ead3', { transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }), [0, 1.04, 0], undefined, 40),
    ...veces(3, (i) => caja(0.3, 0.03, 0.08, mat(C.maderaClara), [0, 0.1 + i * 0.12, 1.06 - i * 0.02], undefined, 0.01)),
    ...enLados((l) => cilindro(0.014, 0.014, 0.46, acero(), [l * 0.15, 0.23, 1.04], [-0.1, 0, 0], 10))
  ],

  bicicleta: () => [
    ...enLados((l) => [
      aro(0.27, 0.02, mat(C.carbon), [l * 0.44, 0.29, 0]),
      aro(0.25, 0.008, acero(), [l * 0.44, 0.29, 0]),
      ...veces(6, (i) => cilindro(0.0025, 0.0025, 0.5, acero(), [l * 0.44, 0.29, 0], [0, 0, (i / 6) * Math.PI], 5)),
      cilindro(0.025, 0.025, 0.07, acero(), [l * 0.44, 0.29, 0], [Math.PI / 2, 0, 0], 14)
    ]),
    ...[
      [[-0.44, 0.29, 0], [-0.08, 0.26, 0]], [[-0.08, 0.26, 0], [-0.17, 0.66, 0]], [[-0.44, 0.29, 0], [-0.16, 0.58, 0]], [[-0.08, 0.26, 0], [0.3, 0.64, 0]],
      [[-0.16, 0.58, 0], [0.29, 0.7, 0]], [[0.44, 0.29, 0], [0.3, 0.68, 0]], [[0.3, 0.68, 0], [0.27, 0.8, 0]]
    ].map(([a, b]) => tubo([a, a.map((v, i) => (v + b[i]) / 2), b], 0.018, brillante(C.salvia))),
    cojin(0.24, 0.07, 0.15, C.maderaOscura, [-0.19, 0.7, 0]),
    tubo([[0.14, 0.84, 0.22], [0.26, 0.86, 0.14], [0.28, 0.82, 0], [0.26, 0.86, -0.14], [0.14, 0.84, -0.22]], 0.013, acero()),
    ...enLados((l) => cilindro(0.019, 0.019, 0.1, mat(C.maderaOscura), [0.16, 0.845, l * 0.2], [Math.PI / 2, 0, l * -0.9], 12)),
    cilindro(0.07, 0.07, 0.015, acero(), [-0.08, 0.26, 0.04], [Math.PI / 2, 0, 0], 22),
    ...enLados((l) => [caja(0.02, 0.16, 0.015, acero(), [-0.08 + l * 0.04, 0.26 + l * 0.06, l * 0.06], [0, 0, -l * 0.6], 0.006), caja(0.09, 0.02, 0.06, mat(C.carbon), [-0.08 + l * 0.09, 0.26 + l * 0.125, l * 0.1], undefined, 0.006)]),
    // Cesta con flores
    torno([[0, 0], [0.1, 0], [0.13, 0.16], [0.12, 0.16], [0.09, 0.02], [0, 0.02]], mat('#c9a069', { roughness: 1 }), [0.46, 0.66, 0], 22),
    ...veces(7, (i) => bola(0.045, mat(C.hoja, { roughness: 1 }), [0.46 + Math.cos(i * 0.9) * 0.07, 0.82, Math.sin(i * 0.9) * 0.07], undefined, 9)),
    ...veces(5, (i) => bola(0.032, tela([C.rosa, C.mostaza, C.blanco][i % 3]), [0.46 + Math.cos(i * 1.26) * 0.06, 0.88, Math.sin(i * 1.26) * 0.06], undefined, 9)),
    cilindro(0.01, 0.01, 0.3, acero(), [-0.16, 0.14, 0.09], [-0.5, 0, 0], 8)
  ],

  gnomo: () => [
    torno([[0, 0], [0.15, 0], [0.17, 0.06], [0.13, 0.28], [0.08, 0.36], [0, 0.36]], tela(C.azul), [0, 0.03, 0], 28),
    ...enLados((l) => [
      cojin(0.11, 0.07, 0.17, C.maderaOscura, [l * 0.075, 0.035, 0.07]),
      cilindro(0.04, 0.045, 0.2, tela(C.azul), [l * 0.155, 0.27, 0.03], [-0.4, 0, l * 0.5], 14),
      bola(0.04, mat('#efc4a2'), [l * 0.19, 0.18, 0.075], undefined, 12),
      bola(0.013, mat(C.carbon, { roughness: 0.3 }), [l * 0.04, 0.475, 0.102], undefined, 10)
    ]),
    aro(0.155, 0.014, mat(C.maderaOscura), [0, 0.2, 0], [Math.PI / 2, 0, 0]),
    bola(0.11, mat('#efc4a2'), [0, 0.46, 0], undefined, 20),
    bola(0.03, mat('#e0a284'), [0, 0.45, 0.115], undefined, 12),
    pieza(new THREE.ConeGeometry(0.12, 0.28, 20), tela(C.blanco), [0, 0.32, 0.075], [Math.PI - 0.15, 0, 0]),
    pieza(new THREE.ConeGeometry(0.135, 0.36, 24), tela(C.terracota), [0, 0.69, -0.02], [-0.1, 0, 0]),
    aro(0.118, 0.018, tela(C.terracotaClara), [0, 0.52, 0], [Math.PI / 2 - 0.1, 0, 0])
  ],

  molinillo: () => [
    cilindro(0.014, 0.014, 1, mat(C.maderaClara), [0, 0.5, 0], undefined, 10),
    (() => {
      const aspas = new THREE.Group();
      aspas.position.set(0, 0.98, 0.035);
      veces(8, (i) => {
        const a = (i / 8) * TAU;
        aspas.add(pieza(new THREE.ConeGeometry(0.085, 0.24, 3).scale(1, 1, 0.16), mat([C.terracota, C.mostaza, C.salvia, C.azul][i % 4]), [Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0], [0.25, 0, -a + Math.PI]));
        return [];
      });
      aspas.add(bola(0.03, metal(C.dorado), [0, 0, 0.025], undefined, 12));
      return animada(aspas, (m, t) => {
        m.rotation.z = -t * 1.3;
      });
    })(),
    ...veces(7, (i) => bola(0.06, mat(i % 2 ? C.hoja : C.hojaOscura, { roughness: 1 }), [Math.cos(i * 0.9) * 0.08, 0.04, Math.sin(i * 0.9) * 0.08], [1, 0.8, 1], 9))
  ],

  tumbona: () => [
    ...patas(0.5, 1.2, 0.22, mat(C.madera), 0.028),
    caja(0.64, 0.05, 1.5, mat(C.maderaClara), [0, 0.24, 0]),
    cojin(0.58, 0.09, 0.98, C.crema, [0, 0.31, 0.25]),
    caja(0.64, 0.04, 0.66, mat(C.maderaClara), [0, 0.45, -0.48], [0.75, 0, 0], 0.012),
    cojin(0.58, 0.09, 0.66, C.crema, [0, 0.5, -0.44], [0.75, 0, 0]),
    cojin(0.38, 0.1, 0.18, C.terracotaClara, [0, 0.71, -0.6], [0.75, 0, 0]),
    caja(0.59, 0.02, 0.3, tela(C.salvia), [0, 0.36, 0.52], undefined, 0.008)
  ],

  sombrilla: () => [
    cilindro(0.26, 0.28, 0.08, mat(PIEDRA), [0, 0.04, 0], undefined, 28),
    cilindro(0.022, 0.022, 1.9, mat(C.maderaClara), [0, 0.98, 0], undefined, 12),
    ...veces(8, (i) =>
      pieza(new THREE.ConeGeometry(1.05, 0.38, 4, 1, true, (i * TAU) / 8, TAU / 8), mat(i % 2 ? C.crema : C.terracotaClara, { side: THREE.DoubleSide, roughness: 1 }), [0, 1.8, 0])
    ),
    bola(0.035, mat(C.maderaClara), [0, 2.0, 0], undefined, 12)
  ],

  'mesa-jardin': () => [
    ...veces(6, (i) => caja(1.2, 0.035, 0.11, mat(C.maderaClara), [0, 0.6, -0.31 + i * 0.124], undefined, 0.01)),
    ...enLados((l) => [
      ...enLados((k) => caja(0.05, 0.68, 0.05, mat(C.madera), [l * 0.44, 0.3, k * 0.17], [k * 0.42, 0, 0], 0.012)),
      caja(0.06, 0.05, 0.72, mat(C.madera), [l * 0.44, 0.56, 0], undefined, 0.012)
    ]),
    caja(0.9, 0.04, 0.04, mat(C.madera), [0, 0.3, 0], undefined, 0.012),
    torno([[0, 0], [0.06, 0], [0.075, 0.13], [0.06, 0.2], [0.055, 0.2], [0, 0.03]], mat('#dcebec', { transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }), [0.1, 0.62, 0], 20),
    cilindro(0.062, 0.058, 0.11, mat('#f0c667', { transparent: true, opacity: 0.8 }), [0.1, 0.685, 0], undefined, 20),
    ...enLados((l) => cilindro(0.032, 0.028, 0.09, brillante(C.azul), [-0.16 + l * 0.07, 0.665, l * 0.1], undefined, 16))
  ],

  'silla-jardin': () => [
    ...enLados((l) => [
      cilindro(0.014, 0.014, 0.66, brillante(C.salvia), [l * 0.21, 0.3, 0.02], [0.6, 0, 0], 10),
      cilindro(0.014, 0.014, 1.0, brillante(C.salvia), [l * 0.21, 0.44, -0.02], [-0.5, 0, 0], 10)
    ]),
    ...veces(5, (i) => caja(0.44, 0.02, 0.07, mat(C.maderaClara), [0, 0.43, -0.13 + i * 0.085], undefined, 0.008)),
    ...veces(4, (i) => caja(0.44, 0.07, 0.02, mat(C.maderaClara), [0, 0.56 + i * 0.09, -0.12 - i * 0.047], [-0.5, 0, 0], 0.008))
  ],

  'banco-jardin': () => [
    ...enLados((l) => [
      caja(0.05, 0.42, 0.42, mat(C.metal), [l * 0.6, 0.21, 0], undefined, 0.02),
      caja(0.05, 0.5, 0.05, mat(C.metal), [l * 0.6, 0.64, -0.2], [-0.15, 0, 0], 0.016),
      tubo([[l * 0.6, 0.42, 0.2], [l * 0.6, 0.62, 0.18], [l * 0.6, 0.64, 0], [l * 0.6, 0.62, -0.18]], 0.018, mat(C.metal))
    ]),
    ...veces(4, (i) => caja(1.36, 0.03, 0.09, mat(C.maderaClara), [0, 0.43, -0.15 + i * 0.105], undefined, 0.01)),
    ...veces(3, (i) => caja(1.36, 0.09, 0.03, mat(C.maderaClara), [0, 0.56 + i * 0.125, -0.2 - i * 0.02], [-0.15, 0, 0], 0.01)),
    cojin(0.32, 0.3, 0.11, C.mostaza, [-0.42, 0.6, -0.1], [-0.25, 0.1, 0])
  ],

  barbacoa: () => [
    ...veces(3, (i) => cilindro(0.016, 0.016, 0.62, acero(), [Math.cos((i * TAU) / 3) * 0.2, 0.3, Math.sin((i * TAU) / 3) * 0.2], [-Math.sin((i * TAU) / 3) * 0.24, 0, Math.cos((i * TAU) / 3) * 0.24], 10)),
    torno([[0, 0], [0.18, 0.04], [0.31, 0.18], [0.33, 0.28], [0.3, 0.28], [0.28, 0.2], [0, 0.18]], brillante(C.terracota), [0, 0.52, 0], 34),
    cilindro(0.28, 0.28, 0.02, luz('#ff8a4c', 0.7), [0, 0.74, 0], undefined, 30),
    ...veces(7, (i) => caja(0.012, 0.01, Math.sqrt(0.31 ** 2 - (-0.24 + i * 0.08) ** 2) * 2, mat(C.metal), [-0.24 + i * 0.08, 0.81, 0], undefined, 0.003)),
    aro(0.31, 0.01, mat(C.metal), [0, 0.81, 0], [Math.PI / 2, 0, 0]),
    ...[[-0.1, -0.08], [0.1, 0.07]].map(([x, z]) => cilindro(0.06, 0.06, 0.03, mat('#7d4a2c'), [x, 0.835, z], undefined, 18)),
    ...veces(2, (i) => cojin(0.18, 0.04, 0.04, '#b9603c', [0.07 - i * 0.02, 0.84, -0.1 - i * 0.06], [0, 0.2, 0])),
    bola(0.06, brillante('#8aa455'), [-0.09, 0.84, 0.12], [1, 0.4, 1], 12),
    ...vapor(0, 0.88, 0),
    caja(0.34, 0.03, 0.3, mat(C.maderaClara), [0.52, 0.76, 0], undefined, 0.01),
    caja(0.03, 0.74, 0.03, acero(), [0.66, 0.38, 0], undefined, 0.01)
  ],

  hamaca: () => [
    ...enLados((l) => [
      cilindro(0.045, 0.055, 1.25, mat(C.madera), [l * 1.05, 0.6, 0], [0, 0, -l * 0.22], 14),
      caja(0.1, 0.07, 0.8, mat(C.maderaOscura), [l * 0.92, 0.035, 0], undefined, 0.02)
    ]),
    caja(1.9, 0.06, 0.08, mat(C.maderaOscura), [0, 0.04, 0], undefined, 0.02),
    (() => {
      const red = new THREE.Group();
      const tejido = new THREE.PlaneGeometry(1.7, 0.72, 28, 10);
      const pos = tejido.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        const x = pos.getX(i);
        const z = pos.getY(i) * (1 - 0.55 * (Math.abs(x) / 0.85) ** 3);
        pos.setXYZ(i, x, 0.42 * (x / 0.85) ** 2 + z * z * 0.7, z);
      }
      tejido.computeVertexNormals();
      red.add(pieza(tejido, mat(C.terracotaClara, { side: THREE.DoubleSide, roughness: 1 })));
      enLados((l) => {
        veces(4, (i) => {
          red.add(tubo([[l * 0.84, 0.42, (i - 1.5) * 0.09], [l * 1.0, 0.5, (i - 1.5) * 0.04], [l * 1.16, 0.62, 0]], 0.005, tela(C.crema)));
          return [];
        });
        return [];
      });
      red.add(cojin(0.34, 0.1, 0.36, C.crema, [-0.52, 0.24, 0], [0, 0, -0.42]));
      red.position.y = 0.42;
      return animada(red, (m, t) => {
        m.rotation.x = Math.sin(t * 1.1) * 0.07;
      });
    })()
  ],

  columpio: () => [
    ...enLados((l) => enLados((k) => cilindro(0.035, 0.04, 1.85, mat(C.madera), [l * 0.86, 0.88, k * 0.34], [-k * 0.37, 0, 0], 14))),
    cilindro(0.045, 0.045, 1.95, mat(C.maderaOscura), [0, 1.73, 0], [0, 0, Math.PI / 2], 16),
    (() => {
      const asiento = new THREE.Group();
      asiento.position.y = 1.7;
      asiento.add(
        ...enLados((l) => enLados((k) => cilindro(0.008, 0.008, 1.16, tela(C.crema), [l * 0.52, -0.6, k * 0.16], [k * 0.27, 0, 0], 6))),
        caja(1.14, 0.05, 0.42, mat(C.maderaClara), [0, -1.2, 0]),
        caja(1.14, 0.34, 0.04, mat(C.maderaClara), [0, -0.98, -0.2], [-0.15, 0, 0]),
        cojin(1.06, 0.09, 0.38, C.salvia, [0, -1.14, 0.01]),
        cojin(0.3, 0.28, 0.1, C.mostaza, [-0.34, -0.98, -0.12], [-0.25, 0, 0]),
        cojin(0.3, 0.28, 0.1, C.crema, [0.34, -0.98, -0.12], [-0.25, 0, 0])
      );
      return animada(asiento, (m, t) => {
        m.rotation.x = Math.sin(t * 1.2) * 0.09;
      });
    })()
  ],

  fuente: () => [
    torno([[0, 0], [0.8, 0], [0.84, 0.26], [0.88, 0.3], [0.74, 0.3], [0.72, 0.1], [0, 0.1]], mat(PIEDRA), [0, 0, 0], 44),
    cilindro(0.73, 0.73, 0.01, agua(), [0, 0.22, 0], undefined, 40),
    torno([[0, 0], [0.16, 0], [0.09, 0.12], [0.08, 0.42], [0.12, 0.5], [0.42, 0.6], [0.43, 0.64], [0.36, 0.64], [0.1, 0.55], [0, 0.55]], mat(PIEDRA), [0, 0.1, 0], 36),
    cilindro(0.37, 0.37, 0.01, agua(), [0, 0.71, 0], undefined, 32),
    torno([[0, 0], [0.05, 0], [0.04, 0.2], [0.09, 0.26], [0, 0.28]], mat(PIEDRA), [0, 0.68, 0], 20),
    ...veces(16, (i) =>
      animada(bola(0.022, agua(), [0, 1, 0], [1, 1.5, 1], 8), (m, t) => {
        const f = (t * 0.7 + i / 16) % 1;
        const a = i * 2.4;
        m.position.set(Math.cos(a) * f * 0.55, 0.98 + f * 0.55 - f * f * 1.28, Math.sin(a) * f * 0.55);
      })
    )
  ],

  estanque: () => [
    cilindro(0.82, 0.82, 0.03, mat('#5f8f95'), [0, 0.015, 0], undefined, 40),
    cilindro(0.8, 0.8, 0.012, agua(), [0, 0.05, 0], undefined, 40),
    ...veces(15, (i) => bola(0.13 + (i % 3) * 0.025, mat(i % 2 ? PIEDRA : '#a59c8d'), [Math.cos((i / 15) * TAU) * 0.86, 0.045, Math.sin((i / 15) * TAU) * 0.86], [1.15, 0.6, 1], 10)),
    ...[[0.35, 0.2, 0.15], [-0.3, 0.35, 0.12], [0.1, -0.42, 0.14]].flatMap(([x, z, r], i) => [
      cilindro(r, r, 0.012, mat(C.hoja, { roughness: 0.7 }), [x, 0.065, z], undefined, 20),
      ...(i < 2 ? veces(6, (k) => bola(0.035, tela(C.rosa), [x + Math.cos((k / 6) * TAU) * 0.035, 0.095, z + Math.sin((k / 6) * TAU) * 0.035], [0.7, 1.2, 0.7], 8)) : [])
    ]),
    ...veces(3, (i) =>
      animada(bola(0.05, brillante(i === 1 ? C.blanco : '#e5813e'), [0, 0.04, 0], [2, 0.5, 0.8], 12), (m, t) => {
        const a = t * (0.35 + i * 0.07) + i * 2.1;
        const r = 0.3 + i * 0.14;
        m.position.set(Math.cos(a) * r, 0.046, Math.sin(a) * r);
        m.rotation.y = -a + Math.PI / 2;
      })
    ),
    ...veces(5, (i) => [cilindro(0.008, 0.01, 0.6 + (i % 3) * 0.1, mat(C.hojaOscura), [-0.62 + i * 0.05, 0.3, -0.5 - (i % 2) * 0.05], [0, 0, (i - 2) * 0.05], 6), cilindro(0.022, 0.022, 0.12, mat(C.maderaOscura), [-0.62 + i * 0.05 - (i - 2) * 0.018, 0.62 + (i % 3) * 0.05, -0.5 - (i % 2) * 0.05], undefined, 10)])
  ],

  piscina: () => [
    caja(2.5, 0.16, 1.7, mat('#e4dac8'), [0, 0.08, 0], undefined, 0.05),
    caja(2.16, 0.02, 1.36, mat('#7fc0cc', { roughness: 0.3 }), [0, 0.16, 0], undefined, 0.008),
    caja(2.16, 0.012, 1.36, agua(), [0, 0.175, 0], undefined, 0.004),
    ...veces(5, (i) =>
      animada(caja(0.32, 0.003, 0.014, mat('#e9f6f7'), [0, 0.185, 0], undefined, 0.001), (m, t) => {
        m.position.x = -0.8 + i * 0.4 + Math.sin(t * 0.7 + i) * 0.08;
        m.position.z = -0.45 + ((i * 0.37) % 0.9) + Math.cos(t * 0.5 + i) * 0.04;
      })
    ),
    ...enLados((k) => tubo([[1.02, 0.1, 0.4 + k * 0.13], [1.02, 0.5, 0.4 + k * 0.13], [1.18, 0.52, 0.4 + k * 0.13], [1.2, 0.16, 0.4 + k * 0.13]], 0.016, acero())),
    animada(
      (() => {
        const flotador = new THREE.Group();
        flotador.add(aro(0.2, 0.07, brillante(C.rosa), [0, 0, 0], [Math.PI / 2, 0, 0]));
        veces(5, (i) => {
          flotador.add(bola(0.03, brillante(C.blanco), [Math.cos((i / 5) * TAU) * 0.2, 0.055, Math.sin((i / 5) * TAU) * 0.2], undefined, 8));
          return [];
        });
        return flotador;
      })(),
      (m, t) => {
        m.position.set(-0.45 + Math.sin(t * 0.3) * 0.15, 0.22 + Math.sin(t * 1.3) * 0.01, 0.1 + Math.cos(t * 0.25) * 0.15);
        m.rotation.y = t * 0.15;
      }
    )
  ],

  jacuzzi: () => [
    caja(1.6, 0.56, 1.6, mat(C.maderaClara), [0, 0.28, 0], undefined, 0.07),
    ...veces(11, (i) => enLados((k) => [caja(0.012, 0.5, 0.008, mat(C.madera), [-0.7 + i * 0.14, 0.28, k * 0.8], undefined, 0.002), caja(0.008, 0.5, 0.012, mat(C.madera), [k * 0.8, 0.28, -0.7 + i * 0.14], undefined, 0.002)]).flat()),
    caja(1.66, 0.05, 1.66, brillante(C.blanco), [0, 0.57, 0], undefined, 0.02),
    cilindro(0.66, 0.66, 0.02, mat('#7fc0cc', { roughness: 0.3 }), [0, 0.592, 0], undefined, 40),
    cilindro(0.66, 0.66, 0.012, agua(), [0, 0.606, 0], undefined, 40),
    ...veces(16, (i) =>
      animada(bola(0.03, mat('#f2fbfb', { transparent: true, opacity: 0.85 }), [0, 0.6, 0], undefined, 8), (m, t) => {
        const f = (t * 0.8 + i * 0.31) % 1;
        m.position.set(Math.cos(i * 2.4) * (0.15 + (i % 4) * 0.13), 0.605, Math.sin(i * 2.4) * (0.15 + (i % 4) * 0.13));
        m.scale.setScalar(0.3 + Math.sin(f * Math.PI) * 0.9);
      })
    ),
    ...vapor(-0.2, 0.66, 0),
    ...vapor(0.25, 0.66, 0.1),
    caja(0.6, 0.18, 0.3, mat(C.madera), [0, 0.09, 0.96], undefined, 0.02)
  ],

  arbol: () => [
    tubo([[0, 0, 0], [0.04, 0.4, 0], [-0.02, 0.8, 0.02], [0, 1.15, 0]], 0.09, mat(C.maderaOscura)),
    tubo([[0, 0.7, 0], [0.16, 0.95, 0.04], [0.28, 1.12, 0.06]], 0.045, mat(C.maderaOscura)),
    ...copaDeArbol(1.55, 0.52, 11)
  ],

  limonero: () => [
    ...maceta(0.27, 0.36),
    cilindro(0.032, 0.04, 0.6, mat(C.maderaOscura), [0, 0.6, 0], undefined, 12),
    ...copaDeArbol(1.12, 0.34, 9),
    ...veces(9, (i) => bola(0.045, brillante('#ecc545'), [Math.cos(i * 2.4) * 0.43, 0.98 + (i % 4) * 0.1, Math.sin(i * 2.4) * 0.43], [1, 1.25, 1], 12))
  ],

  arbusto: () => [...veces(8, (i) => bola(0.24 + (i % 3) * 0.03, verde(i), [Math.cos(i * 2.4) * 0.24, 0.24 + (i % 3) * 0.09, Math.sin(i * 2.4) * 0.22], undefined, 14)),
    ...veces(7, (i) => bola(0.03, tela(C.blanco), [Math.cos(i * 1.9) * 0.46, 0.26 + (i % 3) * 0.1, Math.sin(i * 1.9) * 0.44], undefined, 8))],

  rosal: () => [
    caja(0.84, 0.28, 0.36, mat(C.maderaClara), [0, 0.14, 0], undefined, 0.02),
    caja(0.76, 0.02, 0.28, mat(C.tierra), [0, 0.28, 0]),
    ...veces(9, (i) => bola(0.13, verde(i), [-0.32 + (i % 5) * 0.16, 0.38 + (i % 2) * 0.09, ((i % 3) - 1) * 0.07], undefined, 12)),
    ...veces(12, (i) => bola(0.045, tela([C.terracota, C.rosa, C.crema][i % 3]), [-0.36 + (i % 6) * 0.145, 0.46 + (i % 3) * 0.06, 0.05 + ((i % 4) - 1) * 0.07], undefined, 10))
  ],

  parterre: () => [
    ...veces(16, (i) => bola(0.075, mat(i % 2 ? PIEDRA : '#a59c8d'), [Math.cos((i / 16) * TAU) * 0.6, 0.04, Math.sin((i / 16) * TAU) * 0.6], [1, 0.8, 1], 10)),
    cilindro(0.56, 0.58, 0.07, mat(C.tierra), [0, 0.035, 0], undefined, 34),
    ...veces(22, (i) => {
      const r = Math.sqrt(i / 22) * 0.48;
      return flor(Math.cos(i * 2.4) * r, 0.2 + (i % 4) * 0.045, Math.sin(i * 2.4) * r, [C.terracotaClara, C.blanco, C.ciruela, C.mostaza, C.rosa][i % 5], 0.042);
    }),
    ...veces(12, (i) => bola(0.075, verde(i), [Math.cos(i * 2.4) * 0.35, 0.09, Math.sin(i * 2.4) * 0.35], [1, 0.8, 1], 8))
  ],

  huerto: () => [
    caja(1.4, 0.26, 0.8, mat(C.maderaClara), [0, 0.13, 0], undefined, 0.02),
    caja(1.3, 0.02, 0.7, mat(C.tierra), [0, 0.262, 0]),
    ...veces(5, (i) => veces(5, (k) => bola(0.055, mat('#8fb86f', { roughness: 1 }), [-0.52 + i * 0.13 + Math.cos(k * 1.26) * 0.035, 0.3, -0.2 + Math.sin(k * 1.26) * 0.035], [1, 0.8, 1], 8))),
    ...veces(5, (i) => [cilindro(0.02, 0.002, 0.05, brillante('#e08a3f'), [-0.52 + i * 0.13, 0.285, 0.06], undefined, 10), ...veces(3, (k) => cilindro(0.003, 0.004, 0.13, mat(C.hoja), [-0.52 + i * 0.13, 0.36, 0.06], [(k - 1) * 0.3, 0, (k - 1) * 0.35], 5))]),
    ...veces(3, (i) => [
      cilindro(0.01, 0.01, 0.62, mat(C.madera), [0.24 + i * 0.16, 0.56, 0], undefined, 8),
      ...veces(5, (k) => bola(0.065, verde(k), [0.24 + i * 0.16 + (k % 2 ? 0.045 : -0.045), 0.38 + k * 0.09, 0], undefined, 8)),
      ...veces(3, (k) => bola(0.032, brillante(C.terracota), [0.24 + i * 0.16 + (k % 2 ? -0.05 : 0.05), 0.42 + k * 0.13, 0.05], undefined, 10))
    ]),
    caja(0.13, 0.09, 0.01, mat(C.crema), [-0.6, 0.4, 0.3], [0, 0.2, 0.05], 0.003),
    cilindro(0.006, 0.006, 0.18, mat(C.madera), [-0.6, 0.32, 0.295], undefined, 6)
  ],

  farol: () => [
    torno([[0, 0], [0.13, 0], [0.1, 0.05], [0.04, 0.1], [0.032, 0.7], [0.04, 1.3], [0, 1.3]], mat(C.metal), [0, 0, 0], 20),
    caja(0.17, 0.02, 0.17, mat(C.metal), [0, 1.31, 0], undefined, 0.006),
    caja(0.13, 0.2, 0.13, luz('#ffe3a6', 1), [0, 1.42, 0], undefined, 0.01),
    ...enLados((l) => enLados((k) => caja(0.014, 0.21, 0.014, mat(C.metal), [l * 0.075, 1.42, k * 0.075], undefined, 0.004))),
    pieza(new THREE.ConeGeometry(0.16, 0.11, 4), mat(C.metal), [0, 1.585, 0], [0, Math.PI / 4, 0]),
    bola(0.02, mat(C.metal), [0, 1.65, 0], undefined, 10)
  ],

  'postes-luces': () => [
    ...enLados((l) => [cilindro(0.025, 0.03, 1.75, mat(C.madera), [l * 1.1, 0.87, 0], undefined, 12), cilindro(0.17, 0.14, 0.24, mat(C.terracota), [l * 1.1, 0.12, 0], undefined, 24), cilindro(0.15, 0.15, 0.01, mat(C.tierra), [l * 1.1, 0.24, 0], undefined, 22)]),
    tubo([[-1.1, 1.7, 0], [-0.55, 1.45, 0], [0, 1.37, 0], [0.55, 1.45, 0], [1.1, 1.7, 0]], 0.008, mat(C.carbon)),
    ...veces(10, (i) => {
      const x = -0.95 + i * 0.211;
      return [bola(0.042, luz('#ffe3a6', 1), [x, 1.29 + 0.33 * (x / 1.1) ** 2, 0], [1, 1.2, 1], 12)];
    })
  ],

  'casa-pajaros': () => [
    cilindro(0.025, 0.032, 1.15, mat(C.maderaOscura), [0, 0.57, 0], undefined, 12),
    caja(0.3, 0.3, 0.26, mat(C.azul), [0, 1.28, 0], undefined, 0.014),
    ...enLados((l) => caja(0.26, 0.025, 0.34, mat(C.terracota), [l * 0.095, 1.49, 0], [0, 0, -l * 0.75], 0.008)),
    cilindro(0.05, 0.05, 0.01, mat(C.carbon), [0, 1.3, 0.131], [Math.PI / 2, 0, 0], 20),
    cilindro(0.008, 0.008, 0.08, mat(C.madera), [0, 1.21, 0.165], [Math.PI / 2, 0, 0], 8),
    bola(0.05, tela(C.mostaza), [0.09, 1.66, 0.05], [1, 0.95, 1.3], 14),
    bola(0.034, tela(C.mostaza), [0.09, 1.705, 0.1], undefined, 12),
    pieza(new THREE.ConeGeometry(0.01, 0.03, 8), mat(C.terracota), [0.09, 1.703, 0.142], [Math.PI / 2, 0, 0])
  ],

  'caseta-perro': () => [
    caja(0.74, 0.56, 0.72, mat(C.terracotaClara), [0, 0.3, 0], undefined, 0.02),
    ...enLados((l) => caja(0.56, 0.04, 0.84, mat(C.maderaOscura), [l * 0.215, 0.74, 0], [0, 0, -l * 0.72], 0.014)),
    pieza(
      new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.37, 0), new THREE.Vector2(0.37, 0), new THREE.Vector2(0, 0.31)]), { depth: 0.7, bevelEnabled: false }),
      mat(C.terracotaClara),
      [0, 0.57, -0.35]
    ),
    caja(0.3, 0.3, 0.01, mat(C.carbon), [0, 0.2, 0.361], undefined, 0.004),
    cilindro(0.15, 0.15, 0.01, mat(C.carbon), [0, 0.35, 0.361], [Math.PI / 2, 0, 0], 26),
    torno([[0, 0], [0.12, 0], [0.13, 0.06], [0.1, 0.06], [0.09, 0.02], [0, 0.02]], brillante(C.azul), [0.48, 0, 0.4], 22)
  ],

  'macetas-hierbas': () => mover(
    veces(3, (i) => [
      ...maceta(0.13, 0.2).map((m) => {
        m.position.x += (i - 1) * 0.32;
        return m;
      }),
      ...veces(9, (k) => (i === 1
        ? [cilindro(0.004, 0.005, 0.26, mat(C.salviaOscura), [Math.cos(k * 2.4) * 0.05, 0.3, Math.sin(k * 2.4) * 0.05], [Math.sin(k * 2.4) * 0.25, 0, -Math.cos(k * 2.4) * 0.25], 5), bola(0.018, tela(C.ciruela), [Math.cos(k * 2.4) * 0.085, 0.43, Math.sin(k * 2.4) * 0.085], [1, 2, 1], 8)]
        : [bola(0.05, verde(k + i), [(i - 1) * 0.32 + Math.cos(k * 2.4) * 0.07, 0.25 + (k % 3) * 0.05, Math.sin(k * 2.4) * 0.07], undefined, 8)]))
    ]),
    0, 0, 0
  ),

  'silla-colgante': () => [
    cilindro(0.42, 0.44, 0.04, mat(C.metal), [0, 0.02, 0], undefined, 36),
    tubo([[0, 0.03, -0.36], [0, 0.9, -0.5], [0, 1.62, -0.36], [0, 1.78, 0], [0, 1.68, 0.06]], 0.028, mat(C.metal)),
    (() => {
      const nido = new THREE.Group();
      nido.position.set(0, 1.66, 0.06);
      const cesta = new THREE.SphereGeometry(0.46, 26, 18, Math.PI * 1.06, Math.PI * 0.88 * 2 - Math.PI * 0.62, 0.15, 2.6);
      nido.add(pieza(cesta, mat('#cfa671', { side: THREE.DoubleSide, roughness: 1 }), [0, -0.78, 0]));
      veces(6, (i) => {
        const y = -0.36 + i * 0.13;
        nido.add(pieza(new THREE.TorusGeometry(Math.sqrt(0.47 ** 2 - y * y), 0.012, 8, 30, Math.PI * 1.14), mat(C.madera), [0, -0.78 + y, 0], [-Math.PI / 2, 0, -Math.PI * 0.07]));
        return [];
      });
      nido.add(cilindro(0.006, 0.006, 0.32, acero(), [0, -0.16, 0], undefined, 6), cojin(0.6, 0.16, 0.56, C.crema, [0, -1.07, 0.04]), cojin(0.36, 0.32, 0.12, C.salvia, [0, -0.85, -0.18], [-0.25, 0, 0]));
      return animada(nido, (m, t) => {
        m.rotation.y = Math.sin(t * 0.7) * 0.12;
      });
    })()
  ],

  regadera: () => [
    cilindro(0.13, 0.15, 0.24, brillante(C.salvia), [0, 0.12, 0], undefined, 26),
    cilindro(0.02, 0.03, 0.34, brillante(C.salvia), [0.22, 0.2, 0], [0, 0, -0.85], 12),
    cilindro(0.055, 0.03, 0.04, metal(C.dorado), [0.355, 0.315, 0], [0, 0, -0.85], 18),
    tubo([[-0.12, 0.08, 0], [-0.25, 0.18, 0], [-0.16, 0.34, 0], [0.04, 0.3, 0]], 0.014, metal(C.dorado)),
  ]
};
