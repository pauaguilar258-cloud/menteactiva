import {
  C, aro, bola, brillante, caja, cilindro, cojin, cuadroColgado, enLados, estanteria, filaDeLibros, luz, mat, metal, mover,
  pantallaDeLampara, patas, taza, tela, torno, tubo, veces, LIBROS, TAU
} from '../piezas3D';

const libros = (ancho, x, base, semilla) => mover(filaDeLibros(ancho, base, 0, semilla), x, 0, 0);
const libroAbierto = (x, y, z, inclinado = 0) =>
  enLados((l) => [
    caja(0.17, 0.02, 0.24, tela(C.crema), [x + l * 0.085, y + 0.012, z], [inclinado, 0, l * 0.12], 0.006),
    ...veces(4, (i) => caja(0.11, 0.002, 0.006, mat('#a39683'), [x + l * 0.085, y + 0.027, z - 0.07 + i * 0.045], [inclinado, 0, l * 0.12], 0.0005))
  ]);

export default {
  'carrito-libros': () => [
    ...enLados((l) => caja(0.035, 0.84, 0.36, mat(C.madera), [l * 0.4, 0.52, 0], undefined, 0.012)),
    ...[0.18, 0.54].map((y) => caja(0.78, 0.03, 0.34, mat(C.maderaClara), [0, y, 0], undefined, 0.01)),
    ...mover(filaDeLibros(0.72, 0.195, 0.02, 3), 0, 0, 0),
    ...mover(filaDeLibros(0.5, 0.555, 0.02, 5), -0.1, 0, 0),
    caja(0.8, 0.03, 0.36, mat(C.maderaClara), [0, 0.92, 0], undefined, 0.01),
    ...[[0.28, C.terracota], [0.25, C.azul]].map(([w, color], i) => caja(w, 0.045, 0.2, tela(color), [-0.14, 0.957 + i * 0.046, 0], [0, i * 0.25, 0], 0.01)),
    ...taza(0.2, 0.935, 0.03),
    ...enLados((l) => enLados((k) => cilindro(0.045, 0.045, 0.03, mat(C.carbon), [l * 0.36, 0.045, k * 0.13], [0, 0, Math.PI / 2], 16))),
    cilindro(0.014, 0.014, 0.34, metal(C.dorado), [0.46, 0.82, 0], [Math.PI / 2, 0, 0], 10)
  ],

  'rincon-lectura': () => [
    caja(1.5, 0.36, 0.66, mat(C.crema), [0, 0.2, 0], undefined, 0.014),
    ...veces(3, (i) => caja(0.45, 0.26, 0.02, mat(C.maderaOscura), [-0.48 + i * 0.48, 0.2, 0.325], undefined, 0.006)),
    ...veces(3, (i) => mover(filaDeLibros(0.4, 0, 0, i + 2).map((m) => {
      m.scale.set(1, 0.85, 0.4);
      return m;
    }), -0.48 + i * 0.48, 0.075, 0.3)),
    cojin(1.46, 0.14, 0.64, C.salvia, [0, 0.45, 0]),
    ...enLados((l) => caja(0.07, 1.5, 0.66, mat(C.crema), [l * 0.76, 0.76, 0], undefined, 0.014)),
    caja(1.58, 0.07, 0.7, mat(C.crema), [0, 1.53, 0], undefined, 0.014),
    caja(1.5, 1, 0.03, mat('#dfcfae'), [0, 1, -0.31], undefined, 0.008),
    cojin(0.42, 0.4, 0.14, C.terracota, [-0.48, 0.7, -0.16], [-0.25, 0.3, 0]),
    cojin(0.36, 0.34, 0.13, C.mostaza, [-0.15, 0.67, -0.2], [-0.25, 0, 0]),
    cojin(0.42, 0.4, 0.14, C.crema, [0.48, 0.7, -0.16], [-0.25, -0.3, 0]),
    caja(0.24, 0.03, 0.18, tela(C.azul), [0.18, 0.54, 0.12], [0, 0.4, 0], 0.008),
    ...veces(9, (i) => bola(0.022, luz('#ffe3a6', 1), [-0.6 + i * 0.15, 1.42 - Math.sin((i / 8) * Math.PI) * 0.07, 0.3], undefined, 8))
  ],

  'libreria-grande': () => [
    ...estanteria(1.6, 1.85, 0.34, [0.07, 0.42, 0.77, 1.12, 1.47], mat(C.maderaOscura), mat(C.madera)),
    caja(0.04, 1.8, 0.3, mat(C.maderaOscura), [0, 0.92, 0], undefined, 0.01),
    ...veces(5, (f) => [...libros(f % 2 ? 0.7 : 0.45, -0.39, 0.09 + f * 0.35, f * 2 + 1), ...libros(f % 2 ? 0.45 : 0.7, 0.4, 0.09 + f * 0.35, f * 3 + 2)]),
    bola(0.08, brillante(C.mostaza), [0.66, 0.87, 0.04], undefined, 18),
    torno([[0, 0], [0.05, 0], [0.07, 0.08], [0.03, 0.16], [0, 0.16]], brillante(C.azul), [0.66, 1.49, 0.04], 18)
  ],

  'libreria-escalera': () => [
    ...estanteria(1.2, 1.85, 0.34, [0.07, 0.42, 0.77, 1.12, 1.47], mat(C.maderaClara), mat(C.lino)),
    ...veces(5, (f) => libros(1.0 - (f % 3) * 0.18, 0, 0.09 + f * 0.35, f * 5 + 3)),
    cilindro(0.012, 0.012, 1.2, metal(C.dorado), [0, 1.66, 0.22], [0, 0, Math.PI / 2], 10),
    ...enLados((l) => caja(0.035, 1.78, 0.05, mat(C.madera), [0.25 + l * 0.17, 0.86, 0.4], [-0.2, 0, 0], 0.012)),
    ...veces(6, (i) => caja(0.32, 0.025, 0.07, mat(C.madera), [0.25, 0.2 + i * 0.26, 0.535 - i * 0.053], undefined, 0.01))
  ],

  'sillon-orejero': () => [
    ...patas(0.56, 0.5, 0.16, mat(C.maderaOscura), 0.03),
    cojin(0.72, 0.22, 0.68, C.hojaOscura, [0, 0.27, 0]),
    cojin(0.52, 0.14, 0.56, C.hoja, [0, 0.42, 0.05]),
    caja(0.68, 0.86, 0.16, tela(C.hojaOscura), [0, 0.74, -0.3], [-0.1, 0, 0], 0.075),
    ...enLados((l) => [
      caja(0.14, 0.36, 0.64, tela(C.hojaOscura), [l * 0.35, 0.42, 0.02], undefined, 0.065),
      caja(0.1, 0.46, 0.26, tela(C.hojaOscura), [l * 0.33, 0.88, -0.2], [-0.08, l * 0.15, 0], 0.048)
    ]),
    ...veces(6, (i) => bola(0.012, metal(C.dorado), [-0.12 + (i % 3) * 0.12, 0.76 + Math.floor(i / 3) * 0.17, -0.215 - Math.floor(i / 3) * 0.017], undefined, 8)),
    cojin(0.34, 0.2, 0.1, C.mostaza, [0, 0.55, -0.14], [-0.2, 0, 0])
  ],

  atril: () => [
    ...veces(3, (i) => tubo([[0, 0.14, 0], [Math.cos((i * TAU) / 3) * 0.14, 0.08, Math.sin((i * TAU) / 3) * 0.14], [Math.cos((i * TAU) / 3) * 0.24, 0.01, Math.sin((i * TAU) / 3) * 0.24]], 0.022, mat(C.maderaOscura))),
    torno([[0, 0], [0.04, 0], [0.025, 0.2], [0.04, 0.4], [0.025, 0.6], [0.035, 0.86], [0, 0.86]], mat(C.madera), [0, 0.1, 0], 18),
    caja(0.56, 0.03, 0.4, mat(C.madera), [0, 1.02, 0], [0.5, 0, 0], 0.012),
    caja(0.56, 0.05, 0.03, mat(C.maderaOscura), [0, 0.945, 0.19], [0.5, 0, 0], 0.01),
    ...enLados((l) => caja(0.2, 0.022, 0.29, tela(C.crema), [l * 0.1, 1.05, 0], [0.5, 0, l * 0.06], 0.006)),
    caja(0.02, 0.004, 0.36, tela(C.terracota), [0, 1.058, 0.03], [0.5, 0, 0], 0.001)
  ],

  'pila-libros': () => [
    ...veces(9, (i) =>
      caja(0.3 - (i % 3) * 0.025, 0.05 + (i % 2) * 0.014, 0.22 - (i % 2) * 0.02, tela(LIBROS[(i * 3) % LIBROS.length]), [Math.sin(i * 1.7) * 0.015, 0.03 + i * 0.058, 0], [0, Math.sin(i * 2.3) * 0.28, 0], 0.008)
    ),
    ...veces(3, (i) => caja(0.26, 0.05, 0.19, tela(LIBROS[(i * 2 + 1) % LIBROS.length]), [0.32, 0.03 + i * 0.052, 0.05], [0, i * 0.3 - 0.2, 0], 0.008)),
    caja(0.055, 0.025, 0.02, brillante(C.carbon), [0, 0.56, 0.03], undefined, 0.006),
    ...enLados((l) => aro(0.032, 0.005, mat(C.carbon), [l * 0.045, 0.562, 0.04], [Math.PI / 2 - 0.25, 0, 0]))
  ],

  busto: () => [
    caja(0.36, 0.7, 0.36, mat('#e4dccd', { roughness: 0.6 }), [0, 0.38, 0], undefined, 0.014),
    ...[0.04, 0.74].map((y) => caja(0.44, 0.07, 0.44, mat('#d8cfbd', { roughness: 0.6 }), [0, y, 0], undefined, 0.016)),
    torno([[0, 0], [0.1, 0], [0.07, 0.06], [0.06, 0.09], [0, 0.09]], mat(C.blanco), [0, 0.775, 0], 22),
    bola(0.17, mat(C.blanco), [0, 0.93, 0], [1.15, 0.55, 0.7], 20),
    cilindro(0.06, 0.075, 0.13, mat(C.blanco), [0, 1.04, 0], undefined, 18),
    bola(0.12, mat(C.blanco), [0, 1.18, 0.01], [0.86, 1.1, 0.95], 22),
    bola(0.02, mat(C.blanco), [0, 1.17, 0.125], [0.8, 1.5, 1], 10),
    ...veces(12, (i) => bola(0.045, mat(C.blanco), [Math.cos((i / 12) * TAU) * 0.085, 1.27 + (i % 2) * 0.022, -0.02 + Math.sin((i / 12) * TAU) * 0.085], undefined, 10)),
    bola(0.07, mat(C.blanco), [0, 1.3, -0.02], undefined, 12)
  ],

  'lampara-lectura': () => [
    cilindro(0.16, 0.18, 0.035, metal(C.dorado), [0, 0.018, 0], undefined, 28),
    cilindro(0.013, 0.013, 1.25, metal(C.dorado), [0, 0.64, 0], undefined, 12),
    tubo([[0, 1.25, 0], [0.02, 1.38, 0.02], [0.1, 1.4, 0.1], [0.16, 1.32, 0.16]], 0.012, metal(C.dorado)),
    torno([[0.02, 0.14], [0.06, 0.12], [0.14, 0], [0.13, 0], [0.055, 0.105], [0.02, 0.125]], brillante(C.hojaOscura), [0.17, 1.17, 0.17], 26),
    bola(0.05, luz('#ffe9bd', 1), [0.17, 1.2, 0.17], undefined, 14)
  ],

  'mapa-mundi': () =>
    cuadroColgado(1.2, 0.74, 'mapa-mundi', (c, w, h) => {
      c.fillStyle = '#e9d8b4';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#b7cdc8';
      c.fillRect(10, 10, w - 20, h - 20);
      c.fillStyle = '#c99e64';
      [[60, 52, 34, 24], [72, 104, 17, 32], [128, 48, 20, 15], [136, 88, 21, 33], [186, 52, 42, 27], [206, 114, 18, 12], [168, 74, 12, 14], [90, 30, 12, 8]].forEach(([x, y, a, b], i) => {
        c.beginPath();
        c.ellipse(x, y, a, b, i * 0.35, 0, TAU);
        c.fill();
      });
      c.strokeStyle = 'rgba(90,60,35,.25)';
      for (let i = 1; i < 6; i += 1) {
        c.beginPath();
        c.moveTo((w * i) / 6, 10);
        c.lineTo((w * i) / 6, h - 10);
        c.moveTo(10, (h * i) / 6);
        c.lineTo(w - 10, (h * i) / 6);
        c.stroke();
      }
      c.strokeStyle = '#a4432f';
      c.setLineDash([5, 4]);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(70, 100);
      c.quadraticCurveTo(110, 40, 190, 58);
      c.stroke();
    }, C.maderaOscura),

  'mesa-lectura': () => [
    ...patas(1.2, 0.5, 0.64, mat(C.maderaOscura), 0.045),
    caja(1.5, 0.06, 0.74, mat(C.madera), [0, 0.68, 0]),
    caja(1.2, 0.006, 0.5, tela(C.hojaOscura), [0, 0.712, 0], undefined, 0.002),
    ...pantallaDeLampara(0.1, 0.16, 0.13, [0, 1.05, -0.1]),
    cilindro(0.012, 0.012, 0.3, metal(C.dorado), [0, 0.87, -0.1], undefined, 10),
    cilindro(0.08, 0.09, 0.02, metal(C.dorado), [0, 0.725, -0.1], undefined, 22),
    ...libroAbierto(-0.38, 0.71, 0.08),
    ...veces(4, (i) => caja(0.24 - i * 0.012, 0.045, 0.17, tela(LIBROS[(i * 2) % LIBROS.length]), [0.46, 0.74 + i * 0.046, 0], [0, i * 0.25 - 0.3, 0], 0.007))
  ]
};
