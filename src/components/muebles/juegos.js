import * as THREE from 'three';
import {
  C, acero, animada, aro, bola, brillante, caja, cilindro, cristal, cuadroColgado, enLados, luz, mat, matPintado, metal, patas, pieza,
  silla, tela, torno, tubo, veces, TAU
} from '../piezas3D';

const BOLAS = [C.terracota, C.mostaza, C.azul, C.ciruela, C.hoja, '#d98a4a', C.carbon];

export default {
  pinball: () => [
    ...enLados((l) => enLados((k) => caja(0.05, 0.62 + (k < 0 ? 0.06 : 0), 0.05, acero(), [l * 0.28, 0.32, k * 0.5], undefined, 0.01))),
    caja(0.68, 0.2, 1.24, mat(C.ciruela), [0, 0.74, 0], [0.07, 0, 0], 0.016),
    caja(0.6, 0.01, 1.14, mat('#3f5a72', { roughness: 0.35 }), [0, 0.845, 0], [0.07, 0, 0], 0.004),
    ...[[-0.14, -0.28, C.terracota], [0.14, -0.28, C.mostaza], [0, -0.08, C.salvia]].flatMap(([x, z, color]) => [
      cilindro(0.055, 0.06, 0.05, brillante(color), [x, 0.875 - z * 0.07, z], [0.07, 0, 0], 22),
      cilindro(0.03, 0.03, 0.02, luz('#ffe3a6', 0.8), [x, 0.91 - z * 0.07, z], [0.07, 0, 0], 18)
    ]),
    ...enLados((l) => [
      caja(0.14, 0.025, 0.03, mat(C.crema), [l * 0.1, 0.83, 0.38], [0, l * 0.45, 0], 0.01),
      caja(0.02, 0.05, 0.42, brillante(C.terracota), [l * 0.24, 0.862, 0.14], [0.07, 0, 0], 0.008),
      cilindro(0.02, 0.02, 0.03, brillante(C.mostaza), [l * 0.35, 0.72, 0.5], [0, 0, Math.PI / 2], 14)
    ]),
    bola(0.02, acero(), [0.06, 0.86, 0.18], undefined, 14),
    caja(0.72, 0.62, 0.16, mat(C.ciruela), [0, 1.18, -0.58], undefined, 0.016),
    pieza(
      new THREE.PlaneGeometry(0.62, 0.5),
      matPintado('pinball', 248, 200, (c, w, h) => {
        c.fillStyle = '#2f3f5c';
        c.fillRect(0, 0, w, h);
        [[40, 46, 26, '#e0ac4b'], [205, 60, 18, '#c4694a'], [190, 158, 30, '#93a883']].forEach(([x, y, r, color]) => {
          c.fillStyle = color;
          c.beginPath();
          c.arc(x, y, r, 0, TAU);
          c.fill();
        });
        c.fillStyle = '#fbf4e4';
        for (let i = 0; i < 26; i += 1) c.fillRect((i * 67) % w, (i * 43) % h, 3, 3);
        c.fillStyle = '#e6b5a8';
        c.beginPath();
        c.moveTo(124, 36);
        c.quadraticCurveTo(160, 84, 142, 138);
        c.lineTo(106, 138);
        c.quadraticCurveTo(88, 84, 124, 36);
        c.fill();
        c.fillStyle = '#7ea3b0';
        c.beginPath();
        c.arc(124, 86, 12, 0, TAU);
        c.fill();
        c.fillStyle = '#e0ac4b';
        c.beginPath();
        c.moveTo(110, 140);
        c.lineTo(138, 140);
        c.lineTo(124, 176);
        c.fill();
      }, { roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.06 }),
      [0, 1.19, -0.498]
    )
  ],

  'aire-hockey': () => [
    caja(0.96, 0.2, 1.74, brillante(C.azul), [0, 0.72, 0], undefined, 0.05),
    caja(0.84, 0.01, 1.6, mat(C.blanco, { roughness: 0.3 }), [0, 0.825, 0], undefined, 0.004),
    ...enLados((l) => [
      caja(0.05, 0.05, 1.68, mat(C.crema), [l * 0.44, 0.84, 0], undefined, 0.016),
      caja(0.84, 0.05, 0.05, mat(C.crema), [0, 0.84, l * 0.82], undefined, 0.016),
      caja(0.3, 0.03, 0.06, mat(C.carbon), [0, 0.845, l * 0.82], undefined, 0.008),
      caja(0.66, 0.6, 0.16, mat('#57717d'), [0, 0.32, l * 0.6], undefined, 0.03),
      cilindro(0.065, 0.07, 0.03, brillante(l < 0 ? C.terracota : C.mostaza), [l * 0.12, 0.845, l * 0.5], undefined, 26),
      cilindro(0.024, 0.03, 0.06, brillante(l < 0 ? C.terracota : C.mostaza), [l * 0.12, 0.885, l * 0.5], undefined, 18)
    ]),
    caja(0.84, 0.004, 0.02, mat(C.terracota), [0, 0.832, 0], undefined, 0.001),
    aro(0.15, 0.006, mat(C.terracota), [0, 0.831, 0], [Math.PI / 2, 0, 0]),
    animada(cilindro(0.04, 0.04, 0.012, mat(C.carbon), [0, 0.84, 0], undefined, 22), (m, t) => {
      m.position.x = Math.sin(t * 1.9) * 0.26;
      m.position.z = Math.sin(t * 1.3) * 0.36;
    })
  ],

  'puf-pera': () => [
    torno([[0, 0.02], [0.36, 0], [0.45, 0.1], [0.43, 0.26], [0.3, 0.5], [0.16, 0.66], [0.05, 0.72], [0, 0.72]], tela(C.terracota), [0, 0, 0], 36),
    bola(0.3, tela(C.terracota), [0, 0.3, 0.16], [1.1, 0.42, 0.9], 24),
    ...veces(6, (i) => {
      const a = (i / 6) * TAU;
      return tubo([[0.455, 0.1], [0.436, 0.26], [0.305, 0.5], [0.165, 0.66], [0.04, 0.725]].map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r]), 0.006, tela(C.terracotaClara));
    }),
    aro(0.04, 0.012, tela(C.terracotaClara), [0, 0.755, 0])
  ],

  'mesa-cartas': () => [
    cilindro(0.56, 0.56, 0.05, mat(C.madera), [0, 0.72, 0], undefined, 8),
    cilindro(0.5, 0.5, 0.012, tela('#56805f'), [0, 0.75, 0], undefined, 8),
    torno([[0, 0], [0.26, 0], [0.24, 0.04], [0.06, 0.1], [0.05, 0.5], [0.13, 0.69], [0, 0.69]], mat(C.madera), [0, 0, 0], 28),
    ...veces(5, (i) => caja(0.085, 0.003, 0.12, mat(i % 2 ? C.blanco : C.crema), [-0.12 + i * 0.06, 0.759 + i * 0.002, 0.24], [0, 0.35 - i * 0.17, 0], 0.001)),
    ...veces(3, (i) => caja(0.085, 0.003, 0.12, mat(C.terracota), [-0.1 + i * 0.1, 0.759, -0.04], undefined, 0.001)),
    caja(0.085, 0.04, 0.12, mat(C.terracota), [-0.28, 0.777, -0.06], undefined, 0.006),
    ...[[0.28, -0.05, C.mostaza, 5], [0.34, 0.06, C.azul, 3], [0.24, 0.08, C.terracota, 4]].flatMap(([x, z, color, n]) => veces(n, (i) => cilindro(0.032, 0.032, 0.012, mat(i % 2 ? C.crema : color), [x, 0.763 + i * 0.0125, z], undefined, 20)))
  ],

  billar: () => [
    ...enLados((l) => enLados((k) => torno([[0, 0], [0.06, 0], [0.05, 0.1], [0.085, 0.35], [0.09, 0.52], [0, 0.52]], mat(C.maderaOscura), [l * 0.8, 0, k * 0.38], 18))),
    caja(1.95, 0.18, 1.1, mat(C.madera), [0, 0.6, 0], undefined, 0.04),
    caja(1.74, 0.02, 0.9, tela('#5d8a68'), [0, 0.695, 0], undefined, 0.004),
    ...enLados((k) => caja(1.95, 0.07, 0.11, mat(C.maderaOscura), [0, 0.715, k * 0.495], undefined, 0.02)),
    ...enLados((l) => caja(0.11, 0.07, 1.1, mat(C.maderaOscura), [l * 0.92, 0.715, 0], undefined, 0.02)),
    ...[-0.85, 0, 0.85].flatMap((x) => enLados((k) => cilindro(0.055, 0.055, 0.075, mat(C.carbon), [x, 0.716, k * 0.43], undefined, 18))),
    ...veces(4, (f) => veces(f + 1, (i) => bola(0.03, brillante(BOLAS[(f * 2 + i) % BOLAS.length]), [0.35 + f * 0.054, 0.735, (i - f / 2) * 0.062], undefined, 14))),
    bola(0.03, brillante(C.blanco), [-0.45, 0.735, 0.04], undefined, 14),
    cilindro(0.007, 0.013, 1.15, mat(C.maderaClara), [-0.95, 0.77, 0.14], [0, -0.18, Math.PI / 2 - 0.02], 10)
  ],

  futbolin: () => [
    ...enLados((l) => enLados((k) => caja(0.09, 0.62, 0.09, mat(C.maderaOscura), [l * 0.56, 0.31, k * 0.28], undefined, 0.02))),
    ...enLados((k) => caja(1.32, 0.3, 0.05, mat(C.madera), [0, 0.73, k * 0.36], undefined, 0.016)),
    ...enLados((l) => caja(0.05, 0.3, 0.72, mat(C.madera), [l * 0.64, 0.73, 0], undefined, 0.016)),
    caja(1.26, 0.03, 0.7, tela('#6f9a68'), [0, 0.64, 0], undefined, 0.006),
    caja(0.012, 0.003, 0.68, mat(C.blanco), [0, 0.657, 0], undefined, 0.001),
    aro(0.11, 0.005, mat(C.blanco), [0, 0.657, 0], [Math.PI / 2, 0, 0]),
    ...veces(6, (i) => {
      const x = -0.5 + i * 0.2;
      const jugadores = [1, 3, 4, 4, 3, 1][i];
      const lado = i % 2 ? 1 : -1;
      return [
        cilindro(0.01, 0.01, 1.05, acero(), [x, 0.82, lado * 0.1], [Math.PI / 2, 0, 0], 10),
        cilindro(0.024, 0.024, 0.12, mat(C.carbon), [x, 0.82, lado * 0.6], [Math.PI / 2, 0, 0], 14),
        ...veces(jugadores, (j) => {
          const z = (j - (jugadores - 1) / 2) * 0.16;
          const color = i % 2 ? C.azul : C.terracota;
          return [caja(0.03, 0.12, 0.05, brillante(color), [x, 0.77, z], undefined, 0.01), bola(0.022, mat('#e3b98f'), [x, 0.855, z], undefined, 10)];
        })
      ];
    }),
    bola(0.02, brillante(C.blanco), [0.08, 0.675, 0.06], undefined, 12)
  ],

  arcade: () => [
    caja(0.72, 0.72, 0.66, mat(C.ciruela), [0, 0.38, 0], undefined, 0.02),
    ...enLados((l) => caja(0.04, 1.65, 0.7, mat(C.mostaza), [l * 0.37, 0.84, -0.02], undefined, 0.016)),
    caja(0.7, 0.9, 0.4, mat(C.ciruela), [0, 1.18, -0.14], undefined, 0.02),
    caja(0.7, 0.05, 0.34, mat(C.carbon), [0, 0.78, 0.17], [0.16, 0, 0], 0.012),
    caja(0.58, 0.48, 0.03, mat(C.carbon, { roughness: 0.3 }), [0, 1.1, 0.075], [-0.16, 0, 0], 0.012),
    pieza(
      new THREE.PlaneGeometry(0.5, 0.4),
      matPintado('arcade', 200, 160, (c, w, h) => {
        c.fillStyle = '#2b2a45';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ffe3a6';
        [[20, 20], [60, 34], [150, 22], [180, 60], [110, 14], [36, 70]].forEach(([x, y]) => c.fillRect(x, y, 4, 4));
        const dibujo = ['00100100', '01111110', '11011011', '11111111', '10111101', '01000010'];
        [[34, '#93c08a'], [84, '#e88f6f'], [134, '#93c08a']].forEach(([x, color]) => {
          c.fillStyle = color;
          dibujo.forEach((fila, f) => [...fila].forEach((p, i) => p === '1' && c.fillRect(x + i * 4, 48 + f * 4, 4, 4)));
        });
        c.fillStyle = '#a9c9d3';
        c.fillRect(88, 134, 26, 8);
        c.fillRect(98, 127, 6, 8);
        c.fillStyle = '#ffd77a';
        c.fillRect(100, 98, 3, 12);
      }, { roughness: 0.4, emissive: '#6a5a9a', emissiveIntensity: 0.18 }),
      [0, 1.1, 0.094],
      [-0.16, 0, 0]
    ),
    caja(0.7, 0.18, 0.1, luz('#ffcf8a', 0.8), [0, 1.53, 0.08], undefined, 0.02),
    cilindro(0.009, 0.009, 0.08, acero(), [-0.18, 0.84, 0.18], undefined, 8),
    bola(0.028, brillante(C.terracota), [-0.18, 0.89, 0.18], undefined, 14),
    ...veces(4, (i) => cilindro(0.025, 0.025, 0.02, brillante([C.terracota, C.mostaza, C.azul, C.hoja][i]), [0.05 + i * 0.07, 0.818 - (i % 2) * 0.006, 0.15 + (i % 2) * 0.05], [0.16, 0, 0], 16)),
    caja(0.18, 0.22, 0.012, mat(C.carbon), [0, 0.36, 0.335], undefined, 0.01),
    ...enLados((l) => caja(0.012, 0.05, 0.006, luz('#ffb25a', 0.8), [l * 0.04, 0.4, 0.343], undefined, 0.002))
  ],

  diana: () => [
    cilindro(0.38, 0.38, 0.05, mat(C.carbon), [0, 0, 0.025], [Math.PI / 2, 0, 0], 44),
    pieza(
      new THREE.CircleGeometry(0.32, 48),
      matPintado('diana', 256, 256, (c, w) => {
        const sector = (i, r, color) => {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(w / 2, w / 2);
          c.arc(w / 2, w / 2, r, ((i - 0.5) / 20) * TAU, ((i + 0.5) / 20) * TAU);
          c.fill();
        };
        for (let i = 0; i < 20; i += 1) {
          [[126, 0], [116, 1], [76, 0], [66, 1]].forEach(([r, fondo]) =>
            sector(i, r, fondo ? (i % 2 ? '#fbf4e4' : '#4a423d') : i % 2 ? '#5f8f5b' : '#c4694a')
          );
        }
        [[16, '#5f8f5b'], [8, '#c4694a']].forEach(([r, color]) => {
          c.fillStyle = color;
          c.beginPath();
          c.arc(w / 2, w / 2, r, 0, TAU);
          c.fill();
        });
      }),
      [0, 0, 0.052]
    ),
    ...[[0.06, 0.09, C.azul], [-0.1, -0.04, C.mostaza], [0.02, -0.01, C.terracotaClara]].flatMap(([x, y, color]) => [
      cilindro(0.004, 0.006, 0.13, acero(), [x, y, 0.13], [Math.PI / 2, 0, 0], 8),
      ...[0, 1].map((k) => caja(0.055, 0.003, 0.06, tela(color), [x, y, 0.2], [0, 0, (k * Math.PI) / 2], 0.001))
    ])
  ],

  'mesa-ajedrez': () => [
    ...patas(0.5, 0.5, 0.56, mat(C.maderaOscura), 0.03),
    caja(0.72, 0.05, 0.72, mat(C.madera), [0, 0.58, 0]),
    ...veces(8, (f) => veces(8, (i) => caja(0.07, 0.008, 0.07, mat((f + i) % 2 ? C.maderaOscura : C.crema), [-0.245 + i * 0.07, 0.607, -0.245 + f * 0.07], undefined, 0.001))),
    ...enLados((l) => [
      ...veces(8, (i) => torno([[0, 0], [0.02, 0], [0.009, 0.03], [0.015, 0.045], [0, 0.056]], mat(l > 0 ? C.blanco : C.carbon), [-0.245 + i * 0.07, 0.611, l * 0.175], 10)),
      ...veces(8, (i) => torno([[0, 0], [0.024, 0], [0.011, 0.04], [0.02, 0.07 + (i % 4) * 0.007], [0.006, 0.095 + (i % 4) * 0.007], [0, 0.1 + (i % 4) * 0.007]], mat(l > 0 ? C.blanco : C.carbon), [-0.245 + i * 0.07, 0.611, l * 0.245], 10))
    ]),
    ...enLados((l) =>
      silla({ asiento: l > 0 ? C.terracotaClara : C.salvia }).map((m) => {
        m.position.z = l > 0 ? -m.position.z + 0.66 : m.position.z - 0.66;
        if (l > 0) m.rotation.x = -m.rotation.x;
        return m;
      })
    )
  ],

  'ping-pong': () => [
    ...enLados((l) => enLados((k) => cilindro(0.025, 0.025, 0.6, mat(C.metal), [l * 0.72, 0.3, k * 0.42], undefined, 12))),
    caja(2.1, 0.05, 1.12, mat('#5b8795', { roughness: 0.6 }), [0, 0.63, 0], undefined, 0.012),
    caja(2.1, 0.004, 0.025, mat(C.blanco), [0, 0.657, 0], undefined, 0.001),
    ...enLados((k) => caja(2.1, 0.004, 0.025, mat(C.blanco), [0, 0.657, k * 0.545], undefined, 0.001)),
    ...enLados((l) => caja(0.025, 0.004, 1.12, mat(C.blanco), [l * 1.035, 0.657, 0], undefined, 0.001)),
    caja(0.012, 0.12, 1.24, mat(C.crema, { transparent: true, opacity: 0.55 }), [0, 0.72, 0], undefined, 0.003),
    caja(0.016, 0.016, 1.24, mat(C.blanco), [0, 0.785, 0], undefined, 0.004),
    ...enLados((l) => [
      cilindro(0.085, 0.085, 0.016, mat(l > 0 ? C.terracota : C.carbon), [l * 0.7, 0.67, l * 0.22], undefined, 24),
      caja(0.1, 0.02, 0.03, mat(C.maderaClara), [l * 0.81, 0.67, l * 0.22], undefined, 0.008)
    ]),
    bola(0.022, brillante('#f2a65a'), [0.42, 0.68, -0.12], undefined, 12)
  ],

  'maquina-chicles': () => [
    torno([[0, 0], [0.18, 0], [0.16, 0.04], [0.04, 0.08], [0.035, 0.5], [0.1, 0.56], [0, 0.56]], brillante(C.terracota), [0, 0, 0], 28),
    caja(0.24, 0.24, 0.24, brillante(C.terracota), [0, 0.66, 0], undefined, 0.03),
    cilindro(0.045, 0.045, 0.02, acero(), [0, 0.7, 0.125], [Math.PI / 2, 0, 0], 20),
    caja(0.07, 0.015, 0.02, acero(), [0, 0.7, 0.14], undefined, 0.005),
    caja(0.08, 0.06, 0.02, mat(C.carbon), [0, 0.6, 0.122], undefined, 0.01),
    ...veces(42, (i) => {
      const a = i * 2.4;
      const alto = (i % 6) * 0.042;
      const r = Math.sqrt((i % 7) / 7) * 0.13;
      return [bola(0.027, brillante(BOLAS[i % 6]), [Math.cos(a) * r, 0.82 + alto, Math.sin(a) * r], undefined, 8)];
    }),
    bola(0.2, cristal('#e8f3f4', 0.28), [0, 0.96, 0], undefined, 28),
    torno([[0, 0.07], [0.06, 0.06], [0.1, 0], [0, 0]], brillante(C.terracota), [0, 1.13, 0], 24)
  ],

  'consola-juegos': () => [
    caja(1.0, 0.36, 0.4, mat(C.maderaClara), [0, 0.24, 0]),
    ...enLados((l) => caja(0.44, 0.28, 0.02, mat(C.madera), [l * 0.24, 0.24, 0.2], undefined, 0.01)),
    ...patas(0.8, 0.26, 0.08, mat(C.maderaOscura), 0.02),
    caja(0.36, 0.05, 0.24, brillante(C.crema), [-0.24, 0.45, 0], undefined, 0.014),
    caja(0.16, 0.012, 0.03, mat(C.carbon), [-0.24, 0.478, 0], undefined, 0.004),
    ...enLados((l) => [
      caja(0.17, 0.035, 0.09, brillante(l > 0 ? C.azul : C.terracota), [0.2 + l * 0.12, 0.44, 0.07 * l], [0, l * 0.3, 0], 0.016),
      bola(0.014, mat(C.carbon), [0.16 + l * 0.12, 0.462, 0.07 * l], undefined, 8),
      bola(0.01, mat(C.mostaza), [0.24 + l * 0.12, 0.46, 0.07 * l], undefined, 8)
    ]),
    tubo([[-0.06, 0.43, 0.02], [0.03, 0.426, 0.12], [0.1, 0.43, 0.06]], 0.005, mat(C.carbon))
  ],

  'cartel-juegos': () =>
    cuadroColgado(0.9, 0.56, 'cartel-juegos', (c, w, h) => {
      c.fillStyle = '#4a3b5c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e0ac4b';
      c.beginPath();
      c.arc(66, h / 2, 40, 0.65, TAU - 0.65);
      c.lineTo(66, h / 2);
      c.fill();
      c.fillStyle = '#fbf4e4';
      [120, 152, 184].forEach((x) => {
        c.beginPath();
        c.arc(x, h / 2, 7, 0, TAU);
        c.fill();
      });
      c.fillStyle = '#dc9170';
      c.beginPath();
      c.arc(222, h / 2 - 6, 20, Math.PI, 0);
      c.lineTo(242, h / 2 + 20);
      c.lineTo(232, h / 2 + 12);
      c.lineTo(222, h / 2 + 20);
      c.lineTo(212, h / 2 + 12);
      c.lineTo(202, h / 2 + 20);
      c.fill();
    }, C.carbon),

  'bola-disco': () => [
    cilindro(0.2, 0.22, 0.03, metal(C.metal), [0, 0.015, 0], undefined, 28),
    cilindro(0.016, 0.016, 1.45, metal(C.metal), [0, 0.74, 0], undefined, 12),
    tubo([[0, 1.45, 0], [0.04, 1.62, 0], [0.2, 1.68, 0], [0.32, 1.6, 0]], 0.014, metal(C.metal)),
    cilindro(0.003, 0.003, 0.2, acero(), [0.32, 1.52, 0], undefined, 6),
    (() => {
      const esfera = new THREE.Group();
      esfera.position.set(0.32, 1.24, 0);
      esfera.add(pieza(new THREE.IcosahedronGeometry(0.19, 3), new THREE.MeshStandardMaterial({ color: '#d9d5e2', roughness: 0.18, metalness: 0.45, flatShading: true })));
      return animada(esfera, (m, t) => {
        m.rotation.y = t * 0.5;
      });
    })()
  ]
};
