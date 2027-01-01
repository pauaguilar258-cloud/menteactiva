import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, cojin, cristal, enLados, luz, mat, metal, pieza, tela, tirador, torno, tubo,
  veces, TAU
} from '../piezas3D';

const maquina = (color, ropa, velocidad, extra) => {
  const tambor = new THREE.Group();
  tambor.position.set(0, 0.4, 0.262);
  ropa.forEach((c, i) => {
    const a = (i / ropa.length) * TAU;
    tambor.add(bola(0.075, tela(c), [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], [1.1, 0.9, 0.3], 12));
  });
  return [
    caja(0.8, 0.8, 0.56, brillante(color), [0, 0.42, -0.01], undefined, 0.035),
    caja(0.8, 0.012, 0.01, mat(C.lino), [0, 0.68, 0.272], undefined, 0.002),
    aro(0.22, 0.03, acero(), [0, 0.4, 0.275]),
    cilindro(0.2, 0.2, 0.01, mat('#4b4541'), [0, 0.4, 0.272], [Math.PI / 2, 0, 0], 32),
    animada(tambor, (m, t) => {
      m.rotation.z = -t * velocidad;
    }),
    cilindro(0.195, 0.195, 0.012, cristal('#cfe6e8', 0.3), [0, 0.4, 0.295], [Math.PI / 2, 0, 0], 32),
    cilindro(0.04, 0.045, 0.03, acero(), [0.08, 0.75, 0.28], [Math.PI / 2, 0, 0], 20),
    caja(0.12, 0.035, 0.008, luz('#a9d6c6', 0.35), [0.26, 0.75, 0.273], undefined, 0.003),
    ...extra
  ];
};

export default {
  'mueble-colada': () => [
    caja(1.2, 0.86, 0.56, mat(C.crema), [0, 0.45, 0], undefined, 0.014),
    caja(1.24, 0.05, 0.6, mat(C.maderaClara), [0, 0.9, 0], undefined, 0.012),
    ...veces(3, (i) => [
      caja(0.36, 0.6, 0.02, mat('#6f5a47'), [-0.39 + i * 0.39, 0.5, 0.275], undefined, 0.006),
      caja(0.32, 0.5, 0.06, tela([C.salvia, C.terracotaClara, C.azul][i]), [-0.39 + i * 0.39, 0.46, 0.27], undefined, 0.03),
      cojin(0.26, 0.1, 0.06, [C.blanco, C.mostaza, C.rosa][i], [-0.39 + i * 0.39, 0.74, 0.27])
    ]),
    cilindro(0.07, 0.07, 0.2, mat(C.azul, { roughness: 0.4 }), [-0.42, 1.02, 0], undefined, 20),
    cilindro(0.04, 0.04, 0.04, mat(C.blanco), [-0.42, 1.14, 0], undefined, 16),
    ...veces(3, (i) => cojin(0.32, 0.06, 0.26, [C.rosa, C.blanco, C.mostaza][i], [0.3, 0.955 + i * 0.058, 0]))
  ],

  'armario-escobas': () => [
    caja(0.62, 1.8, 0.4, mat(C.azul), [0, 0.92, 0], undefined, 0.014),
    caja(0.66, 0.04, 0.44, mat(C.crema), [0, 1.84, 0], undefined, 0.012),
    caja(0.28, 1.66, 0.02, mat(C.azul, { roughness: 0.6 }), [-0.15, 0.94, 0.205], undefined, 0.008),
    bola(0.016, metal(C.dorado), [-0.04, 0.95, 0.222], undefined, 12),
    caja(0.28, 1.66, 0.02, mat('#57717d'), [0.15, 0.94, 0.196], undefined, 0.006),
    cilindro(0.012, 0.012, 1.3, mat(C.maderaClara), [0.1, 1, 0.22], undefined, 10),
    caja(0.13, 0.17, 0.05, mat('#d9b56a', { roughness: 1 }), [0.1, 0.26, 0.225], undefined, 0.016),
    cilindro(0.012, 0.012, 1.2, mat(C.maderaClara), [0.22, 0.96, 0.22], undefined, 10),
    caja(0.1, 0.03, 0.06, mat(C.terracota), [0.22, 0.34, 0.225], undefined, 0.01),
    caja(0.1, 0.1, 0.05, tela(C.blanco), [0.22, 0.28, 0.225], undefined, 0.02)
  ],

  lavadora: () => maquina(C.blanco, [C.terracota, C.azul, C.mostaza, C.crema], 2.2, [
    caja(0.24, 0.08, 0.012, mat(C.lino), [-0.24, 0.75, 0.272], undefined, 0.006),
    caja(0.14, 0.2, 0.1, brillante(C.azul), [-0.22, 0.92, -0.05], undefined, 0.02),
    cilindro(0.035, 0.035, 0.04, brillante(C.mostaza), [-0.22, 1.04, -0.05], undefined, 16)
  ]),

  secadora: () => maquina('#dfe5dc', [C.crema, C.rosa, C.salvia], 1.3, [
    ...veces(3, (i) => caja(0.34, 0.07, 0.26, tela([C.salvia, C.crema, C.terracotaClara][i]), [0.08, 0.86 + i * 0.072, -0.02], undefined, 0.032))
  ]),

  tendedero: () => [
    ...enLados((l) => enLados((k) => cilindro(0.013, 0.013, 1.0, acero(), [l * 0.62, 0.42, k * 0.02], [k * 0.52, 0, 0], 10))),
    ...enLados((k) => cilindro(0.012, 0.012, 1.26, acero(), [0, 0.85, k * 0.24], [0, 0, Math.PI / 2], 10)),
    ...veces(5, (i) => cilindro(0.004, 0.004, 1.26, acero(), [0, 0.85, -0.16 + i * 0.08], [0, 0, Math.PI / 2], 6)),
    ...enLados((l) => cilindro(0.012, 0.012, 0.5, acero(), [l * 0.62, 0.85, 0], [Math.PI / 2, 0, 0], 10)),
    ...[[-0.4, 0.34, 0.42, C.terracotaClara, 0.16], [-0.02, 0.26, 0.5, C.azul, 0.16], [0.36, 0.38, 0.36, C.crema, 0.16], [-0.22, 0.3, 0.38, C.mostaza, -0.16], [0.2, 0.34, 0.46, C.salvia, -0.16]].map(([x, w, h, color, z], i) =>
      animada(caja(w, h, 0.016, tela(color), [x, 0.85 - h / 2, z], undefined, 0.007), (m, t) => {
        m.rotation.x = Math.sin(t * 1.2 + i) * 0.03;
      })
    )
  ],

  'tabla-planchar': () => [
    ...enLados((l) => cilindro(0.014, 0.014, 0.95, acero(), [0, 0.37, l * 0.08], [0, 0, l * 0.85], 10)),
    ...enLados((l) => cilindro(0.014, 0.014, 0.36, acero(), [l * 0.35, 0.045, 0], [Math.PI / 2, 0, 0], 10)),
    caja(1.15, 0.035, 0.36, tela(C.azul), [0, 0.72, 0], undefined, 0.016),
    cilindro(0.18, 0.18, 0.035, tela(C.azul), [0.56, 0.72, 0], undefined, 28),
    caja(0.24, 0.02, 0.12, acero(), [-0.24, 0.75, 0], undefined, 0.01),
    caja(0.2, 0.06, 0.1, brillante(C.terracota), [-0.25, 0.79, 0], undefined, 0.028),
    tubo([[-0.33, 0.8, 0], [-0.32, 0.88, 0], [-0.2, 0.88, 0], [-0.17, 0.8, 0]], 0.015, mat(C.carbon)),
    caja(0.32, 0.02, 0.26, tela(C.crema), [0.26, 0.748, 0], [0, 0.15, 0], 0.008)
  ],

  'estante-limpieza': () => [
    ...enLados((l) => caja(0.04, 1.2, 0.32, mat(C.maderaClara), [l * 0.4, 0.6, 0], undefined, 0.012)),
    ...[0.08, 0.46, 0.84, 1.18].map((y) => caja(0.8, 0.03, 0.32, mat(C.maderaClara), [0, y, 0], undefined, 0.01)),
    ...veces(4, (i) => [
      cilindro(0.045, 0.05, 0.18, brillante([C.azul, C.terracota, C.salvia, C.mostaza][i]), [-0.24 + i * 0.16, 0.95, 0], undefined, 16),
      cilindro(0.018, 0.022, 0.05, mat(C.crema), [-0.24 + i * 0.16, 1.065, 0], undefined, 12)
    ]),
    ...veces(3, (i) => caja(0.28, 0.07, 0.22, tela([C.crema, C.rosa, C.azul][i]), [-0.18, 0.515 + i * 0.072, 0], undefined, 0.03)),
    caja(0.3, 0.2, 0.24, mat('#c9a069', { roughness: 1 }), [0.19, 0.58, 0], undefined, 0.03),
    caja(0.6, 0.24, 0.26, mat('#c9a069', { roughness: 1 }), [0, 0.22, 0], undefined, 0.035),
    tirador(0, 0.26, 0.14, 0.14)
  ],

  fregona: () => [
    cilindro(0.17, 0.13, 0.26, brillante(C.azul), [0, 0.13, 0], undefined, 28),
    cilindro(0.155, 0.155, 0.01, mat('#cfe3e8', { roughness: 0.2 }), [0, 0.225, 0], undefined, 28),
    pieza(new THREE.TorusGeometry(0.165, 0.008, 8, 24, Math.PI), acero(), [0, 0.26, 0], [0.35, 0, 0]),
    cilindro(0.013, 0.013, 1.15, mat(C.maderaClara), [0.06, 0.72, 0], [0, 0, -0.1], 12),
    ...veces(8, (i) => cojin(0.03, 0.16, 0.03, C.crema, [Math.cos((i / 8) * TAU) * 0.05, 0.2, Math.sin((i / 8) * TAU) * 0.05])),
    torno([[0, 0], [0.05, 0], [0.04, 0.05], [0.02, 0.07], [0, 0.07]], brillante(C.terracota), [0.006, 0.25, 0], 16)
  ],

  'cesto-lavanderia': () => [
    caja(0.6, 0.34, 0.42, brillante(C.rosa), [0, 0.18, 0], undefined, 0.05),
    caja(0.66, 0.04, 0.48, brillante(C.rosa), [0, 0.35, 0], undefined, 0.018),
    ...veces(5, (i) => caja(0.05, 0.16, 0.006, mat('#c98f84'), [-0.2 + i * 0.1, 0.18, 0.212], undefined, 0.002)),
    ...[[-0.15, 0.06, C.azul], [0.1, -0.05, C.crema], [0.17, 0.08, C.mostaza], [-0.04, -0.08, C.salvia]].map(([x, z, color]) => bola(0.13, tela(color), [x, 0.38, z], [1.1, 0.6, 0.9], 14))
  ]
};
