import * as THREE from 'three';
import {
  C, agua, animada, aro, bola, brillante, caja, cilindro, cojin, cristal, enLados, mat, pieza, tela, torno, tubo, veces, TAU
} from '../piezas3D';

const ojos = (x, y, z, r = 0.016) => enLados((l) => bola(r, mat(C.carbon, { roughness: 0.2 }), [l * x, y, z], undefined, 10));

// Cuerpo que sube y baja un poco, como si respirara
const respira = (malla, ritmo = 2) => {
  const alto = malla.scale.y;
  return animada(malla, (m, t) => {
    m.scale.y = alto * (1 + Math.sin(t * ritmo) * 0.018);
  });
};

const ladeando = (piezas, pos, ritmo, angulo) => {
  const grupo = new THREE.Group();
  grupo.position.set(...pos);
  grupo.add(...piezas);
  return animada(grupo, (m, t) => {
    m.rotation.z = Math.sin(t * ritmo) * angulo;
  });
};

export default {
  capibara: () => {
    const pelo = tela('#b07d4f');
    return [
      respira(bola(0.24, pelo, [0, 0.3, -0.1], [0.92, 0.9, 1.45], 24), 1.4),
      bola(0.18, pelo, [0, 0.43, 0.14], [0.95, 1.1, 1.05], 20),
      caja(0.23, 0.23, 0.32, pelo, [0, 0.6, 0.27], undefined, 0.09),
      caja(0.19, 0.15, 0.07, tela('#8f6039'), [0, 0.57, 0.42], undefined, 0.032),
      ...enLados((l) => [
        bola(0.012, mat(C.carbon), [l * 0.04, 0.6, 0.455], undefined, 8),
        bola(0.036, tela('#8f6039'), [l * 0.095, 0.73, 0.17], [1, 1, 0.6], 12),
        bola(0.017, mat(C.carbon, { roughness: 0.2 }), [l * 0.109, 0.655, 0.3], [0.7, 1, 1.1], 10),
        ...enLados((k) => cilindro(0.06, 0.05, 0.22, pelo, [l * 0.12, 0.12, -0.1 + k * 0.19], undefined, 14)),
        ...enLados((k) => bola(0.052, tela('#8f6039'), [l * 0.12, 0.03, -0.08 + k * 0.19], [1, 0.6, 1.25], 12))
      ]),
      // Una mandarina en la cabeza
      bola(0.062, mat('#eb9440', { roughness: 0.6 }), [0, 0.765, 0.24], [1, 0.88, 1], 18),
      bola(0.022, mat(C.hoja), [0.018, 0.82, 0.24], [1.5, 0.35, 0.8], 10)
    ];
  },

  tortuga: () => [
    torno([[0.25, 0.08], [0.245, 0.14], [0.2, 0.22], [0.12, 0.275], [0, 0.295]], mat(C.salviaOscura), [0, 0, 0], 28),
    cilindro(0.245, 0.22, 0.05, mat('#dccb94'), [0, 0.075, 0], undefined, 28),
    aro(0.25, 0.018, mat('#dccb94'), [0, 0.1, 0], [Math.PI / 2, 0, 0]),
    cilindro(0.075, 0.085, 0.02, mat('#a9b98c'), [0, 0.285, 0], undefined, 6),
    ...veces(6, (i) => {
      const a = (i / 6) * TAU;
      return cilindro(0.055, 0.068, 0.02, mat('#a9b98c'), [Math.sin(a) * 0.163, 0.247, Math.cos(a) * 0.163], [Math.cos(a) * 0.62, 0, -Math.sin(a) * 0.62], 6);
    }),
    ladeando(
      [
        bola(0.085, tela('#a3b67e'), [0, 0.02, 0.06], [0.95, 0.95, 1.1], 18),
        cilindro(0.045, 0.05, 0.12, tela('#a3b67e'), [0, -0.03, -0.03], [1.1, 0, 0], 14),
        ...ojos(0.048, 0.045, 0.118, 0.015)
      ],
      [0, 0.17, 0.27], 0.9, 0.12
    ),
    ...enLados((l) => enLados((k) => bola(0.062, tela('#a3b67e'), [l * 0.17, 0.045, k * 0.17], [1, 0.75, 1.15], 14))),
    bola(0.028, tela('#a3b67e'), [0, 0.07, -0.27], [0.7, 0.6, 1.5], 10),
    bola(0.07, mat('#a8c47e', { roughness: 1 }), [0.24, 0.02, 0.36], [1.2, 0.3, 0.9], 9)
  ],

  hamster: () => {
    const rueda = new THREE.Group();
    rueda.position.set(0.17, 0.79, -0.04);
    rueda.add(
      ...enLados((l) => aro(0.13, 0.009, brillante(C.mostaza), [0, 0, l * 0.04])),
      ...veces(14, (i) => caja(0.014, 0.006, 0.08, brillante(C.mostaza), [Math.cos((i / 14) * TAU) * 0.13, Math.sin((i / 14) * TAU) * 0.13, 0], [0, 0, (i / 14) * TAU], 0.002)),
      cilindro(0.005, 0.005, 0.25, brillante(C.mostaza), [0, 0, -0.04], undefined, 6),
      cilindro(0.005, 0.005, 0.25, brillante(C.mostaza), [0, 0, -0.04], [0, 0, Math.PI / 2], 6)
    );
    return [
      ...enLados((l) => enLados((k) => cilindro(0.022, 0.018, 0.5, mat(C.madera), [l * 0.3, 0.25, k * 0.16], undefined, 12))),
      caja(0.74, 0.04, 0.44, mat(C.maderaClara), [0, 0.52, 0], undefined, 0.014),
      caja(0.68, 0.1, 0.38, brillante(C.azul), [0, 0.59, 0], undefined, 0.03),
      caja(0.64, 0.02, 0.34, tela('#e3c48c'), [0, 0.64, 0], undefined, 0.008),
      caja(0.66, 0.4, 0.36, cristal('#e4efec', 0.2), [0, 0.84, 0], undefined, 0.02),
      caja(0.7, 0.04, 0.4, brillante(C.azul), [0, 1.055, 0], undefined, 0.016),
      tubo([[-0.08, 1.075, 0], [-0.05, 1.12, 0], [0.05, 1.12, 0], [0.08, 1.075, 0]], 0.01, brillante(C.crema)),
      animada(rueda, (m, t) => {
        m.rotation.z = -t * 1.6;
      }),
      // El hámster
      respira(bola(0.085, tela('#dca768'), [-0.1, 0.72, 0.04], [0.95, 0.95, 1.1], 18), 4),
      bola(0.055, tela(C.blanco), [-0.1, 0.705, 0.09], [0.95, 1, 0.8], 14),
      bola(0.065, tela('#dca768'), [-0.1, 0.8, 0.08], [1.1, 0.92, 1], 16),
      bola(0.032, tela(C.blanco), [-0.1, 0.785, 0.13], [1.5, 0.9, 0.7], 12),
      bola(0.009, tela(C.terracota), [-0.1, 0.797, 0.153], undefined, 8),
      ...enLados((l) => [
        bola(0.02, tela('#c08b50'), [-0.1 + l * 0.05, 0.858, 0.07], [1, 1, 0.6], 10),
        bola(0.0095, mat(C.carbon, { roughness: 0.2 }), [-0.1 + l * 0.032, 0.815, 0.137], undefined, 8),
        bola(0.016, tela(C.rosa), [-0.1 + l * 0.035, 0.742, 0.135], undefined, 8)
      ]),
      torno([[0, 0], [0.045, 0], [0.055, 0.035], [0.045, 0.035], [0.036, 0.01], [0, 0.01]], brillante(C.terracota), [-0.24, 0.65, 0.1], 18)
    ];
  },

  erizo: () => [
    respira(bola(0.17, tela('#8d6b4e'), [0, 0.18, -0.03], [1, 0.98, 1.15], 20), 2.2),
    ...veces(110, (i) => {
      const y = 1 - ((i + 0.5) / 110) * 1.28;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.4;
      const n = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (n.z > 0.62) return [];
      const pua = pieza(new THREE.ConeGeometry(0.016, 0.075, 5), mat(i % 3 ? '#6f5039' : '#d9c3a0'), [n.x * 0.185, 0.18 + n.y * 0.185, -0.03 + n.z * 0.21]);
      pua.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.setZ(n.z - 0.35).normalize());
      return [pua];
    }),
    bola(0.115, tela('#ecd3ae'), [0, 0.17, 0.13], [1, 0.95, 0.85], 18),
    pieza(new THREE.ConeGeometry(0.055, 0.12, 16), tela('#ecd3ae'), [0, 0.155, 0.245], [Math.PI / 2, 0, 0]),
    bola(0.022, mat(C.carbon, { roughness: 0.3 }), [0, 0.158, 0.31], undefined, 12),
    ...ojos(0.05, 0.205, 0.215, 0.015),
    ...enLados((l) => [
      bola(0.03, tela('#d9b68a'), [l * 0.085, 0.265, 0.13], [1, 1, 0.5], 12),
      ...enLados((k) => bola(0.036, tela('#d9b68a'), [l * 0.085, 0.025, 0.02 + k * 0.1], [0.9, 0.7, 1.3], 12)),
      bola(0.018, tela(C.rosa), [l * 0.075, 0.155, 0.215], [1, 0.7, 0.5], 10)
    ]),
    // Manzana
    bola(0.05, mat(C.terracota, { roughness: 0.5 }), [0.23, 0.05, 0.2], [1, 0.92, 1], 16),
    cilindro(0.005, 0.005, 0.035, mat(C.maderaOscura), [0.23, 0.11, 0.2], [0, 0, 0.3], 6)
  ],

  patito: () => [
    respira(bola(0.16, tela('#f0c552'), [0, 0.2, -0.02], [0.95, 0.88, 1.25], 20), 2.6),
    pieza(new THREE.ConeGeometry(0.07, 0.15, 12), tela('#f0c552'), [0, 0.28, -0.22], [-0.9, 0, 0]),
    ladeando(
      [
        bola(0.112, tela('#f0c552'), [0, 0.06, 0], undefined, 20),
        bola(0.05, mat('#e58a3c', { roughness: 0.5 }), [0, 0.035, 0.115], [1.15, 0.42, 1.1], 14),
        tubo([[0, 0.16, 0], [0.01, 0.2, -0.01], [0.04, 0.215, -0.02]], 0.01, tela('#f0c552')),
        ...ojos(0.052, 0.085, 0.092, 0.016)
      ],
      [0, 0.36, 0.13], 1.6, 0.1
    ),
    ...enLados((l) => [
      bola(0.1, tela('#dfae3c'), [l * 0.135, 0.22, -0.04], [0.35, 0.65, 1.15], 14),
      cilindro(0.013, 0.013, 0.08, mat('#e58a3c'), [l * 0.06, 0.05, 0.02], undefined, 8),
      bola(0.05, mat('#e58a3c'), [l * 0.065, 0.012, 0.055], [0.9, 0.24, 1.25], 12)
    ]),
    caja(0.16, 0.026, 0.03, tela(C.azul), [0, 0.325, 0.2], undefined, 0.012),
    ...enLados((l) => bola(0.03, tela(C.azul), [l * 0.042, 0.325, 0.222], [1.25, 0.9, 0.5], 10))
  ],

  cerdito: () => {
    const piel = tela('#eab3a6');
    return [
      respira(bola(0.21, piel, [0, 0.27, -0.06], [0.95, 0.9, 1.25], 22), 1.7),
      bola(0.155, piel, [0, 0.38, 0.19], [1, 0.95, 0.95], 20),
      cilindro(0.062, 0.066, 0.06, tela('#d98f82'), [0, 0.36, 0.335], [Math.PI / 2, 0, 0], 20),
      ...ojos(0.065, 0.43, 0.313, 0.016),
      ...enLados((l) => [
        bola(0.012, mat('#8d4f46'), [l * 0.022, 0.36, 0.365], [0.8, 1.3, 0.5], 8),
        pieza(new THREE.ConeGeometry(0.055, 0.1, 4).scale(1, 1, 0.45), tela('#d98f82'), [l * 0.1, 0.525, 0.19], [0.45, 0, -l * 0.45]),
        ...enLados((k) => cilindro(0.045, 0.04, 0.14, piel, [l * 0.105, 0.1, -0.07 + k * 0.15], undefined, 14)),
        ...enLados((k) => cilindro(0.042, 0.042, 0.035, tela('#b9776b'), [l * 0.105, 0.018, -0.07 + k * 0.15], undefined, 14))
      ]),
      tubo([[0, 0.32, -0.31], [0.03, 0.36, -0.34], [0.01, 0.39, -0.36], [-0.02, 0.36, -0.37], [0.01, 0.34, -0.4]], 0.012, tela('#d98f82')),
      bola(0.028, tela('#d98f82'), [0, 0.33, -0.31], undefined, 10)
    ];
  },

  pinguino: () => {
    const plumas = tela('#4a5568');
    return [
      respira(bola(0.19, plumas, [0, 0.27, 0], [0.95, 1.3, 0.9], 22), 1.8),
      bola(0.155, tela(C.blanco), [0, 0.255, 0.055], [0.95, 1.3, 0.85], 20),
      ladeando(
        [
          bola(0.135, plumas, [0, 0.05, 0], [1, 0.95, 0.95], 20),
          ...enLados((l) => bola(0.066, tela(C.blanco), [l * 0.045, 0.045, 0.078], [1, 1.1, 0.8], 14)),
          pieza(new THREE.ConeGeometry(0.028, 0.08, 12), mat('#e58a3c', { roughness: 0.5 }), [0, 0.03, 0.155], [Math.PI / 2, 0, 0]),
          ...ojos(0.05, 0.068, 0.122, 0.015)
        ],
        [0, 0.53, 0.01], 1.2, 0.09
      ),
      aro(0.118, 0.032, tela(C.terracota), [0, 0.465, 0.01], [Math.PI / 2, 0, 0]),
      caja(0.065, 0.17, 0.028, tela(C.terracota), [0.075, 0.375, 0.155], [-0.12, 0, 0.12], 0.012),
      ...enLados((l) => [
        bola(0.11, plumas, [l * 0.195, 0.29, 0], [0.25, 1.15, 0.6], 14).rotateZ(l * 0.3),
        bola(0.065, mat('#e58a3c'), [l * 0.08, 0.018, 0.08], [0.95, 0.28, 1.35], 12)
      ])
    ];
  },

  ajolote: () => {
    const nadador = new THREE.Group();
    nadador.add(
      bola(0.055, tela('#eeb3b4'), [0, 0, 0], [0.9, 0.8, 1.7], 16),
      bola(0.068, tela('#eeb3b4'), [0, 0.014, 0.115], [1.15, 0.8, 0.95], 18),
      pieza(new THREE.ConeGeometry(0.045, 0.17, 10).scale(0.5, 1, 1), tela('#eeb3b4'), [0, 0, -0.15], [-Math.PI / 2, 0, 0]),
      ...ojos(0.05, 0.03, 0.16, 0.0095),
      ...enLados((l) => [
        ...veces(3, (i) => tubo([[l * 0.055, 0.03, 0.09], [l * 0.1, 0.05 + i * 0.018, 0.075 - i * 0.012], [l * 0.13, 0.045 + i * 0.032, 0.05 - i * 0.018]], 0.0085, tela('#d4717c'))),
        ...enLados((k) => bola(0.018, tela('#eeb3b4'), [l * 0.055, -0.03, k * 0.055], [1.5, 0.6, 0.8], 8))
      ])
    );
    return [
      ...enLados((l) => enLados((k) => cilindro(0.024, 0.02, 0.5, mat(C.madera), [l * 0.32, 0.25, k * 0.15], undefined, 12))),
      caja(0.8, 0.045, 0.44, mat(C.maderaClara), [0, 0.52, 0], undefined, 0.014),
      caja(0.7, 0.06, 0.34, tela('#e6d3a8'), [0, 0.575, 0], undefined, 0.02),
      caja(0.7, 0.34, 0.34, cristal('#8cc6d1', 0.34), [0, 0.73, 0], undefined, 0.012),
      caja(0.72, 0.44, 0.36, cristal('#dfeeee', 0.18), [0, 0.765, 0], undefined, 0.012),
      ...enLados((l) => caja(0.74, 0.02, 0.02, mat(C.maderaOscura), [0, 0.985, l * 0.18], undefined, 0.006)),
      ...enLados((l) => caja(0.02, 0.02, 0.38, mat(C.maderaOscura), [l * 0.36, 0.985, 0], undefined, 0.006)),
      ...veces(4, (i) => tubo([[-0.27 + i * 0.03, 0.6, -0.08], [-0.26 + i * 0.035, 0.7, -0.07], [-0.285 + i * 0.03, 0.76 + (i % 2) * 0.07, -0.08]], 0.011, mat(i % 2 ? C.hoja : C.hojaOscura))),
      bola(0.06, mat('#a59c8d', { roughness: 1 }), [0.24, 0.61, -0.06], [1.3, 0.8, 1], 12),
      bola(0.035, mat('#b9b0a2', { roughness: 1 }), [0.15, 0.605, -0.09], undefined, 10),
      animada(nadador, (m, t) => {
        m.position.set(0.03 + Math.sin(t * 0.5) * 0.09, 0.73 + Math.sin(t * 1.1) * 0.025, 0.05);
        m.rotation.y = 0.75 + Math.cos(t * 0.5) * 0.3;
      })
    ];
  },

  comedero: () => [
    caja(0.62, 0.014, 0.34, tela(C.crema), [0, 0.007, 0], undefined, 0.006),
    ...enLados((l) => torno([[0, 0], [0.115, 0], [0.13, 0.02], [0.105, 0.085], [0.09, 0.085], [0.08, 0.03], [0, 0.03]], brillante(C.azul), [l * 0.15, 0.012, 0], 30)),
    cilindro(0.086, 0.086, 0.008, agua(), [0.15, 0.08, 0], undefined, 26),
    ...veces(26, (i) => bola(0.014, mat(i % 2 ? '#a9703f' : '#8a5630'), [-0.15 + Math.cos(i * 2.4) * 0.068 * Math.sqrt(i / 26), 0.085 - (i / 26) * 0.012, Math.sin(i * 2.4) * 0.068 * Math.sqrt(i / 26)], undefined, 7)),
    ...enLados((l) => bola(0.011, tela(C.blanco), [-0.15 + l * 0.02, 0.055, 0.122], undefined, 8)),
    cilindro(0.007, 0.007, 0.04, tela(C.blanco), [-0.15, 0.055, 0.122], [0, 0, Math.PI / 2], 8)
  ],

  'juguetes-mascota': () => [
    caja(0.46, 0.2, 0.32, mat(C.maderaClara), [0, 0.1, 0], undefined, 0.02),
    caja(0.41, 0.02, 0.27, mat(C.maderaOscura), [0, 0.195, 0], undefined, 0.006),
    bola(0.075, tela(C.terracota), [-0.12, 0.225, 0.02], undefined, 18),
    aro(0.0755, 0.006, mat(C.crema), [-0.12, 0.225, 0.02], [0.5, 0.4, 0]),
    bola(0.07, tela(C.azul), [0.03, 0.225, -0.05], undefined, 18),
    ...[[0, 0.5], [1, 0.2], [2, -0.4]].map(([x, y]) => aro(0.0705, 0.005, tela('#a9c6cf'), [0.03, 0.225, -0.05], [x, y, 0])),
    cilindro(0.018, 0.018, 0.16, tela(C.blanco), [0.13, 0.245, 0.04], [0, 0.4, Math.PI / 2 - 0.4], 10),
    ...enLados((l) => enLados((k) => bola(0.026, tela(C.blanco), [0.13 + l * 0.075, 0.245 + l * 0.032 + k * 0.018, 0.04 - l * 0.03], undefined, 10))),
    // Ratoncito de tela y una pelota fuera
    bola(0.05, tela('#a59c8d'), [0.1, 0.04, 0.27], [1.5, 0.8, 0.85], 14),
    ...enLados((l) => bola(0.02, tela(C.rosa), [0.14, 0.085, 0.27 + l * 0.028], [0.5, 1, 1], 10)),
    tubo([[0.03, 0.035, 0.27], [-0.03, 0.02, 0.3], [-0.08, 0.02, 0.27]], 0.006, tela(C.rosa)),
    bola(0.055, tela(C.mostaza), [-0.2, 0.055, 0.26], undefined, 16)
  ],

  'tunel-gato': () => [
    ...veces(7, (i) => aro(0.24, 0.018, tela(i % 2 ? C.crema : C.terracota), [-0.54 + i * 0.18, 0.25, 0], [0, Math.PI / 2, 0])),
    pieza(new THREE.CylinderGeometry(0.235, 0.235, 1.08, 30, 1, true), mat(C.terracotaClara, { roughness: 1, side: THREE.DoubleSide }), [0, 0.25, 0], [0, 0, Math.PI / 2]),
    cojin(1, 0.04, 0.26, C.crema, [0, 0.05, 0]),
    cilindro(0.003, 0.003, 0.14, mat(C.maderaOscura), [0.56, 0.41, 0], undefined, 6),
    bola(0.032, tela(C.mostaza), [0.56, 0.33, 0], undefined, 14)
  ]
};
