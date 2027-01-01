import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TAU = Math.PI * 2;

export const C = {
  madera: '#a06a3c',
  maderaOscura: '#6f4425',
  maderaClara: '#d3a673',
  crema: '#f6ead3',
  lino: '#e7d6b8',
  terracota: '#c4694a',
  terracotaClara: '#dc9170',
  salvia: '#93a883',
  salviaOscura: '#7a906c',
  hoja: '#5f8f5b',
  hojaOscura: '#467348',
  mostaza: '#e0ac4b',
  azul: '#7ea3b0',
  ciruela: '#94697b',
  metal: '#4a423d',
  dorado: '#d9ab52',
  tierra: '#4b3324',
  carbon: '#2a201b',
  blanco: '#fbf6ec',
  acero: '#bcc0be',
  rosa: '#e6b5a8'
};
export const LIBROS = [C.terracota, C.salvia, C.azul, C.mostaza, C.ciruela, C.crema, C.hojaOscura];

// ---------- Materiales y texturas, compartidos entre objetos ----------
const materiales = new Map();

export function mat(color, extra = {}) {
  const clave = color + JSON.stringify(extra);
  if (!materiales.has(clave)) {
    materiales.set(clave, new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...extra }));
  }
  return materiales.get(clave);
}

export const tela = (color) => mat(color, { roughness: 1 });
export const brillante = (color) => mat(color, { roughness: 0.35 });
export const metal = (color) => mat(color, { roughness: 0.38, metalness: 0.45 });
export const luz = (color = '#ffe3a6', fuerza = 0.9) =>
  mat(color, { emissive: '#ffbe62', emissiveIntensity: fuerza, side: THREE.DoubleSide });

export function lienzo(ancho, alto, pintar) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  pintar(canvas.getContext('2d'), ancho, alto);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

export function matPintado(clave, ancho, alto, pintar, extra = {}) {
  if (!materiales.has(clave)) {
    materiales.set(
      clave,
      new THREE.MeshStandardMaterial({ map: lienzo(ancho, alto, pintar), roughness: 0.95, ...extra })
    );
  }
  return materiales.get(clave);
}

// ---------- Piezas: la posición es siempre el centro ----------
export function pieza(geometria, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const malla = new THREE.Mesh(geometria, material);
  malla.position.set(x, y, z);
  malla.rotation.set(rx, ry, rz);
  return malla;
}

// Las esquinas muy pequeñas llevan menos caras: no se nota, y una casa llena pesa la mitad
export function caja(w, h, d, material, pos, rot, radio = 0.03) {
  const r = Math.min(radio, w / 2.01, h / 2.01, d / 2.01);
  const caras = (r < 0.013 && 1) || (r < 0.028 && 2) || 3;
  return pieza(new RoundedBoxGeometry(w, h, d, caras, r), material, pos, rot);
}

export const cilindro = (arriba, abajo, alto, material, pos, rot, lados = 28) =>
  pieza(new THREE.CylinderGeometry(arriba, abajo, alto, lados), material, pos, rot);

export function bola(radio, material, pos, escala = [1, 1, 1], detalle = 24) {
  const malla = pieza(new THREE.SphereGeometry(radio, detalle, Math.round(detalle * 0.7)), material, pos);
  malla.scale.set(...escala);
  return malla;
}

export const torno = (perfil, material, pos, lados = 32) =>
  pieza(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), lados), material, pos);

export const tubo = (puntos, radio, material, pos) =>
  pieza(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), 24, radio, 8),
    material,
    pos
  );

export const aro = (radio, grosor, material, pos, rot) =>
  pieza(new THREE.TorusGeometry(radio, grosor, 10, 36), material, pos, rot);

// Patas torneadas en las cuatro esquinas, algo abiertas hacia fuera
export function patas(ancho, fondo, alto, material, grosor = 0.035) {
  return [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) =>
      cilindro(grosor, grosor * 0.65, alto, material, [(sx * ancho) / 2, alto / 2, (sz * fondo) / 2], [
        -sz * 0.07,
        0,
        sx * 0.07
      ])
    )
  );
}

export function mesita(ancho, alto, fondo, material = mat(C.maderaClara)) {
  return [
    caja(ancho, 0.06, fondo, material, [0, alto - 0.03, 0]),
    caja(ancho * 0.88, 0.13, fondo * 0.84, mat(C.madera), [0, alto - 0.12, 0]),
    bola(0.02, metal(C.dorado), [0, alto - 0.12, fondo * 0.43]),
    caja(ancho * 0.82, 0.03, fondo * 0.74, material, [0, 0.14, 0]),
    ...patas(ancho * 0.84, fondo * 0.78, alto - 0.06, mat(C.madera))
  ];
}

export function maceta(radio, alto) {
  return [
    torno(
      [[0, 0], [radio * 0.7, 0], [radio * 0.92, alto * 0.78], [radio * 1.04, alto * 0.8], [radio * 1.06, alto], [radio * 0.9, alto], [radio * 0.88, alto * 0.88], [0, alto * 0.88]],
      mat(C.terracota)
    ),
    cilindro(radio * 0.87, radio * 0.87, 0.02, mat(C.tierra), [0, alto * 0.89, 0])
  ];
}

// Hoja de monstera: un corazón con cortes, curvado hacia abajo
export function hojaMonstera(tamano) {
  const forma = new THREE.Shape();
  const PASOS = 72;
  for (let i = 0; i <= PASOS; i += 1) {
    const a = (i / PASOS) * TAU;
    const corazon = 0.72 + 0.28 * Math.cos(a) - 0.3 * Math.exp(-((a - Math.PI) ** 2) * 9);
    const lateral = Math.abs(Math.sin(a));
    const corte = lateral > 0.35 && Math.cos(a * 11) > 0.72 ? 0.62 : 1;
    const x = Math.sin(a) * corazon * corte * 0.82;
    const y = Math.cos(a) * corazon + 0.55;
    if (i === 0) forma.moveTo(x, y);
    else forma.lineTo(x, y);
  }
  const geometria = new THREE.ShapeGeometry(forma, 1);
  const pos = geometria.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setXYZ(i, x * tamano, y * tamano, (-0.16 * y * y - 0.22 * x * x) * tamano);
  }
  geometria.computeVertexNormals();
  return geometria;
}

export function filaDeLibros(ancho, base, z, semilla, tumbado = false) {
  const piezas = [];
  let x = -ancho / 2;
  for (let i = 0; x < ancho / 2 - 0.05; i += 1) {
    const n = (semilla * 7 + i * 5) % 11;
    const grosor = 0.05 + (n % 4) * 0.012;
    const alto = 0.23 + (n % 5) * 0.018;
    if (x + grosor > ancho / 2) break;
    piezas.push(
      caja(grosor - 0.006, alto, 0.2, tela(LIBROS[(semilla + i * 3) % LIBROS.length]), [x + grosor / 2, base + alto / 2, z], undefined, 0.01)
    );
    x += grosor;
    if (tumbado && i === 5) break;
  }
  return piezas;
}

export function estanteria(ancho, alto, fondo, baldas, material, trasera) {
  const g = 0.05;
  return [
    caja(g, alto, fondo, material, [-ancho / 2 + g / 2, alto / 2, 0], undefined, 0.015),
    caja(g, alto, fondo, material, [ancho / 2 - g / 2, alto / 2, 0], undefined, 0.015),
    caja(ancho - g, alto - 0.04, 0.03, trasera, [0, alto / 2, -fondo / 2 + 0.02], undefined, 0.01),
    caja(ancho + 0.05, 0.05, fondo + 0.04, material, [0, alto, 0], undefined, 0.02),
    ...baldas.map((y) => caja(ancho - g, 0.04, fondo - 0.02, material, [0, y, 0], undefined, 0.012))
  ];
}

export function animada(malla, mover) {
  malla.userData.animar = mover;
  return malla;
}

export function vapor(x, y, z) {
  return [0, 1].map((i) =>
    animada(
      bola(0.035, mat('#fffaf0', { transparent: true, opacity: 0.35, depthWrite: false }), [x, y, z], [1, 1.5, 1], 10),
      (m, t) => {
        const f = (t * 0.35 + i * 0.5) % 1;
        m.position.set(x + Math.sin(f * 7 + i * 2) * 0.025, y + f * 0.26, z);
        m.scale.setScalar(0.25 + Math.sin(f * Math.PI) * 0.8);
      }
    )
  );
}

export function taza(x, y, z) {
  return [
    torno([[0, 0], [0.055, 0], [0.075, 0.03], [0.08, 0.11], [0.07, 0.11], [0.062, 0.03], [0, 0.03]], brillante(C.crema), [x, y, z], 20),
    cilindro(0.071, 0.071, 0.005, mat('#6b4128'), [x, y + 0.092, z]),
    aro(0.032, 0.009, brillante(C.crema), [x + 0.09, y + 0.06, z])
  ];
}

export const pantallaDeLampara = (arriba, abajo, alto, pos) => [
  pieza(new THREE.CylinderGeometry(arriba, abajo, alto, 32, 1, true), luz(), pos),
  aro(abajo, 0.008, tela(C.lino), [pos[0], pos[1] - alto / 2, pos[2]], [Math.PI / 2, 0, 0]),
  aro(arriba, 0.008, tela(C.lino), [pos[0], pos[1] + alto / 2, pos[2]], [Math.PI / 2, 0, 0])
];

export const cojin = (w, h, d, color, pos, rot) => caja(w, h, d, tela(color), pos, rot, Math.min(w, h, d) * 0.48);

export const acero = () => metal(C.acero);
export const cristal = (color = '#cfe6e8', opacidad = 0.32) =>
  mat(color, { transparent: true, opacity: opacidad, roughness: 0.1, depthWrite: false });
export const agua = () => mat('#8cc6d1', { transparent: true, opacity: 0.72, roughness: 0.12, depthWrite: false });

export const mover = (piezas, dx, dy, dz) =>
  piezas.map((p) => {
    p.position.x += dx;
    p.position.y += dy;
    p.position.z += dz;
    return p;
  });

export const veces = (n, crear) => Array.from({ length: n }, (_, i) => crear(i)).flat();
export const enLados = (crear) => [-1, 1].flatMap(crear);

export function cuadroColgado(ancho, alto, clave, pintar, marco = C.maderaClara) {
  return [
    caja(ancho, alto, 0.05, mat(marco), [0, 0, 0.025], undefined, 0.012),
    pieza(
      new THREE.PlaneGeometry(ancho - 0.08, alto - 0.08),
      matPintado(clave, 256, Math.round((256 * alto) / ancho), pintar),
      [0, 0, 0.052]
    )
  ];
}

// Tirador horizontal para puertas y cajones
export const tirador = (x, y, z, ancho = 0.14) => caja(ancho, 0.018, 0.022, metal(C.dorado), [x, y, z], undefined, 0.008);

// Mueble bajo con encimera. `frentes` son filas de [ancho relativo, alto] de puertas o cajones.
export function muebleBajo({ ancho = 0.9, alto = 0.74, fondo = 0.55, color = C.salvia, encima = C.crema, cajones = 0, puertas = 2 }) {
  const hueco = alto - 0.17;
  const n = cajones || puertas;
  return [
    caja(ancho, alto - 0.12, fondo - 0.03, mat(color), [0, 0.07 + (alto - 0.12) / 2, 0], undefined, 0.012),
    caja(ancho - 0.04, 0.08, fondo - 0.09, mat(C.maderaOscura), [0, 0.04, 0], undefined, 0.01),
    caja(ancho, 0.05, fondo + 0.02, mat(encima, { roughness: 0.5 }), [0, alto - 0.025, 0], undefined, 0.012),
    ...veces(n, (i) => {
      const w = cajones ? ancho - 0.06 : (ancho - 0.04) / n - 0.02;
      const h = cajones ? hueco / n - 0.02 : hueco - 0.02;
      const x = cajones ? 0 : -ancho / 2 + 0.02 + (i + 0.5) * ((ancho - 0.04) / n);
      const y = cajones ? 0.1 + (i + 0.5) * (hueco / n) : 0.1 + hueco / 2;
      return [
        caja(w, h, 0.02, mat(color, { roughness: 0.65 }), [x, y, fondo / 2 - 0.01], undefined, 0.008),
        tirador(x, y + h / 2 - 0.05, fondo / 2 + 0.012, Math.min(0.16, w * 0.5))
      ];
    })
  ];
}

export function silla({ madera = C.maderaClara, asiento = C.terracotaClara, respaldo = 'barrotes' } = {}) {
  const m = mat(madera);
  return [
    ...patas(0.36, 0.34, 0.42, m, 0.024),
    caja(0.44, 0.04, 0.42, m, [0, 0.43, 0]),
    cojin(0.4, 0.06, 0.38, asiento, [0, 0.475, 0.01]),
    ...(respaldo === 'tapizado'
      ? [cojin(0.44, 0.48, 0.09, asiento, [0, 0.74, -0.19], [-0.1, 0, 0])]
      : [
          ...enLados((l) => cilindro(0.018, 0.02, 0.46, m, [l * 0.19, 0.66, -0.2], [-0.08, 0, 0], 12)),
          ...[-0.09, 0, 0.09].map((x) => cilindro(0.01, 0.01, 0.38, m, [x, 0.64, -0.2], [-0.08, 0, 0], 8)),
          caja(0.44, 0.09, 0.035, m, [0, 0.87, -0.22], [-0.08, 0, 0], 0.016)
        ])
  ];
}
