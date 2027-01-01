import * as THREE from 'three';
import {
  C, animada, aro, bola, brillante, caja, cilindro, cojin, cristal, cuadroColgado, enLados, filaDeLibros, luz, maceta, mat, metal, mover,
  pieza, tela, torno, tubo, veces, LIBROS, TAU
} from '../piezas3D';
import { espejo } from './bano';

const matojo = (x, y, z, r = 0.05, n = 6) =>
  veces(n, (i) => bola(r, mat(i % 2 ? C.hoja : C.hojaOscura, { roughness: 1 }), [x + Math.cos((i / n) * TAU) * r, y + (i % 2) * r * 0.8, z + Math.sin((i / n) * TAU) * r], undefined, 10));
const vela = (x, y, z, alto, r = 0.035) => [
  cilindro(r, r, alto, mat(C.crema), [x, y + alto / 2, z], undefined, 18),
  animada(bola(0.014, new THREE.MeshBasicMaterial({ color: '#ffce6b' }), [x, y + alto + 0.025, z], [1, 1.9, 1], 10), (m, t) => {
    m.scale.y = 1.9 + Math.sin(t * 9 + x * 40) * 0.25;
  })
];
const cola = (color, pos, giro, largo, velocidad) => {
  const grupo = new THREE.Group();
  grupo.position.set(...pos);
  grupo.rotation.set(...giro);
  grupo.add(tubo([[0, 0, 0], [0, largo * 0.4, -largo * 0.25], [0, largo, -largo * 0.1]], 0.028, tela(color)), bola(0.029, tela(color), [0, largo, -largo * 0.1], undefined, 10));
  return animada(grupo, (m, t) => {
    m.rotation.z = Math.sin(t * velocidad) * 0.3;
  });
};

export default {
  conejo: () => {
    const pelo = '#d8c3a5';
    return [
      animada(bola(0.17, tela(pelo), [0, 0.17, -0.04], [0.95, 0.95, 1.15], 20), (m, t) => {
        m.scale.y = 0.95 + Math.sin(t * 2.4) * 0.02;
      }),
      bola(0.115, tela(pelo), [0, 0.33, 0.1], [1, 0.95, 1], 20),
      ...enLados((l) => [
        bola(0.04, tela(pelo), [l * 0.05, 0.53, 0.05], [0.9, 2.9, 0.55], 16),
        bola(0.024, tela(C.rosa), [l * 0.05, 0.53, 0.07], [0.8, 3.4, 0.4], 12),
        bola(0.016, mat(C.carbon, { roughness: 0.2 }), [l * 0.062, 0.35, 0.196], undefined, 10),
        bola(0.045, tela(C.blanco), [l * 0.07, 0.035, 0.12], [0.8, 0.7, 1.4], 12),
        bola(0.085, tela(pelo), [l * 0.12, 0.1, -0.05], [0.7, 1, 1.2], 14)
      ]),
      bola(0.034, tela(C.blanco), [0, 0.3, 0.2], [1.3, 0.8, 0.7], 12),
      bola(0.011, tela(C.rosa), [0, 0.322, 0.222], undefined, 8),
      bola(0.06, tela(C.blanco), [0, 0.18, -0.24], undefined, 14),
      pieza(new THREE.ConeGeometry(0.03, 0.16, 12), mat('#e08a4a'), [0.24, 0.03, 0.18], [0, 0.5, Math.PI / 2]),
      ...veces(3, (i) => cilindro(0.005, 0.005, 0.09, mat(C.hoja), [0.345, 0.035, 0.145 + i * 0.015], [0, 0.5 + (i - 1) * 0.4, Math.PI / 2], 6))
    ];
  },

  loro: () => [
    cilindro(0.2, 0.22, 0.03, mat(C.madera), [0, 0.015, 0], undefined, 30),
    cilindro(0.02, 0.024, 1.1, mat(C.madera), [0, 0.57, 0], undefined, 14),
    cilindro(0.018, 0.018, 0.5, mat(C.maderaClara), [0, 1.11, 0], [0, 0, Math.PI / 2], 12),
    torno([[0, 0], [0.04, 0], [0.055, 0.05], [0.05, 0.05], [0.035, 0.012], [0, 0.012]], metal(C.dorado), [0.24, 1.12, 0], 18),
    animada(
      (() => {
        const ave = new THREE.Group();
        ave.position.set(-0.04, 1.12, 0);
        ave.add(
          bola(0.085, tela(C.salvia), [0, 0.13, 0], [0.9, 1.45, 0.95], 18),
          bola(0.07, tela(C.salvia), [0, 0.28, 0.02], undefined, 18),
          bola(0.05, tela(C.mostaza), [0, 0.13, 0.05], [0.9, 1.5, 0.8], 14),
          pieza(new THREE.ConeGeometry(0.026, 0.07, 10), mat(C.carbon, { roughness: 0.4 }), [0, 0.265, 0.095], [2.5, 0, 0]),
          caja(0.05, 0.26, 0.018, tela(C.terracota), [0, -0.08, -0.07], [0.35, 0, 0], 0.008),
          ...enLados((l) => [
            bola(0.06, tela(C.azul), [l * 0.07, 0.12, -0.01], [0.4, 1.6, 0.9], 14),
            bola(0.019, mat(C.blanco), [l * 0.052, 0.295, 0.055], undefined, 10),
            bola(0.011, mat(C.carbon, { roughness: 0.2 }), [l * 0.06, 0.296, 0.068], undefined, 8),
            cilindro(0.008, 0.008, 0.04, mat('#a08a78'), [l * 0.03, 0.015, 0.02], undefined, 8)
          ])
        );
        return ave;
      })(),
      (m, t) => {
        m.rotation.z = Math.sin(t * 1.7) * 0.07;
      }
    )
  ],

  girasoles: () => [
    torno([[0, 0], [0.12, 0], [0.16, 0.16], [0.12, 0.36], [0.14, 0.42], [0.125, 0.42], [0, 0.32]], brillante(C.terracota), [0, 0, 0], 30),
    ...[[-0.16, 0.92, 0.06, 0.2], [0.14, 1.04, 0.02, -0.2], [0.02, 0.8, 0.14, 0], [-0.02, 1.16, -0.06, 0.05]].flatMap(([x, y, z, giro]) => {
      const flor = new THREE.Group();
      flor.position.set(x, y, z);
      flor.rotation.set(-0.3, -giro, giro);
      flor.add(
        cilindro(0.055, 0.055, 0.03, mat('#5b3520', { roughness: 1 }), [0, 0, 0.012], [Math.PI / 2, 0, 0], 20),
        ...veces(13, (i) => bola(0.034, tela(C.mostaza), [Math.cos((i / 13) * TAU) * 0.083, Math.sin((i / 13) * TAU) * 0.083, 0], [1, 1, 0.3], 8))
      );
      return [flor, tubo([[x * 0.2, 0.3, 0], [x * 0.5, 0.6, z * 0.4], [x, y, z - 0.01]], 0.011, mat(C.hoja)), bola(0.06, mat(C.hoja), [x * 0.6 + 0.05, 0.62, z * 0.5], [1.2, 0.25, 0.7], 10)];
    })
  ],

  olivo: () => [
    torno([[0, 0], [0.18, 0], [0.24, 0.32], [0.26, 0.34], [0.23, 0.34], [0.22, 0.28], [0, 0.28]], mat(C.crema), [0, 0, 0], 32),
    cilindro(0.215, 0.215, 0.02, mat(C.tierra), [0, 0.28, 0], undefined, 26),
    tubo([[0, 0.28, 0], [0.04, 0.6, 0.02], [-0.02, 0.9, 0], [0.02, 1.15, 0]], 0.03, mat('#8d7358', { roughness: 1 })),
    ...veces(5, (i) => tubo([[0, 0.92, 0], [Math.cos(i * 1.26) * 0.14, 1.12, Math.sin(i * 1.26) * 0.14], [Math.cos(i * 1.26) * 0.24, 1.3, Math.sin(i * 1.26) * 0.24]], 0.014, mat('#8d7358', { roughness: 1 }))),
    ...veces(90, (i) => {
      const a = i * 1.7;
      const f = (i * 0.618) % 1;
      const r = (0.1 + Math.sin(f * Math.PI) * 0.24) * (0.55 + ((i * 0.377) % 1) * 0.55);
      return bola(0.062, mat(i % 3 ? '#8fa27c' : '#a9b894', { roughness: 1 }), [Math.cos(a) * r, 1.02 + f * 0.58, Math.sin(a) * r], [1, 0.6, 0.75], 6);
    }),
    ...veces(8, (i) => bola(0.018, mat('#5a4a5c', { roughness: 0.4 }), [Math.cos(i * 2.1) * 0.33, 1.14 + (i % 4) * 0.09, Math.sin(i * 2.1) * 0.33], [1, 1.3, 1], 8))
  ],

  'estante-cubos': () => [
    ...[[-0.36, -0.14, C.terracotaClara], [0, 0.1, C.salvia], [0.36, -0.1, C.azul]].flatMap(([x, y, color]) => [
      ...enLados((l) => [caja(0.03, 0.34, 0.2, mat(C.maderaClara), [x + l * 0.155, y, 0.1], undefined, 0.008), caja(0.34, 0.03, 0.2, mat(C.maderaClara), [x, y + l * 0.155, 0.1], undefined, 0.008)]),
      caja(0.3, 0.3, 0.012, mat(color), [x, y, 0.01], undefined, 0.004)
    ]),
    cilindro(0.05, 0.04, 0.09, brillante(C.crema), [-0.36, -0.235, 0.1], undefined, 18),
    ...matojo(-0.36, -0.16, 0.1, 0.045),
    ...mover(filaDeLibros(0.25, 0, 0, 2).map((m) => {
      m.scale.set(1, 0.75, 0.75);
      return m;
    }), 0, -0.03, 0.1),
    torno([[0, 0], [0.05, 0], [0.07, 0.07], [0.03, 0.15], [0.04, 0.17], [0, 0.17]], brillante(C.mostaza), [0.36, -0.24, 0.1], 22)
  ],

  'cuadro-mar': () =>
    cuadroColgado(1, 0.66, 'cuadro-mar', (c, w, h) => {
      c.fillStyle = '#f3dfc0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#eab27e';
      c.beginPath();
      c.arc(w * 0.68, h * 0.4, 22, 0, TAU);
      c.fill();
      [['#9fc0c6', 0.52, 5, 0.05], ['#7ea3b0', 0.66, 6, 0.04], ['#5f8795', 0.82, 7, 0.035]].forEach(([color, y, a, f]) => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 4) c.lineTo(x, h * y + Math.sin(x * f + y * 20) * a);
        c.lineTo(w, h);
        c.fill();
      });
      c.fillStyle = '#8a5a38';
      c.beginPath();
      c.moveTo(62, h * 0.6);
      c.lineTo(122, h * 0.6);
      c.lineTo(110, h * 0.7);
      c.lineTo(74, h * 0.7);
      c.fill();
      c.fillStyle = '#fbf4e4';
      c.beginPath();
      c.moveTo(92, h * 0.2);
      c.lineTo(92, h * 0.57);
      c.lineTo(124, h * 0.57);
      c.fill();
      c.fillStyle = '#c4694a';
      c.beginPath();
      c.moveTo(87, h * 0.28);
      c.lineTo(87, h * 0.57);
      c.lineTo(64, h * 0.57);
      c.fill();
    }),

  'cuadro-luna': () =>
    cuadroColgado(0.62, 0.84, 'cuadro-luna', (c, w, h) => {
      c.fillStyle = '#45556b';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f6e6bd';
      c.beginPath();
      c.arc(w * 0.5, h * 0.36, 52, 0, TAU);
      c.fill();
      c.fillStyle = '#45556b';
      c.beginPath();
      c.arc(w * 0.6, h * 0.32, 44, 0, TAU);
      c.fill();
      c.fillStyle = '#fbf4e4';
      for (let i = 0; i < 22; i += 1) c.fillRect((i * 79 + 20) % w, (i * 53 + 14) % (h * 0.62), 2.5, 2.5);
      [['#5f7a72', 0.7, 22, 0.016], ['#466058', 0.8, 16, 0.024], ['#33483f', 0.9, 9, 0.035]].forEach(([color, y, a, f]) => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) c.lineTo(x, h * y + Math.sin(x * f + y * 9) * a);
        c.lineTo(w, h);
        c.fill();
      });
    }, C.maderaOscura),

  'espejo-ondas': () => {
    const borde = (r) => veces(72, (i) => {
      const a = (i / 72) * TAU;
      const d = r + Math.cos(a * 9) * 0.028;
      return [new THREE.Vector2(Math.cos(a) * d * 0.8, Math.sin(a) * d * 1.1)];
    });
    return [
      pieza(new THREE.ExtrudeGeometry(new THREE.Shape(borde(0.42)), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), mat(C.rosa), [0, 0, 0.01]),
      pieza(new THREE.ShapeGeometry(new THREE.Shape(borde(0.35))), espejo(), [0, 0, 0.056]),
      caja(0.03, 0.36, 0.002, mat('#eef6f5', { roughness: 0.1 }), [-0.1, 0.06, 0.058], [0, 0, -0.5], 0.001)
    ];
  },

  cactus: () => [
    ...maceta(0.17, 0.22),
    cilindro(0.1, 0.105, 0.5, mat(C.hoja), [0, 0.45, 0], undefined, 12),
    bola(0.1, mat(C.hoja), [0, 0.7, 0], undefined, 14),
    ...enLados((l) => [
      tubo([[l * 0.08, 0.42 + l * 0.06, 0], [l * 0.2, 0.43 + l * 0.06, 0], [l * 0.22, 0.5 + l * 0.06, 0], [l * 0.22, 0.62 + l * 0.06, 0]], 0.05, mat(C.hoja)),
      bola(0.05, mat(C.hoja), [l * 0.22, 0.62 + l * 0.06, 0], undefined, 12)
    ]),
    ...veces(5, (i) => bola(0.03, tela(C.rosa), [Math.cos((i / 5) * TAU) * 0.035, 0.81, Math.sin((i / 5) * TAU) * 0.035], undefined, 10))
  ],

  helecho: () => [
    ...maceta(0.2, 0.28),
    ...veces(14, (i) => {
      const a = i * 2.4;
      const l = 0.32 + (i % 3) * 0.05;
      const alto = 0.52 + (i % 4) * 0.09;
      const p = (f) => [Math.cos(a) * l * f, 0.26 + Math.sin(f * 2.2) * (alto - 0.24), Math.sin(a) * l * f];
      return [tubo([p(0), p(0.4), p(0.75), p(1.1)], 0.007, mat(C.hojaOscura)), ...veces(7, (k) => bola(0.045 - k * 0.003, mat(i % 2 ? C.hoja : '#7aa36a', { roughness: 1 }), p(0.3 + k * 0.125), [1, 0.3, 1], 7))];
    })
  ],

  jarron: () => [
    torno([[0, 0], [0.11, 0], [0.18, 0.2], [0.14, 0.42], [0.08, 0.54], [0.1, 0.6], [0.085, 0.6], [0, 0.5]], brillante(C.azul), [0, 0, 0], 32),
    ...veces(9, (i) => {
      const a = i * 2.4;
      const punta = [Math.cos(a) * 0.2, 1.05 + (i % 3) * 0.12, Math.sin(a) * 0.2];
      return [tubo([[0, 0.55, 0], [punta[0] * 0.3, 0.85, punta[2] * 0.3], punta], 0.007, mat(C.maderaOscura)), ...veces(5, (k) => bola(0.032, tela(k % 2 ? C.rosa : C.blanco), [punta[0] * (1 - k * 0.12) + Math.sin(k * 3) * 0.03, punta[1] - k * 0.07, punta[2] * (1 - k * 0.12)], undefined, 8))];
    })
  ],

  velas: () => [
    cilindro(0.24, 0.22, 0.03, mat(C.maderaClara), [0, 0.015, 0], undefined, 30),
    ...vela(-0.08, 0.03, 0.02, 0.3, 0.05),
    ...vela(0.07, 0.03, -0.06, 0.2, 0.055),
    ...vela(0.06, 0.03, 0.1, 0.12, 0.05),
    ...matojo(-0.1, 0.05, -0.11, 0.03, 5)
  ],

  'espejo-sol': () => [
    ...veces(24, (i) => caja(0.022, i % 2 ? 0.14 : 0.22, 0.014, metal(C.dorado), [Math.cos((i / 24) * TAU) * (i % 2 ? 0.34 : 0.38), Math.sin((i / 24) * TAU) * (i % 2 ? 0.34 : 0.38), 0.02], [0, 0, (i / 24) * TAU - Math.PI / 2], 0.005)),
    aro(0.26, 0.025, metal(C.dorado), [0, 0, 0.03]),
    cilindro(0.25, 0.25, 0.012, espejo(), [0, 0, 0.03], [Math.PI / 2, 0, 0], 40)
  ],

  'cuadro-abstracto': () =>
    cuadroColgado(0.62, 0.84, 'cuadro-abstracto', (c, w, h) => {
      c.fillStyle = '#f3e6cc';
      c.fillRect(0, 0, w, h);
      [['#c4694a', 0.36, 0.3, 74], ['#e0ac4b', 0.68, 0.5, 58], ['#93a883', 0.36, 0.72, 66]].forEach(([color, x, y, r]) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(w * x, h * y, r, 0, TAU);
        c.fill();
      });
      c.strokeStyle = '#4b3324';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(30, h - 40);
      c.bezierCurveTo(90, h * 0.5, 170, h * 0.9, w - 30, 50);
      c.stroke();
    }),

  'cuadro-gato': () =>
    cuadroColgado(0.6, 0.7, 'cuadro-gato', (c, w, h) => {
      c.fillStyle = '#dcb1a0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#4a423d';
      c.beginPath();
      c.ellipse(w / 2, h - 30, 74, 100, 0, 0, TAU);
      c.fill();
      c.beginPath();
      c.arc(w / 2, 128, 56, 0, TAU);
      c.fill();
      [-1, 1].forEach((l) => {
        c.beginPath();
        c.moveTo(w / 2 + l * 52, 60);
        c.lineTo(w / 2 + l * 52, 122);
        c.lineTo(w / 2 + l * 8, 84);
        c.fill();
      });
      c.fillStyle = '#e0ac4b';
      [-1, 1].forEach((l) => {
        c.beginPath();
        c.ellipse(w / 2 + l * 23, 124, 11, 13, 0, 0, TAU);
        c.fill();
      });
      c.fillStyle = '#2a201b';
      [-1, 1].forEach((l) => c.fillRect(w / 2 + l * 23 - 2, 114, 4, 20));
      c.fillStyle = '#e6b5a8';
      c.beginPath();
      c.arc(w / 2, 146, 5, 0, TAU);
      c.fill();
    }, C.maderaOscura),

  'laminas-botanicas': () =>
    [-0.42, 0, 0.42].flatMap((x, i) =>
      cuadroColgado(0.36, 0.52, `botanica-${i}`, (c, w, h) => {
        c.fillStyle = '#fbf4e4';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#467348';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(w / 2, h - 40);
        c.lineTo(w / 2, 60);
        c.stroke();
        for (let k = 0; k < 5; k += 1) {
          [-1, 1].forEach((l) => {
            c.fillStyle = ['#5f8f5b', '#93a883', '#7a906c'][i];
            c.beginPath();
            c.ellipse(w / 2 + l * 38, 100 + k * 50, [34, 40, 26][i], [13, 9, 20][i], l * -0.5, 0, TAU);
            c.fill();
          });
        }
      }).map((m) => {
        m.position.x += x;
        return m;
      })
    ),

  marcos: () =>
    [[-0.3, 0.14, 0.34, 0.42, C.salvia], [0.1, 0.22, 0.3, 0.26, C.terracotaClara], [0.1, -0.12, 0.3, 0.34, C.azul], [-0.3, -0.24, 0.34, 0.24, C.mostaza], [0.42, 0.05, 0.24, 0.32, C.rosa]].flatMap(([x, y, w, h, color], i) => [
      caja(w, h, 0.03, mat(i % 2 ? C.maderaOscura : C.maderaClara), [x, y, 0.015], undefined, 0.008),
      caja(w - 0.05, h - 0.05, 0.004, tela(C.blanco), [x, y, 0.032], undefined, 0.001),
      caja(w - 0.12, h - 0.12, 0.004, tela(color), [x, y, 0.034], undefined, 0.001),
      ...(i % 2 ? [bola(0.035, tela(C.crema), [x, y, 0.037], [1, 1, 0.1], 12)] : enLados((l) => bola(0.032, tela(l > 0 ? C.crema : C.maderaOscura), [x + l * 0.03, y + l * 0.012, 0.037], [1, 1.3, 0.1], 12)))
    ]),

  repisa: () => [
    caja(0.9, 0.04, 0.2, mat(C.maderaClara), [0, -0.1, 0.1], undefined, 0.012),
    ...enLados((l) => caja(0.03, 0.1, 0.14, mat(C.madera), [l * 0.32, -0.17, 0.07], undefined, 0.01)),
    ...mover(filaDeLibros(0.4, 0, 0, 4), -0.2, -0.08, 0.1),
    cilindro(0.055, 0.045, 0.09, mat(C.terracota), [0.3, -0.035, 0.1], undefined, 18),
    ...matojo(0.3, 0.05, 0.1, 0.045),
    bola(0.045, brillante(C.mostaza), [0.12, -0.035, 0.1], undefined, 16)
  ],

  'repisa-plantas': () => [
    caja(0.96, 0.04, 0.2, mat(C.maderaClara), [0, 0.1, 0.1], undefined, 0.012),
    ...enLados((l) => cilindro(0.005, 0.005, 0.34, tela(C.crema), [l * 0.4, 0.28, 0.06], [0.2, 0, 0], 6)),
    ...veces(3, (i) => {
      const x = -0.3 + i * 0.3;
      return [
        cilindro(0.075, 0.06, 0.12, brillante([C.crema, C.terracota, C.azul][i]), [x, 0.18, 0.1], undefined, 20),
        ...matojo(x, 0.27, 0.1, 0.05),
        ...veces(4, (k) => veces(5 - (k % 2) * 2 + i, (q) => bola(0.026, mat(q % 2 ? C.hoja : C.hojaOscura, { roughness: 1 }), [x - 0.075 + k * 0.05, 0.2 - q * 0.055, 0.19 + (k % 2) * 0.015], undefined, 8)))
      ];
    })
  ],

  'reloj-pared': () => [
    cilindro(0.3, 0.3, 0.05, mat(C.madera), [0, 0, 0.025], [Math.PI / 2, 0, 0], 40),
    cilindro(0.26, 0.26, 0.008, tela(C.blanco), [0, 0, 0.052], [Math.PI / 2, 0, 0], 40),
    ...veces(12, (i) => caja(0.012, i % 3 ? 0.022 : 0.04, 0.004, mat(C.carbon), [Math.sin((i / 12) * TAU) * 0.225, Math.cos((i / 12) * TAU) * 0.225, 0.058], [0, 0, (-i / 12) * TAU], 0.001)),
    ...[[0.13, 0.016, 43200], [0.19, 0.01, 3600]].map(([largo, ancho, vuelta]) => {
      const aguja = new THREE.Group();
      aguja.position.z = 0.062;
      aguja.add(caja(ancho, largo, 0.004, mat(C.carbon), [0, largo / 2 - 0.02, 0], undefined, 0.001));
      return animada(aguja, (m) => {
        const ahora = new Date();
        m.rotation.z = (-(ahora.getHours() * 3600 + ahora.getMinutes() * 60 + ahora.getSeconds()) / vuelta) * TAU;
      });
    }),
    bola(0.015, metal(C.dorado), [0, 0, 0.066], [1, 1, 0.5], 12)
  ],

  'neon-corazon': () => [
    caja(0.66, 0.6, 0.02, cristal('#f6e3da', 0.35), [0, 0, 0.012], undefined, 0.006),
    pieza(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(veces(26, (i) => {
        const a = (i / 26) * TAU;
        return [new THREE.Vector3(0.0145 * 16 * Math.sin(a) ** 3, 0.0145 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 0.03, 0.05)];
      }), true), 80, 0.015, 10, true),
      mat('#ffb3a0', { emissive: '#ff6f5a', emissiveIntensity: 1 })
    )
  ],

  banderines: () => [
    tubo([[-0.75, 0.14, 0.02], [-0.38, 0, 0.03], [0, -0.05, 0.03], [0.38, 0, 0.03], [0.75, 0.14, 0.02]], 0.006, tela(C.crema)),
    ...veces(9, (i) => {
      const x = -0.64 + i * 0.16;
      const forma = new THREE.Shape([new THREE.Vector2(-0.065, 0), new THREE.Vector2(0.065, 0), new THREE.Vector2(0, -0.17)]);
      return [pieza(new THREE.ExtrudeGeometry(forma, { depth: 0.004, bevelEnabled: false }), tela(LIBROS[i % 6]), [x, -0.05 + 0.19 * (x / 0.75) ** 2, 0.028])];
    })
  ],

  aplique: () => [
    cilindro(0.07, 0.07, 0.025, metal(C.dorado), [0, -0.06, 0.012], [Math.PI / 2, 0, 0], 24),
    tubo([[0, -0.06, 0.02], [0, -0.1, 0.12], [0, -0.02, 0.16]], 0.011, metal(C.dorado)),
    pieza(new THREE.CylinderGeometry(0.09, 0.14, 0.19, 30, 1, true), luz(), [0, 0.09, 0.16])
  ],

  tapiz: () => [
    cilindro(0.014, 0.014, 0.82, mat(C.madera), [0, 0.44, 0.03], [0, 0, Math.PI / 2], 12),
    caja(0.68, 0.72, 0.014, tela(C.crema), [0, 0.08, 0.026], undefined, 0.005),
    ...[[0.36, C.terracotaClara], [0.27, C.mostaza], [0.18, C.terracota]].map(([r, color], i) => pieza(new THREE.CircleGeometry(r * 0.8, 30, 0, Math.PI), tela(color), [0, -0.02, 0.036 + i * 0.002])),
    caja(0.6, 0.03, 0.004, tela(C.salvia), [0, -0.06, 0.036], undefined, 0.001),
    caja(0.6, 0.015, 0.004, tela(C.azul), [0, -0.11, 0.036], undefined, 0.001),
    ...veces(17, (i) => cilindro(0.007, 0.005, 0.16 + (i % 2) * 0.03, tela(C.crema), [-0.32 + i * 0.04, -0.35, 0.026], undefined, 5))
  ],

  gato: () => {
    const pelo = '#d99a5c';
    return [
      animada(bola(0.16, tela(pelo), [0, 0.18, -0.03], [0.95, 1.1, 1.15], 20), (m, t) => {
        m.scale.y = 1.1 + Math.sin(t * 1.8) * 0.02;
      }),
      bola(0.09, tela(C.blanco), [0, 0.19, 0.095], [0.9, 1.2, 0.6], 14),
      bola(0.125, tela(pelo), [0, 0.42, 0.06], [1.08, 0.95, 0.95], 20),
      ...enLados((l) => [
        pieza(new THREE.ConeGeometry(0.05, 0.09, 4), tela(pelo), [l * 0.075, 0.54, 0.05], [0, Math.PI / 4, -l * 0.2]),
        pieza(new THREE.ConeGeometry(0.03, 0.06, 4), tela(C.rosa), [l * 0.073, 0.535, 0.068], [0, Math.PI / 4, -l * 0.2]),
        bola(0.017, mat(C.carbon, { roughness: 0.2 }), [l * 0.047, 0.435, 0.166], [0.8, 1.15, 0.6], 10),
        bola(0.045, tela(C.blanco), [l * 0.06, 0.04, 0.13], [0.9, 0.75, 1.3], 12),
        cilindro(0.035, 0.04, 0.2, tela(pelo), [l * 0.06, 0.13, 0.1], undefined, 12),
        ...veces(2, (i) => caja(0.09, 0.003, 0.003, mat(C.blanco), [l * 0.1, 0.4 - i * 0.018, 0.155], [0, l * -0.35, l * (0.1 - i * 0.2)], 0.001))
      ]),
      bola(0.04, tela(C.blanco), [0, 0.395, 0.155], [1.2, 0.8, 0.8], 12),
      bola(0.012, tela(C.terracota), [0, 0.412, 0.188], undefined, 8),
      ...veces(3, (i) => caja(0.02, 0.012, 0.05, tela('#b87438'), [(i - 1) * 0.04, 0.535 - Math.abs(i - 1) * 0.005, 0.06], undefined, 0.004)),
      aro(0.088, 0.013, brillante(C.azul), [0, 0.325, 0.045], [Math.PI / 2 - 0.2, 0, 0]),
      bola(0.018, metal(C.dorado), [0, 0.305, 0.135], undefined, 10),
      cola(pelo, [0.02, 0.08, -0.18], [-0.35, 0, 0], 0.32, 1.6)
    ];
  },

  perro: () => {
    const pelo = '#c89a6a';
    return [
      bola(0.19, tela(pelo), [0, 0.32, -0.06], [0.88, 0.85, 1.4], 20),
      ...enLados((l) => enLados((k) => [cilindro(0.045, 0.04, 0.24, tela(pelo), [l * 0.09, 0.13, -0.05 + k * 0.17], undefined, 12), bola(0.05, tela(C.blanco), [l * 0.09, 0.035, -0.035 + k * 0.17], [1, 0.65, 1.2], 12)])),
      bola(0.13, tela(C.blanco), [0, 0.31, 0.12], [0.8, 0.9, 0.7], 14),
      bola(0.145, tela(pelo), [0, 0.56, 0.2], [1, 0.95, 0.95], 20),
      bola(0.075, tela(C.blanco), [0, 0.52, 0.32], [1.05, 0.8, 1.05], 14),
      bola(0.025, mat(C.carbon, { roughness: 0.3 }), [0, 0.55, 0.395], [1.2, 0.85, 0.8], 10),
      caja(0.045, 0.05, 0.012, tela(C.terracotaClara), [0.01, 0.465, 0.37], [0.3, 0, 0], 0.006),
      ...enLados((l) => [bola(0.018, mat(C.carbon, { roughness: 0.2 }), [l * 0.058, 0.6, 0.325], undefined, 10), bola(0.07, tela('#9c6f45'), [l * 0.14, 0.54, 0.18], [0.45, 1.35, 0.8], 12)]),
      aro(0.11, 0.016, brillante(C.terracota), [0, 0.435, 0.14], [Math.PI / 2 - 0.5, 0, 0]),
      cola(pelo, [0, 0.4, -0.28], [-0.5, 0, 0], 0.22, 7)
    ];
  },

  'cama-mascota': () => [
    cilindro(0.36, 0.38, 0.08, tela(C.salvia), [0, 0.04, 0], undefined, 34),
    aro(0.34, 0.09, tela(C.salvia), [0, 0.11, 0], [Math.PI / 2, 0, 0]),
    cilindro(0.28, 0.28, 0.06, tela(C.crema), [0, 0.09, 0], undefined, 30),
    ...enLados((l) => bola(0.026, tela(C.blanco), [0.02 + l * 0.06, 0.145, 0.06], undefined, 10)),
    cilindro(0.016, 0.016, 0.12, tela(C.blanco), [0.02, 0.143, 0.06], [0, 0, Math.PI / 2], 10)
  ],

  rascador: () => [
    caja(0.6, 0.05, 0.5, tela(C.lino), [0, 0.025, 0], undefined, 0.02),
    ...[[-0.18, 1.0], [0.18, 0.55]].flatMap(([x, alto]) => [
      cilindro(0.05, 0.05, alto, mat('#d2ae7b', { roughness: 1 }), [x, alto / 2 + 0.04, 0], undefined, 16),
      ...veces(Math.round(alto / 0.07), (i) => aro(0.05, 0.007, mat('#b98c55', { roughness: 1 }), [x, 0.08 + i * 0.07, 0], [Math.PI / 2, 0, 0]))
    ]),
    cilindro(0.2, 0.2, 0.05, tela(C.salvia), [0.18, 0.62, 0], undefined, 28),
    aro(0.19, 0.03, tela(C.crema), [0.18, 0.65, 0], [Math.PI / 2, 0, 0]),
    caja(0.42, 0.05, 0.4, tela(C.salvia), [-0.18, 1.07, 0], undefined, 0.02),
    aro(0.17, 0.035, tela(C.crema), [-0.18, 1.11, 0], [Math.PI / 2, 0, 0]),
    cilindro(0.003, 0.003, 0.22, tela(C.crema), [0.3, 0.5, 0.12], undefined, 5),
    animada(bola(0.035, tela(C.terracota), [0.3, 0.38, 0.12], undefined, 12), (m, t) => {
      m.position.x = 0.3 + Math.sin(t * 2) * 0.02;
    })
  ],

  biombo: () => [
    ...veces(3, (i) => {
      const giro = (i % 2 ? -1 : 1) * 0.45;
      const x = (i - 1) * 0.5;
      const hoja = new THREE.Group();
      hoja.position.set(x, 0, 0);
      hoja.rotation.y = giro;
      hoja.add(
        ...enLados((l) => caja(0.04, 1.5, 0.04, mat(C.maderaOscura), [l * 0.255, 0.77, 0], undefined, 0.012)),
        ...[0.08, 0.76, 1.48].map((y) => caja(0.52, 0.04, 0.035, mat(C.maderaOscura), [0, y, 0], undefined, 0.01)),
        caja(0.48, 1.4, 0.012, mat(C.crema, { emissive: '#ffe3b0', emissiveIntensity: 0.08 }), [0, 0.78, 0], undefined, 0.004),
        ...veces(4, (k) => bola(0.05, tela(C.rosa), [-0.12 + k * 0.08, 1.0 + Math.sin(k * 2 + i) * 0.22, 0.01], [1, 1, 0.14], 10)),
        tubo([[-0.22, 0.75, 0.01], [-0.05, 1.0, 0.012], [0.1, 1.05, 0.012], [0.22, 1.3, 0.01]], 0.008, mat(C.maderaOscura))
      );
      return [hoja];
    })
  ],

  'cojines-suelo': () => [
    cojin(0.6, 0.16, 0.6, C.terracota, [0, 0.08, 0]),
    cojin(0.52, 0.15, 0.52, C.mostaza, [0.03, 0.22, 0], [0, 0.35, 0]),
    cojin(0.5, 0.14, 0.5, C.azul, [0.52, 0.08, 0.2], [0, -0.3, 0])
  ],

  'lampara-lava': () => [
    torno([[0, 0], [0.12, 0], [0.09, 0.16], [0.075, 0.2], [0, 0.2]], metal(C.dorado), [0, 0, 0], 26),
    torno([[0.075, 0], [0.12, 0.14], [0.055, 0.42], [0, 0.42]], mat('#ffc18a', { transparent: true, opacity: 0.42, emissive: '#ff9a4a', emissiveIntensity: 0.45, roughness: 0.1, depthWrite: false }), [0, 0.2, 0], 26),
    torno([[0, 0], [0.057, 0], [0.035, 0.09], [0, 0.09]], metal(C.dorado), [0, 0.62, 0], 24),
    ...veces(4, (i) =>
      animada(bola(0.035 + (i % 2) * 0.014, luz('#f07a5a', 0.5), [0, 0.35, 0], undefined, 14), (m, t) => {
        const f = 0.5 + Math.sin(t * (0.35 + i * 0.08) + i * 1.7) * 0.5;
        m.position.set(Math.sin(t * 0.5 + i * 2) * 0.022, 0.25 + f * 0.27, Math.cos(t * 0.4 + i) * 0.02);
        m.scale.y = 1 + Math.sin(t + i) * 0.2;
      })
    )
  ],

  farolillos: () => [
    tubo([[-0.7, 0.2, 0.05], [-0.3, 0.06, 0.08], [0.3, 0.06, 0.08], [0.7, 0.2, 0.05]], 0.006, mat(C.maderaOscura)),
    ...[[-0.48, 0.11, C.terracotaClara], [0, 0.04, '#ffe3a6'], [0.48, 0.11, '#c8d8b8']].flatMap(([x, y, color], i) => [
      bola(0.13 - (i % 2) * -0.02, mat(color, { emissive: '#ffb25a', emissiveIntensity: 0.4, roughness: 1 }), [x, y - 0.17, 0.15], [1, 0.9, 1], 22),
      ...[0, 1].map((k) => cilindro(0.045, 0.045, 0.018, mat(C.maderaOscura), [x, y - 0.17 + (k ? 1 : -1) * 0.12, 0.15], undefined, 16))
    ])
  ],

  'planta-serpiente': () => [
    torno([[0, 0], [0.13, 0], [0.17, 0.24], [0.15, 0.24], [0.14, 0.2], [0, 0.2]], brillante(C.crema), [0, 0.08, 0], 28),
    ...veces(3, (i) => cilindro(0.014, 0.011, 0.14, mat(C.maderaClara), [Math.cos((i / 3) * TAU) * 0.12, 0.06, Math.sin((i / 3) * TAU) * 0.12], undefined, 8)),
    ...veces(9, (i) => {
      const a = i * 2.4;
      const alto = 0.5 + (i % 4) * 0.13;
      const giro = [Math.sin(a) * 0.14, a, -Math.cos(a) * 0.14];
      const pos = [Math.cos(a) * 0.07, 0.28 + alto / 2, Math.sin(a) * 0.07];
      return [
        pieza(new THREE.ConeGeometry(0.055, alto, 4), mat('#d8c878'), pos, giro),
        pieza(new THREE.ConeGeometry(0.046, alto * 0.99, 4), mat(i % 2 ? C.hojaOscura : C.hoja), [pos[0], pos[1] + 0.004, pos[2]], giro)
      ].map((m, k) => {
        m.scale.z = k ? 0.5 : 0.3;
        return m;
      });
    })
  ]
};
