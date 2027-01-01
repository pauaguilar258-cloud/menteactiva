import {
  C, aro, bola, brillante, caja, cilindro, cojin, cristal, cuadroColgado, enLados, luz, mat, metal, muebleBajo, pantallaDeLampara, patas,
  silla, tela, tirador, torno, tubo, veces, TAU
} from '../piezas3D';

const plato = (x, y, z, color) => [
  torno([[0, 0], [0.07, 0], [0.12, 0.014], [0.12, 0.019], [0.07, 0.008], [0, 0.008]], brillante(color), [x, y, z], 26)
];
const copa = (x, y, z) => torno([[0, 0], [0.032, 0], [0.008, 0.01], [0.008, 0.06], [0.035, 0.09], [0.032, 0.14], [0.028, 0.14], [0.03, 0.09], [0, 0.066]], cristal('#e3eef0', 0.55), [x, y, z], 16);
const botella = (x, y, z, color) =>
  torno([[0, 0], [0.036, 0], [0.038, 0.13], [0.014, 0.19], [0.014, 0.25], [0, 0.25]], brillante(color), [x, y, z], 16);

export function ramo(x, y, z, colores = [C.terracotaClara, C.mostaza, C.crema, C.rosa], alto = 0.2) {
  return veces(7, (i) => {
    const a = (i / 7) * TAU;
    const r = i === 0 ? 0 : 0.075;
    const punta = [x + Math.cos(a) * r, y + alto + (i % 3) * 0.03, z + Math.sin(a) * r];
    return [
      tubo([[x, y, z], [x + Math.cos(a) * r * 0.4, y + alto * 0.6, z + Math.sin(a) * r * 0.4], punta], 0.005, mat(C.hojaOscura)),
      bola(0.036, tela(colores[i % colores.length]), punta, [1, 0.8, 1], 10)
    ];
  });
}

export default {
  'mesa-rustica': () => [
    ...veces(5, (i) => caja(1.9, 0.06, 0.17, mat(i % 2 ? C.madera : '#96623a'), [0, 0.74, -0.35 + i * 0.175], undefined, 0.012)),
    ...enLados((l) => [
      ...enLados((k) => caja(0.07, 0.86, 0.09, mat(C.maderaOscura), [l * 0.7, 0.36, k * 0.06], [k * 0.62, 0, 0], 0.012)),
      caja(0.07, 0.05, 0.7, mat(C.maderaOscura), [l * 0.7, 0.69, 0], undefined, 0.01)
    ]),
    caja(1.4, 0.06, 0.06, mat(C.maderaOscura), [0, 0.36, 0], undefined, 0.012),
    caja(1.1, 0.006, 0.3, tela(C.crema), [0, 0.774, 0], undefined, 0.002),
    ...[-0.3, 0, 0.3].flatMap((x, i) => [
      cilindro(0.03, 0.04, 0.02, metal(C.dorado), [x, 0.785, 0], undefined, 18),
      cilindro(0.016, 0.016, 0.16 + (i % 2) * 0.06, mat(C.crema), [x, 0.87 + (i % 2) * 0.03, 0], undefined, 12),
      bola(0.01, luz('#ffe3a6', 1), [x, 0.965 + (i % 2) * 0.06, 0], [1, 1.9, 1], 8)
    ])
  ],

  'banco-comedor': () => [
    ...patas(1.26, 0.26, 0.4, mat(C.madera), 0.03),
    caja(1.46, 0.05, 0.38, mat(C.maderaClara), [0, 0.42, 0], undefined, 0.016),
    cojin(1.36, 0.07, 0.34, C.salvia, [0, 0.475, 0]),
    ...[-0.34, 0.34].map((x) => caja(0.012, 0.074, 0.345, tela(C.salviaOscura), [x, 0.475, 0], undefined, 0.005))
  ],

  'silla-mimbre': () => [
    ...patas(0.38, 0.36, 0.42, mat(C.madera), 0.024),
    caja(0.48, 0.05, 0.46, mat('#d5ad70', { roughness: 1 }), [0, 0.43, 0], undefined, 0.02),
    cojin(0.42, 0.06, 0.4, C.crema, [0, 0.48, 0.01]),
    tubo([[-0.24, 0.44, 0.1], [-0.27, 0.7, -0.05], [-0.2, 0.92, -0.2], [0, 1, -0.24], [0.2, 0.92, -0.2], [0.27, 0.7, -0.05], [0.24, 0.44, 0.1]], 0.022, mat(C.madera)),
    ...veces(7, (i) => {
      const x = -0.18 + i * 0.06;
      return tubo([[x * 0.9, 0.45, -0.2], [x, 0.7, -0.225], [x * 1.05, 0.95 - Math.abs(i - 3) * 0.022, -0.225]], 0.008, mat('#d5ad70', { roughness: 1 }));
    }),
    ...veces(5, (i) => tubo([[-0.235 + i * 0.006, 0.52 + i * 0.085, -0.1 - i * 0.02], [0, 0.52 + i * 0.085, -0.225], [0.235 - i * 0.006, 0.52 + i * 0.085, -0.1 - i * 0.02]], 0.008, mat('#d5ad70', { roughness: 1 })))
  ],

  'mesa-comedor': () => [
    caja(1.7, 0.06, 0.9, mat(C.maderaClara), [0, 0.68, 0]),
    caja(1.5, 0.08, 0.7, mat(C.madera), [0, 0.61, 0]),
    ...patas(1.44, 0.64, 0.6, mat(C.madera), 0.045),
    caja(0.42, 0.012, 0.92, tela(C.terracotaClara), [0, 0.716, 0], undefined, 0.005),
    torno([[0, 0], [0.05, 0], [0.075, 0.07], [0.04, 0.14], [0.05, 0.16], [0, 0.16]], brillante(C.azul), [0, 0.72, 0], 20),
    ...ramo(0, 0.86, 0),
    ...enLados((l) => [...plato(l * 0.55, 0.71, 0.22, C.crema), ...plato(l * 0.55, 0.71, -0.22, C.crema), copa(l * 0.38, 0.71, 0.26), copa(l * 0.38, 0.71, -0.26)])
  ],

  'mesa-redonda': () => [
    cilindro(0.62, 0.6, 0.05, mat(C.maderaClara), [0, 0.68, 0], undefined, 44),
    torno([[0, 0], [0.32, 0], [0.3, 0.04], [0.08, 0.1], [0.06, 0.35], [0.1, 0.6], [0.2, 0.66], [0, 0.66]], mat(C.madera), [0, 0, 0]),
    torno([[0, 0], [0.09, 0], [0.18, 0.08], [0.17, 0.085], [0.08, 0.015], [0, 0.015]], brillante(C.salvia), [0, 0.705, 0], 28),
    ...veces(5, (i) => bola(0.05, brillante([C.terracota, '#d9a441', '#8aa455'][i % 3]), [Math.cos(i * 1.26) * 0.075, 0.77, Math.sin(i * 1.26) * 0.075], undefined, 14)),
    bola(0.05, brillante('#d9a441'), [0, 0.82, 0], undefined, 14)
  ],

  'silla-comedor': () => silla(),
  'silla-tapizada': () => silla({ madera: C.maderaOscura, asiento: C.salvia, respaldo: 'tapizado' }),

  aparador: () => [
    ...patas(1.24, 0.34, 0.2, mat(C.maderaOscura), 0.028),
    caja(1.4, 0.52, 0.46, mat(C.madera), [0, 0.45, 0]),
    ...veces(3, (i) => [
      caja(0.43, 0.44, 0.02, mat(C.maderaClara), [-0.45 + i * 0.45, 0.45, 0.23], undefined, 0.012),
      bola(0.018, metal(C.dorado), [-0.45 + i * 0.45 + (i === 2 ? -0.16 : 0.16), 0.47, 0.25], undefined, 12)
    ]),
    ...pantallaDeLampara(0.09, 0.14, 0.17, [-0.48, 1.05, 0]),
    torno([[0, 0], [0.07, 0], [0.08, 0.1], [0.025, 0.2], [0, 0.2]], brillante(C.terracota), [-0.48, 0.71, 0], 22),
    ...plato(0.1, 0.71, 0.05, C.azul),
    ...plato(0.1, 0.72, 0.05, C.crema),
    torno([[0, 0], [0.05, 0], [0.09, 0.1], [0.05, 0.2], [0.06, 0.24], [0, 0.24]], brillante(C.crema), [0.48, 0.71, 0], 22)
  ],

  vitrina: () => [
    ...muebleBajo({ ancho: 1, alto: 0.62, fondo: 0.44, color: C.madera, encima: C.maderaOscura }),
    ...enLados((l) => caja(0.05, 0.95, 0.36, mat(C.madera), [l * 0.46, 1.09, -0.02], undefined, 0.012)),
    caja(0.94, 0.95, 0.03, mat(C.maderaClara), [0, 1.09, -0.19]),
    caja(1.04, 0.07, 0.44, mat(C.maderaOscura), [0, 1.59, 0], undefined, 0.02),
    ...[0.92, 1.24].map((y) => caja(0.88, 0.025, 0.32, mat(C.maderaClara), [0, y, -0.02], undefined, 0.008)),
    ...veces(4, (i) => cilindro(0.09, 0.09, 0.014, brillante(i % 2 ? C.azul : C.crema), [-0.3 + i * 0.2, 1.03, -0.13], [Math.PI / 2 - 0.15, 0, 0], 24)),
    ...veces(5, (i) => copa(-0.32 + i * 0.16, 1.255, 0)),
    ...veces(3, (i) => torno([[0, 0], [0.04, 0], [0.06, 0.07], [0.05, 0.075], [0, 0.02]], brillante([C.terracota, C.mostaza, C.salvia][i]), [-0.25 + i * 0.25, 0.625, 0], 18)),
    caja(0.88, 0.92, 0.01, cristal(), [0, 1.09, 0.15], undefined, 0.004),
    caja(0.03, 0.92, 0.02, mat(C.madera), [0, 1.09, 0.155], undefined, 0.006)
  ],

  'lampara-arco': () => [
    cilindro(0.24, 0.26, 0.06, mat('#d9d3c7', { roughness: 0.4 }), [-0.45, 0.03, 0], undefined, 32),
    tubo([[-0.45, 0.05, 0], [-0.47, 0.9, 0], [-0.3, 1.55, 0], [0.1, 1.72, 0], [0.42, 1.52, 0]], 0.018, metal(C.dorado)),
    torno([[0.03, 0.18], [0.12, 0.13], [0.2, 0], [0.19, 0], [0.11, 0.12], [0.03, 0.165]], metal(C.dorado), [0.42, 1.34, 0]),
    bola(0.07, luz('#ffe9bd', 1), [0.42, 1.37, 0], undefined, 18)
  ],

  'carrito-bebidas': () => [
    ...[0.24, 0.66].map((y) => caja(0.74, 0.025, 0.42, mat(C.maderaClara), [0, y, 0], undefined, 0.01)),
    ...enLados((l) => enLados((k) => [
      cilindro(0.012, 0.012, 0.78, metal(C.dorado), [l * 0.35, 0.44, k * 0.19], undefined, 10),
      cilindro(0.05, 0.05, 0.02, mat(C.carbon), [l * 0.35, 0.05, k * 0.19], [0, 0, Math.PI / 2], 18)
    ])),
    ...enLados((l) => cilindro(0.012, 0.012, 0.38, metal(C.dorado), [l * 0.35, 0.83, 0], [Math.PI / 2, 0, 0], 10)),
    botella(-0.24, 0.67, -0.05, '#5d7f58'),
    botella(-0.13, 0.67, 0.02, C.terracota),
    botella(-0.23, 0.25, 0, C.ciruela),
    botella(-0.1, 0.25, 0, C.mostaza),
    ...veces(3, (i) => copa(0.05 + i * 0.1, 0.67, i % 2 ? -0.06 : 0.06)),
    bola(0.05, brillante('#e0b942'), [0.2, 0.3, 0], [1.2, 1, 1], 14),
    bola(0.05, brillante('#e0b942'), [0.1, 0.3, 0.06], [1.2, 1, 1], 14)
  ],

  botellero: () => [
    ...enLados((l) => caja(0.04, 0.9, 0.3, mat(C.madera), [l * 0.3, 0.45, 0], undefined, 0.012)),
    ...veces(5, (f) => [
      caja(0.58, 0.03, 0.28, mat(C.maderaClara), [0, 0.05 + f * 0.2, 0], undefined, 0.01),
      ...(f < 4
        ? veces(4, (i) =>
            (f * 3 + i) % 5 === 4
              ? []
              : [cilindro(0.042, 0.042, 0.2, brillante(['#5d7f58', C.ciruela, C.terracota][(f + i) % 3]), [-0.21 + i * 0.14, 0.115 + f * 0.2, 0], [Math.PI / 2, 0, 0], 16),
                 cilindro(0.014, 0.016, 0.09, mat(C.mostaza), [-0.21 + i * 0.14, 0.115 + f * 0.2, 0.14], [Math.PI / 2, 0, 0], 10)]
          )
        : [])
    ])
  ],

  bodegon: () =>
    cuadroColgado(0.8, 0.6, 'bodegon', (c, w, h) => {
      c.fillStyle = '#c9b48e';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#8f5e3b';
      c.fillRect(0, h * 0.68, w, h * 0.32);
      c.fillStyle = '#7ea3b0';
      c.beginPath();
      c.ellipse(80, 100, 26, 40, 0, 0, TAU);
      c.fill();
      c.fillRect(68, 48, 24, 26);
      [['#c4694a', 130, 124, 20], ['#e0ac4b', 165, 128, 18], ['#8aa455', 196, 122, 21], ['#c4694a', 150, 104, 17]].forEach(([color, x, y, r]) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
      });
    }, C.maderaOscura),

  'mantel-picnic': () => [
    caja(1.5, 0.02, 1.2, tela(C.crema), [0, 0.01, 0], undefined, 0.008),
    ...veces(5, (i) => caja(0.13, 0.004, 1.18, tela(C.terracota), [-0.6 + i * 0.3, 0.021, 0], undefined, 0.001)),
    ...veces(4, (i) => caja(1.48, 0.005, 0.13, tela(C.terracotaClara), [0, 0.022, -0.45 + i * 0.3], undefined, 0.001)),
    caja(0.42, 0.2, 0.28, mat('#b98750', { roughness: 1 }), [-0.35, 0.13, -0.2], [0, 0.3, 0], 0.03),
    caja(0.44, 0.03, 0.3, mat(C.madera), [-0.35, 0.24, -0.2], [0, 0.3, 0], 0.012),
    aro(0.14, 0.012, mat(C.madera), [-0.35, 0.25, -0.2], [0, 0.3, 0]),
    ...plato(0.25, 0.025, 0.15, C.azul),
    ...plato(0.4, 0.025, -0.25, C.azul),
    cojin(0.16, 0.08, 0.08, '#c98f52', [0.25, 0.07, 0.15]),
    tirador(-0.31, 0.2, -0.06, 0.06)
  ]
};
