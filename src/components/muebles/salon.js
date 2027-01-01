import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, cojin, enLados, luz, mat, matPintado, metal, pantallaDeLampara, patas, pieza,
  tela, torno, tubo, veces, TAU
} from '../piezas3D';

export default {
  'sofa-chester': () => {
    const cuero = mat('#9a5a34', { roughness: 0.55 });
    return [
      ...patas(1.5, 0.56, 0.1, mat(C.maderaOscura), 0.03),
      caja(1.7, 0.2, 0.74, cuero, [0, 0.2, 0], undefined, 0.05),
      ...enLados((l) => cojin(0.72, 0.16, 0.62, '#a9683f', [l * 0.37, 0.37, 0.04])),
      caja(1.6, 0.44, 0.14, cuero, [0, 0.5, -0.3], undefined, 0.05),
      cilindro(0.095, 0.095, 1.72, cuero, [0, 0.72, -0.32], [0, 0, Math.PI / 2], 24),
      ...enLados((l) => [
        caja(0.14, 0.34, 0.68, cuero, [l * 0.8, 0.45, 0], undefined, 0.05),
        cilindro(0.095, 0.095, 0.74, cuero, [l * 0.82, 0.62, 0.01], [Math.PI / 2, 0, 0], 24),
        bola(0.03, metal(C.dorado), [l * 0.82, 0.62, 0.38], [1, 1, 0.4], 12)
      ]),
      ...veces(2, (f) => veces(8 - f, (i) => bola(0.014, mat(C.maderaOscura), [-0.63 + f * 0.09 + i * 0.18, 0.62 - f * 0.11, -0.226], [1, 1, 0.5], 8)))
    ];
  },

  'chaise-longue': () => [
    ...patas(1.36, 0.5, 0.16, mat(C.maderaOscura), 0.026),
    cojin(1.56, 0.2, 0.68, C.rosa, [0, 0.27, 0]),
    cojin(0.18, 0.56, 0.68, C.rosa, [-0.74, 0.56, 0], [0, 0, 0.24]),
    cojin(1, 0.3, 0.14, C.rosa, [-0.28, 0.5, -0.29]),
    cilindro(0.085, 0.085, 0.5, tela(C.crema), [-0.55, 0.45, 0.02], [Math.PI / 2, 0, 0], 20),
    caja(0.42, 0.02, 0.72, tela(C.crema), [0.5, 0.37, 0], undefined, 0.01)
  ],

  'reloj-pie': () => [
    caja(0.5, 0.3, 0.34, mat(C.madera), [0, 0.15, 0], undefined, 0.02),
    caja(0.38, 0.9, 0.27, mat(C.madera), [0, 0.74, 0], undefined, 0.016),
    caja(0.28, 0.76, 0.01, mat(C.maderaOscura), [0, 0.74, 0.135], undefined, 0.006),
    caja(0.48, 0.46, 0.32, mat(C.madera), [0, 1.4, 0], undefined, 0.02),
    caja(0.54, 0.05, 0.37, mat(C.maderaOscura), [0, 1.65, 0], undefined, 0.016),
    caja(0.3, 0.1, 0.24, mat(C.madera), [0, 1.71, 0], undefined, 0.04),
    bola(0.035, metal(C.dorado), [0, 1.79, 0], undefined, 12),
    cilindro(0.175, 0.175, 0.012, mat(C.crema), [0, 1.41, 0.163], [Math.PI / 2, 0, 0], 36),
    aro(0.178, 0.011, metal(C.dorado), [0, 1.41, 0.168]),
    ...veces(12, (i) => caja(0.008, 0.026, 0.006, mat(C.carbon), [Math.sin((i / 12) * TAU) * 0.145, 1.41 + Math.cos((i / 12) * TAU) * 0.145, 0.17], [0, 0, -(i / 12) * TAU], 0.002)),
    caja(0.012, 0.09, 0.006, mat(C.carbon), [-0.035, 1.43, 0.174], [0, 0, 1], 0.003),
    caja(0.009, 0.125, 0.006, mat(C.carbon), [0.03, 1.46, 0.176], [0, 0, -0.5], 0.003),
    (() => {
      const pendulo = new THREE.Group();
      pendulo.position.set(0, 1.08, 0.15);
      pendulo.add(cilindro(0.006, 0.006, 0.5, metal(C.dorado), [0, -0.25, 0], undefined, 8), cilindro(0.065, 0.065, 0.014, metal(C.dorado), [0, -0.5, 0], [Math.PI / 2, 0, 0], 28));
      return animada(pendulo, (m, t) => {
        m.rotation.z = Math.sin(t * 2.6) * 0.13;
      });
    })()
  ],

  'mesa-cristal': () => [
    caja(1.1, 0.025, 0.62, mat('#cfe6e8', { transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }), [0, 0.4, 0], undefined, 0.012),
    ...enLados((l) => [
      caja(0.03, 0.03, 0.6, metal(C.dorado), [l * 0.5, 0.37, 0], undefined, 0.008),
      caja(0.03, 0.03, 0.6, metal(C.dorado), [l * 0.5, 0.015, 0], undefined, 0.008),
      ...enLados((k) => caja(0.03, 0.37, 0.03, metal(C.dorado), [l * 0.5, 0.19, k * 0.285], undefined, 0.008))
    ]),
    caja(1, 0.03, 0.56, mat(C.maderaClara), [0, 0.12, 0], undefined, 0.01),
    caja(0.3, 0.05, 0.22, tela(C.terracota), [-0.24, 0.16, 0], [0, 0.2, 0], 0.01),
    caja(0.27, 0.04, 0.2, tela(C.crema), [-0.24, 0.205, 0], [0, 0.05, 0], 0.01),
    torno([[0, 0], [0.06, 0], [0.1, 0.06], [0.06, 0.15], [0.05, 0.16], [0, 0.14]], brillante(C.azul), [0.24, 0.414, 0], 24),
    ...veces(5, (i) => tubo([[0.24, 0.56, 0], [0.24 + Math.cos(i * 1.26) * 0.05, 0.66, Math.sin(i * 1.26) * 0.05], [0.24 + Math.cos(i * 1.26) * 0.11, 0.72, Math.sin(i * 1.26) * 0.11]], 0.008, mat(C.hoja)))
  ],

  'alfombra-sol': () => [
    ...[[0.95, C.mostaza, 0], [0.74, C.crema, 1], [0.6, C.terracotaClara, 2], [0.4, C.crema, 3], [0.28, C.mostaza, 4]].map(([r, color, i]) => cilindro(r, r, 0.022, tela(color), [0, 0.011 + i * 0.003, 0], undefined, 48)),
    ...veces(16, (i) => pieza(new THREE.ConeGeometry(0.13, 0.26, 3).scale(1, 1, 0.08), tela(C.mostaza), [Math.sin((i / 16) * TAU) * 1.02, 0.011, Math.cos((i / 16) * TAU) * 1.02], [Math.PI / 2, 0, -(i / 16) * TAU]))
  ],

  'tele-plana': () => [
    ...patas(1.36, 0.3, 0.14, mat(C.maderaOscura), 0.026),
    caja(1.56, 0.32, 0.42, mat(C.maderaClara), [0, 0.3, 0]),
    ...veces(3, (i) => caja(0.48, 0.24, 0.02, mat(C.madera), [-0.51 + i * 0.51, 0.3, 0.21], undefined, 0.012)),
    caja(1.24, 0.72, 0.045, mat(C.carbon, { roughness: 0.3 }), [0, 0.88, -0.06], undefined, 0.018),
    pieza(
      new THREE.PlaneGeometry(1.18, 0.66),
      matPintado('tele-plana', 512, 286, (c, w, h) => {
        const cielo = c.createLinearGradient(0, 0, 0, h);
        cielo.addColorStop(0, '#f0c08a');
        cielo.addColorStop(1, '#f7e3bd');
        c.fillStyle = cielo;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff3d6';
        c.beginPath();
        c.arc(360, 110, 38, 0, TAU);
        c.fill();
        [['#a7bb95', 180, 30, 0.012], ['#7f9c78', 215, 22, 0.02], ['#5f8468', 248, 12, 0.03]].forEach(([color, y, a, f]) => {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(0, h);
          for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * f + y) * a);
          c.lineTo(w, h);
          c.fill();
        });
      }, { roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.05 }),
      [0, 0.88, -0.035]
    ),
    caja(0.36, 0.02, 0.2, mat(C.carbon), [0, 0.475, -0.04], undefined, 0.008),
    caja(0.05, 0.07, 0.04, mat(C.carbon), [0, 0.51, -0.06]),
    cilindro(0.055, 0.045, 0.09, brillante(C.terracota), [0.66, 0.505, 0], undefined, 18),
    ...veces(5, (i) => bola(0.042, mat(C.hoja, { roughness: 1 }), [0.66 + Math.cos(i * 1.26) * 0.04, 0.59 + (i % 2) * 0.03, Math.sin(i * 1.26) * 0.04], undefined, 10))
  ],

  'sofa-esquinero': () => {
    const base = tela(C.lino);
    return [
      ...enLados((l) => enLados((k) => cilindro(0.03, 0.022, 0.1, mat(C.madera), [l * 0.95, 0.05, k * 0.32 - 0.3], undefined, 12))),
      cilindro(0.03, 0.022, 0.1, mat(C.madera), [0.95, 0.05, 0.62], undefined, 12),
      cojin(2.1, 0.26, 0.85, C.lino, [0, 0.23, -0.3]),
      cojin(0.85, 0.26, 0.85, C.lino, [0.62, 0.23, 0.4]),
      caja(2.1, 0.55, 0.2, base, [0, 0.48, -0.66], undefined, 0.09),
      caja(0.2, 0.42, 0.9, base, [-1.0, 0.36, -0.32], undefined, 0.09),
      caja(0.2, 0.55, 1.55, base, [1.0, 0.48, 0.05], undefined, 0.09),
      ...[-0.56, 0.18].map((x) => cojin(0.72, 0.16, 0.62, C.crema, [x, 0.42, -0.24])),
      cojin(0.66, 0.16, 1.2, C.crema, [0.56 + 0.04, 0.421, 0.14]),
      cojin(0.34, 0.32, 0.13, C.terracota, [-0.7, 0.62, -0.48], [-0.25, 0.2, 0]),
      cojin(0.32, 0.3, 0.13, C.salvia, [0.1, 0.62, -0.48], [-0.25, -0.1, 0]),
      cojin(0.13, 0.32, 0.34, C.mostaza, [0.82, 0.62, 0.4], [0, 0, 0.22]),
      caja(0.5, 0.03, 0.6, tela(C.azul), [0.6, 0.51, 0.55], undefined, 0.014),
      caja(0.5, 0.26, 0.03, tela(C.azul), [0.6, 0.38, 0.84], undefined, 0.014)
    ];
  },

  mecedora: () => [
    ...enLados((l) => [
      tubo([[l * 0.26, 0.09, -0.48], [l * 0.26, 0.03, -0.1], [l * 0.26, 0.04, 0.2], [l * 0.26, 0.12, 0.45]], 0.02, mat(C.maderaOscura)),
      cilindro(0.018, 0.018, 0.4, mat(C.madera), [l * 0.26, 0.23, 0.22], undefined, 10),
      cilindro(0.018, 0.018, 0.4, mat(C.madera), [l * 0.26, 0.23, -0.2], undefined, 10),
      cilindro(0.018, 0.018, 0.24, mat(C.madera), [l * 0.28, 0.54, 0.18], undefined, 10),
      caja(0.05, 0.03, 0.5, mat(C.madera), [l * 0.28, 0.66, 0], undefined, 0.012),
      cilindro(0.02, 0.02, 0.8, mat(C.madera), [l * 0.23, 0.8, -0.3], [-0.25, 0, 0], 12)
    ]),
    caja(0.56, 0.04, 0.5, mat(C.madera), [0, 0.43, 0]),
    cojin(0.5, 0.08, 0.46, C.salvia, [0, 0.48, 0.01]),
    ...veces(5, (i) => cilindro(0.01, 0.01, 0.62, mat(C.maderaClara), [-0.16 + i * 0.08, 0.78, -0.295], [-0.25, 0, 0], 8)),
    caja(0.5, 0.1, 0.04, mat(C.madera), [0, 1.16, -0.4], [-0.25, 0, 0], 0.018),
    cojin(0.36, 0.3, 0.1, C.terracotaClara, [0, 0.68, -0.18], [-0.25, 0, 0])
  ],

  'alfombra-rayas': () => [
    caja(2.4, 0.03, 1.6, tela(C.crema), [0, 0.015, 0], undefined, 0.012),
    ...[C.terracotaClara, C.salvia, C.mostaza, C.azul, C.terracotaClara].map((color, i) => caja(0.2, 0.004, 1.58, tela(color), [-0.92 + i * 0.46, 0.032, 0], undefined, 0.001)),
    ...enLados((l) => veces(16, (i) => caja(0.08, 0.01, 0.025, tela(C.crema), [l * 1.23, 0.01, -0.75 + i * 0.1], undefined, 0.004)))
  ],

  recibidor: () => [
    ...patas(0.96, 0.24, 0.66, mat(C.metal), 0.018),
    caja(1.14, 0.045, 0.34, mat(C.maderaClara), [0, 0.68, 0], undefined, 0.014),
    caja(1, 0.03, 0.28, mat(C.maderaClara), [0, 0.2, 0], undefined, 0.01),
    ...pantallaDeLampara(0.08, 0.13, 0.15, [-0.38, 1.0, 0]),
    torno([[0, 0], [0.06, 0], [0.07, 0.08], [0.02, 0.18], [0, 0.18]], brillante(C.azul), [-0.38, 0.7, 0], 20),
    caja(0.2, 0.26, 0.025, mat(C.madera), [0.02, 0.84, -0.06], [-0.14, 0, 0], 0.01),
    caja(0.15, 0.2, 0.008, tela(C.terracotaClara), [0.02, 0.84, -0.043], [-0.14, 0, 0], 0.002),
    torno([[0, 0], [0.05, 0], [0.1, 0.03], [0.095, 0.035], [0.04, 0.01], [0, 0.01]], brillante(C.crema), [0.34, 0.703, 0.02], 22),
    aro(0.022, 0.005, metal(C.dorado), [0.33, 0.72, 0.03], [Math.PI / 2, 0, 0]),
    ...enLados((l) => caja(0.26, 0.2, 0.24, mat('#c9a069', { roughness: 1 }), [l * 0.24, 0.32, 0], undefined, 0.03))
  ],

  ventilador: () => [
    cilindro(0.2, 0.22, 0.04, brillante(C.salvia), [0, 0.02, 0], undefined, 32),
    cilindro(0.016, 0.02, 0.95, acero(), [0, 0.5, 0], undefined, 14),
    caja(0.13, 0.13, 0.18, brillante(C.salvia), [0, 1.05, -0.06], undefined, 0.05),
    ...[0.26, 0.2, 0.13, 0.07].map((r) => aro(r, 0.005, acero(), [0, 1.05, 0.1 + (0.26 - r) * 0.12])),
    aro(0.265, 0.012, brillante(C.salvia), [0, 1.05, 0.07]),
    ...veces(8, (i) => cilindro(0.004, 0.004, 0.52, acero(), [0, 1.05, 0.108], [0, 0, (i * Math.PI) / 8], 6)),
    (() => {
      const aspas = new THREE.Group();
      aspas.position.set(0, 1.05, 0.06);
      veces(4, (i) => {
        const a = (i * TAU) / 4;
        aspas.add(caja(0.2, 0.1, 0.01, brillante(C.crema), [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0], [0.3, 0, a], 0.004));
        return [];
      });
      return animada(aspas, (m, t) => {
        m.rotation.z = -t * 7;
      });
    })()
  ],

  'arbol-navidad': () => [
    cilindro(0.055, 0.07, 0.25, mat(C.maderaOscura), [0, 0.2, 0], undefined, 14),
    cilindro(0.2, 0.15, 0.2, mat('#c9a069', { roughness: 1 }), [0, 0.1, 0], undefined, 26),
    ...veces(5, (i) => cilindro(0.04 + (4 - i) * 0.035, 0.54 - i * 0.095, 0.42, mat(i % 2 ? '#4f7d52' : '#5b8a5c', { roughness: 1 }), [0, 0.5 + i * 0.27, 0], undefined, 22)),
    ...veces(26, (i) => {
      const f = i / 26;
      const a = i * 2.4;
      const r = 0.5 * (1 - f) + 0.05;
      return [bola(i % 3 ? 0.032 : 0.022, i % 3 === 0 ? luz('#ffe3a6', 1) : brillante([C.terracota, C.mostaza][i % 2]), [Math.cos(a) * r, 0.36 + f * 1.3, Math.sin(a) * r], undefined, 10)];
    }),
    animada(
      pieza(
        new THREE.ExtrudeGeometry(
          new THREE.Shape(veces(10, (i) => [new THREE.Vector2(Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.05 : 0.12), Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.05 : 0.12))])),
          { depth: 0.03, bevelEnabled: false }
        ),
        luz('#ffd77a', 1),
        [0, 1.9, 0]
      ),
      (m, t) => {
        m.rotation.y = Math.sin(t * 0.6) * 0.4;
      }
    ),
    caja(0.24, 0.18, 0.24, tela(C.terracota), [0.42, 0.09, 0.28], [0, 0.4, 0], 0.012),
    caja(0.05, 0.185, 0.245, tela(C.crema), [0.42, 0.09, 0.28], [0, 0.4, 0], 0.006),
    caja(0.2, 0.13, 0.2, tela(C.salvia), [0.14, 0.065, 0.48], [0, -0.3, 0], 0.012),
    caja(0.04, 0.135, 0.205, tela(C.mostaza), [0.14, 0.065, 0.48], [0, -0.3, 0], 0.006)
  ],

  'radio-antigua': () => [
    ...patas(0.44, 0.26, 0.44, mat(C.maderaOscura), 0.022),
    caja(0.6, 0.04, 0.38, mat(C.madera), [0, 0.46, 0], undefined, 0.014),
    caja(0.5, 0.34, 0.24, mat(C.maderaClara), [0, 0.65, 0], undefined, 0.07),
    caja(0.24, 0.24, 0.01, tela(C.lino), [-0.09, 0.65, 0.122], undefined, 0.004),
    ...veces(5, (i) => caja(0.24, 0.008, 0.014, mat(C.madera), [-0.09, 0.57 + i * 0.04, 0.126], undefined, 0.003)),
    cilindro(0.055, 0.055, 0.012, luz('#ffe3a6', 0.6), [0.14, 0.7, 0.122], [Math.PI / 2, 0, 0], 24),
    ...[0.1, 0.18].map((x) => cilindro(0.022, 0.022, 0.03, metal(C.dorado), [x, 0.58, 0.13], [Math.PI / 2, 0, 0], 16)),
    cilindro(0.005, 0.005, 0.34, acero(), [0.2, 0.96, -0.06], [0, 0, -0.35], 8)
  ],

  'mesa-auxiliar': () => [
    cilindro(0.3, 0.3, 0.03, mat('#e9e1d3', { roughness: 0.3 }), [0, 0.5, 0], undefined, 36),
    aro(0.3, 0.012, metal(C.dorado), [0, 0.5, 0], [Math.PI / 2, 0, 0]),
    ...veces(3, (i) => cilindro(0.011, 0.011, 0.52, metal(C.dorado), [Math.cos((i * TAU) / 3) * 0.2, 0.25, Math.sin((i * TAU) / 3) * 0.2], [Math.sin((i * TAU) / 3) * 0.2, 0, -Math.cos((i * TAU) / 3) * 0.2], 10)),
    ...[[C.azul, 0], [C.crema, 0.3]].map(([color, giro], i) => caja(0.2, 0.03, 0.14, tela(color), [-0.06, 0.53 + i * 0.032, 0], [0, giro, 0], 0.006)),
    cilindro(0.035, 0.035, 0.08, brillante(C.crema), [0.13, 0.555, 0.06], undefined, 18),
    animada(bola(0.014, new THREE.MeshBasicMaterial({ color: '#ffce6b' }), [0.13, 0.62, 0.06], [1, 1.9, 1], 10), (m, t) => {
      m.scale.y = 1.9 + Math.sin(t * 9) * 0.25;
    })
  ]
};
