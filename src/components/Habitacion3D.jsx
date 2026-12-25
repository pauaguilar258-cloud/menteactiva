import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { crearAzar } from '../utils/azar';
import { CIELOS, momentoDelDia } from '../utils/momento';
import { prefiereQuietud } from '../utils/movimiento';
import { crearMueble3D, liberarMueble3D, lienzo } from './muebles3D';

export const OBJETOS_PARED_ID = new Set([
  'reloj-cuco',
  'cuadro-paisaje',
  'pizarra-notas',
  'guirnalda-luces'
]);

export const VISTA_INICIAL = { azimuth: Math.PI / 4, polar: 1.0, distance: 16 };

const RADIO_POR_OBJETO = {
  'alfombra-tejida': 1.35,
  'tapete-redondo': 1.1,
  'planta-monstera': 0.42,
  'bonsai-calma': 0.42,
  'mesita-cafe': 0.62,
  'mesita-noche': 0.46,
  'lampara-mesa': 0.34,
  'puf-cozy': 0.48,
  'chimenea-lena': 0.72,
  'silla-lectura': 0.46,
  'sofa-mullido': 0.95,
  'cama-acogedora': 1.05,
  'estanteria-libros': 0.62,
  'estanteria-baja': 0.76,
  'estanteria-alta': 0.52,
  'lampara-pie': 0.4,
  'reloj-cuco': 0.42,
  'cuadro-paisaje': 0.52,
  'pizarra-notas': 0.56,
  'guirnalda-luces': 0.86,
  'cafetera-cozy': 0.48,
  'maquina-escribir': 0.48,
  'tocadiscos-vinilo': 0.5,
  'tele-retro': 0.5,
  'acuario-peces': 0.48,
  'baul-tesoros': 0.55,
  'globo-terraqueo': 0.4,
  'piano-pared': 0.78,
  'guitarra-acustica': 0.42,
  'peluche-companero': 0.38
};

const ESCALA = 1.3;
const PARED = -5;
const BORDE = 4.95;
const ALTO_PARED = 3.7;
const ALTURA_COLGADO = 1.2;
const ALTURA_MIN = 0.2;
const ALTO_PARED_BAJA = 0.3;
const MARGEN_TECHO = 0.12;

// Las cuatro paredes: qué eje dejan fijo, dónde están y hacia dónde miran
const PAREDES = [
  { eje: 'z', en: -5, rot: 0 },
  { eje: 'x', en: -5, rot: Math.PI / 2 },
  { eje: 'x', en: 5, rot: -Math.PI / 2 },
  { eje: 'z', en: 5, rot: Math.PI }
];
const otroEje = (eje) => (eje === 'x' ? 'z' : 'x');
const DISTANCIA = { min: 7, max: 26 };
const POLAR = { min: 0.35, max: 1.42 };
const UMBRAL_ARRASTRE_PX = 5;
const MS_POR_FOTOGRAMA = 33;
const ALTURA_AL_COGER = 0.12;

// Rapidez con la que cada cosa llega a su sitio, por segundo
const RITMO = { camara: 9, mueble: 11, arrastre: 22, tamano: 8, pared: 7, anillo: 12 };

const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

function pctAMundo(xPct, yPct) {
  return {
    x: (((Number(xPct) || 50) - 50) / 36) * 4.85,
    z: (((Number(yPct) || 50) - 50) / 32) * 4.85
  };
}

function mundoAPct(x, z) {
  return {
    x: limitar(Math.round((x / 4.85) * 36 + 50), 10, 90),
    y: limitar(Math.round((z / 4.85) * 32 + 50), 14, 86)
  };
}

// Lo colgado se pega a la pared más cercana, o a la indicada
function ajustarALaSala(id, x, z, rot = 0, paredElegida) {
  const radio = (RADIO_POR_OBJETO[id] ?? 0.45) * ESCALA;
  const dentro = (v) => limitar(v, PARED + radio, BORDE - radio);
  const sitio = { x: dentro(x), z: dentro(z), rot };
  if (!OBJETOS_PARED_ID.has(id)) return sitio;

  const punto = { x, z };
  const lejania = ({ eje, en }) => Math.abs(punto[eje] - en);
  const pared = paredElegida ?? PAREDES.reduce((a, b) => (lejania(b) < lejania(a) ? b : a));
  return { ...sitio, [pared.eje]: pared.en, rot: pared.rot, pared };
}

// ---------- La sala ----------
function texturaSuelo() {
  const azar = crearAzar(7);
  const textura = lienzo(1024, 1024, (c, w, h) => {
    const tonos = ['#d3a878', '#cb9e6d', '#d9b184', '#c89a69', '#d0a374'];
    const filas = 12;
    const alto = h / filas;
    for (let f = 0; f < filas; f += 1) {
      let x = -azar() * 300;
      while (x < w) {
        const largo = 260 + azar() * 220;
        c.fillStyle = tonos[Math.floor(azar() * tonos.length)];
        c.fillRect(x, f * alto, largo, alto);
        c.strokeStyle = 'rgba(110,68,35,.10)';
        c.lineWidth = 2;
        for (let v = 0; v < 4; v += 1) {
          const y = f * alto + 10 + azar() * (alto - 20);
          c.beginPath();
          c.moveTo(x + 8, y);
          c.bezierCurveTo(x + largo * 0.3, y + azar() * 14 - 7, x + largo * 0.6, y + azar() * 14 - 7, x + largo - 8, y);
          c.stroke();
        }
        c.fillStyle = 'rgba(95,58,32,.38)';
        c.fillRect(x, f * alto, 2.5, alto);
        x += largo;
      }
      c.fillStyle = 'rgba(95,58,32,.38)';
      c.fillRect(0, f * alto, w, 2.5);
    }
  });
  return textura;
}

function texturaPapel() {
  const textura = lienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#f1e4cb';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(214,190,152,.28)';
    c.fillRect(0, 0, w / 2, h);
    [[64, 64], [192, 192]].forEach(([x, y]) => {
      c.strokeStyle = 'rgba(147,168,131,.75)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y + 24);
      c.lineTo(x, y - 14);
      c.stroke();
      c.fillStyle = 'rgba(147,168,131,.75)';
      [[-9, 8, -0.7], [9, 0, 0.7], [-8, -9, -0.7], [0, -22, 0]].forEach(([dx, dy, giro]) => {
        c.beginPath();
        c.ellipse(x + dx, y + dy, 5, 10, giro, 0, Math.PI * 2);
        c.fill();
      });
    });
  });
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

function texturaCielo(esVela) {
  const momento = esVela ? 'noche' : momentoDelDia();
  const c = CIELOS[momento];
  return lienzo(512, 400, (p, w, h) => {
    p.fillStyle = c.cielo;
    p.fillRect(0, 0, w, h);
    p.fillStyle = c.luz;
    p.beginPath();
    p.arc(360, 110, 38, 0, Math.PI * 2);
    p.fill();
    if (momento === 'noche') {
      p.fillStyle = c.cielo;
      p.beginPath();
      p.arc(376, 100, 32, 0, Math.PI * 2);
      p.fill();
      p.fillStyle = c.luz;
      [[70, 60], [150, 120], [220, 50], [290, 170], [450, 190], [110, 190], [470, 50]].forEach(([x, y]) => {
        p.fillRect(x, y, 5, 5);
      });
    }
    [[c.monte, 270, 44, 0.013, 1], [c.monte2, 325, 22, 0.021, 3]].forEach(([color, y, amplitud, frecuencia, fase]) => {
      p.fillStyle = color;
      p.beginPath();
      p.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) p.lineTo(x, y + Math.sin(x * frecuencia + fase) * amplitud);
      p.lineTo(w, h);
      p.fill();
    });
  });
}

function crearVentana(materiales) {
  const g = new THREE.Group();
  const poner = (w, h, d, material, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    malla.position.set(x, y, z);
    malla.castShadow = true;
    malla.receiveShadow = true;
    g.add(malla);
  };
  const vista = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), materiales.vista);
  vista.position.z = 0.015;
  g.add(vista);
  poner(2.14, 0.13, 0.12, materiales.madera, 0, 0.8, 0.05);
  poner(0.13, 1.7, 0.12, materiales.madera, -1.0, 0, 0.05);
  poner(0.13, 1.7, 0.12, materiales.madera, 1.0, 0, 0.05);
  poner(0.055, 1.5, 0.06, materiales.madera, 0, 0, 0.04);
  poner(1.9, 0.055, 0.06, materiales.madera, 0, 0.12, 0.04);
  poner(2.4, 0.09, 0.32, materiales.madera, 0, -0.83, 0.15);

  // Cortinas con pliegues
  [-1, 1].forEach((lado) => {
    const tela = new THREE.PlaneGeometry(0.62, 2.1, 30, 1);
    const pos = tela.attributes.position;
    for (let i = 0; i < pos.count; i += 1) pos.setZ(i, Math.sin(pos.getX(i) * 42) * 0.035);
    tela.computeVertexNormals();
    const cortina = new THREE.Mesh(tela, materiales.cortina);
    cortina.position.set(lado * 1.2, -0.03, 0.2);
    cortina.castShadow = true;
    g.add(cortina);
  });
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.2, 12), materiales.madera);
  barra.rotation.z = Math.PI / 2;
  barra.position.set(0, 1.04, 0.2);
  g.add(barra);
  [-1.62, 1.62].forEach((x) => {
    const remate = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), materiales.madera);
    remate.position.set(x, 1.04, 0.2);
    g.add(remate);
  });
  return g;
}

function crearPuerta(materiales) {
  const g = new THREE.Group();
  const poner = (w, h, d, material, x, y, z) => {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    malla.position.set(x, y, z);
    malla.receiveShadow = true;
    g.add(malla);
  };
  poner(1.5, 2.85, 0.08, materiales.puerta, 0, 1.425, 0.04);
  poner(0.14, 2.95, 0.14, materiales.madera, -0.8, 1.475, 0.07);
  poner(0.14, 2.95, 0.14, materiales.madera, 0.8, 1.475, 0.07);
  poner(1.84, 0.16, 0.16, materiales.madera, 0, 2.98, 0.08);
  [-0.33, 0.33].forEach((x) => {
    poner(0.5, 1.05, 0.03, materiales.panel, x, 2.1, 0.09);
    poner(0.5, 0.95, 0.03, materiales.panel, x, 0.85, 0.09);
  });
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), materiales.pomo);
  pomo.position.set(0.63, 1.42, 0.14);
  g.add(pomo);
  return g;
}

// Una pared de 10 m mirando hacia +z, con zócalo de madera, papel pintado y su ventana o puerta.
// Se puede cortar a cualquier altura, para bajarla cuando queda entre la cámara y la sala.
function crearPared(materiales, hueco) {
  const pared = new THREE.Group();
  const poner = (geometria, material, x, y, z) => {
    const malla = new THREE.Mesh(geometria, material);
    malla.position.set(x, y, z);
    malla.receiveShadow = true;
    pared.add(malla);
    return malla;
  };
  const ancho = 10.6;
  poner(new THREE.BoxGeometry(ancho, ALTO_PARED + 0.35, 0.3), materiales.muro, 0, ALTO_PARED / 2 - 0.175, -0.155);
  const frente = poner(new THREE.PlaneGeometry(10, ALTO_PARED), materiales.papel, 0, ALTO_PARED / 2, 0);
  const uv = frente.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * 10, uv.getY(i) * 3.7);
  poner(new THREE.BoxGeometry(10, 0.95, 0.03), materiales.friso, 0, 0.475, 0.005);
  for (let i = 0; i < 20; i += 1) {
    poner(new THREE.BoxGeometry(0.025, 0.72, 0.012), materiales.junta, -4.75 + i * 0.5, 0.53, 0.02);
  }
  poner(new THREE.BoxGeometry(10, 0.07, 0.08), materiales.moldura, 0, 0.97, 0.03);
  poner(new THREE.BoxGeometry(10, 0.16, 0.06), materiales.moldura, 0, 0.08, 0.02);
  pared.add(hueco);

  const remate = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.1, 0.38), materiales.remate);
  remate.position.z = -0.13;
  pared.add(remate);
  return { pared, remate };
}

function crearSala(esVela) {
  const sala = new THREE.Group();
  const m = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const cielo = texturaCielo(esVela);
  const dibujoPapel = texturaPapel();
  // Cada pared tiene sus materiales porque cada una se corta a su altura
  const crearMateriales = (corte) => {
    const c = (color, extra) => m(color, { clippingPlanes: [corte], ...extra });
    return {
      muro: c('#dcc7a4'),
      papel: c('#ffffff', { map: dibujoPapel }),
      friso: c('#e9d9bd'),
      junta: c('#d2bd9a'),
      moldura: c('#f3e7d0'),
      madera: c('#9a653a'),
      puerta: c('#b98254'),
      panel: c('#a87247'),
      pomo: c('#d9ab52', { roughness: 0.4, metalness: 0.4 }),
      cortina: c('#dc9f7e', { side: THREE.DoubleSide, roughness: 1 }),
      vista: new THREE.MeshBasicMaterial({ map: cielo, clippingPlanes: [corte] }),
      remate: m('#9a653a')
    };
  };

  const base = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 10.6), m('#8a5a35'));
  base.position.y = -0.18;
  const tarima = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), m('#ffffff', { map: texturaSuelo(), roughness: 0.7 }));
  tarima.rotation.x = -Math.PI / 2;
  tarima.receiveShadow = true;
  sala.add(base, tarima);

  const ventanaEn = (x) => (materiales) => {
    const ventana = crearVentana(materiales);
    ventana.position.set(x, 2.2, 0);
    return ventana;
  };
  const puertaEn = (x) => (materiales) => {
    const puerta = crearPuerta(materiales);
    puerta.position.x = x;
    return puerta;
  };
  const huecos = [ventanaEn(2.9), ventanaEn(-2.6), ventanaEn(0), puertaEn(2.4)];

  const paredes = PAREDES.map((datos, i) => {
    const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), ALTO_PARED);
    const materiales = crearMateriales(corte);
    const { pared, remate } = crearPared(materiales, huecos[i](materiales));
    pared.position[datos.eje] = datos.en;
    pared.rotation.y = datos.rot;
    // Al sol le quedan por delante estas dos: si dieran sombra, caería sobre el suelo
    if (datos.en > 0) {
      pared.traverse((o) => {
        o.castShadow = false;
      });
    }
    sala.add(pared);
    return { ...datos, corte, remate, subida: true };
  });
  return { sala, paredes };
}

function crearLuces(esVela) {
  const cielo = new THREE.HemisphereLight(esVela ? '#8f8aa3' : '#fff7ea', esVela ? '#6a4630' : '#d9b48a', esVela ? 1.0 : 1.9);
  const sol = new THREE.DirectionalLight(esVela ? '#b9b8dc' : '#ffeccb', esVela ? 0.7 : 2.0);
  sol.position.set(5.5, 10, 7.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 5;
  // De noche queda una luz cálida general para que se vea todo aunque no haya lámparas
  const calor = new THREE.PointLight('#ffbe7a', esVela ? 14 : 0, 14, 1.5);
  calor.position.set(0.5, 3.4, 0.5);
  return [cielo, sol, calor];
}

export default function Habitacion3D({
  colocados = {},
  muebleSeleccionadoId = null,
  esVela = false,
  camaraVista = VISTA_INICIAL,
  onSeleccionarMueble,
  onMoverMueble,
  onActualizarCamara
}) {
  const contenedorRef = useRef(null);
  const motorRef = useRef(null);
  const avisosRef = useRef({});

  useEffect(() => {
    avisosRef.current = { onSeleccionarMueble, onMoverMueble, onActualizarCamara };
  });

  // Escena, cámara y gestos
  useEffect(() => {
    const contenedor = contenedorRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.localClippingEnabled = true;
    const dom = renderer.domElement;
    dom.style.display = 'block';
    contenedor.replaceChildren(dom);

    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const { sala, paredes } = crearSala(esVela);
    const muebles = new THREE.Group();
    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(0.93, 1, 56),
      new THREE.MeshBasicMaterial({ color: '#e0a24a', transparent: true, opacity: 0, depthWrite: false })
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.y = 0.07;
    anillo.visible = false;
    escena.add(sala, muebles, anillo, ...crearLuces(esVela));

    const quieto = prefiereQuietud();
    const modelos = new Map();
    let sucio = true;
    const motor = {
      muebles,
      modelos,
      elegido: null,
      recienAbierta: true,
      vista: { ...VISTA_INICIAL },
      objetivo: { ...VISTA_INICIAL },
      arrastrando: null,
      repintar(conSombras = false) {
        sucio = true;
        if (conSombras) renderer.shadowMap.needsUpdate = true;
      }
    };
    motorRef.current = motor;
    renderer.shadowMap.needsUpdate = true;

    // ---------- Gestos ----------
    const rayo = new THREE.Raycaster();
    const puntero = new THREE.Vector2();
    const golpe = new THREE.Vector3();
    const planos = PAREDES.map(
      ({ eje, en }) => new THREE.Plane(new THREE.Vector3(eje === 'x' ? 1 : 0, 0, eje === 'z' ? 1 : 0), -en)
    );
    const planoSuelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const dedos = new Map();
    let gesto = null;
    let separacion = 0;

    const apuntar = (e) => {
      const r = dom.getBoundingClientRect();
      puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      rayo.setFromCamera(puntero, camara);
    };

    const muebleBajoElDedo = () => {
      let objeto = rayo.intersectObjects(muebles.children.filter((m) => m.visible && !m.userData.seVa), true)[0]?.object;
      while (objeto && !objeto.userData.muebleId) objeto = objeto.parent;
      return objeto || null;
    };

    // Punto de la pared o del suelo al que se está apuntando
    const puntoDeApoyo = (id) => {
      if (!OBJETOS_PARED_ID.has(id)) {
        return rayo.ray.intersectPlane(planoSuelo, golpe) ? { x: golpe.x, y: 0, z: golpe.z } : null;
      }
      // De las paredes a la vista, la que se señala o la que queda más cerca del dedo
      let mejor = null;
      PAREDES.forEach((pared, i) => {
        if (!paredes[i].subida || !rayo.ray.intersectPlane(planos[i], golpe)) return;
        const fuera = Math.max(0, Math.abs(golpe[otroEje(pared.eje)]) - BORDE);
        if (!mejor || fuera < mejor.fuera) mejor = { x: golpe.x, y: golpe.y, z: golpe.z, pared, fuera };
      });
      return mejor;
    };

    const distanciaEntreDedos = () => {
      const [a, b] = [...dedos.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const alBajar = (e) => {
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dom.setPointerCapture(e.pointerId);
      if (dedos.size === 2) {
        if (gesto?.tipo === 'mueble') terminarMueble();
        gesto = { tipo: 'pellizco' };
        separacion = distanciaEntreDedos();
        return;
      }
      if (dedos.size > 2) return;

      apuntar(e);
      const mueble = muebleBajoElDedo();
      gesto = { tipo: mueble ? 'mueble' : 'camara', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, movido: false };
      if (mueble) {
        const id = mueble.userData.muebleId;
        const apoyo = puntoDeApoyo(id);
        Object.assign(gesto, {
          id,
          mueble,
          // Se conserva la distancia al dedo para que el objeto no salte al cogerlo
          dx: apoyo ? mueble.position.x - apoyo.x : 0,
          dy: apoyo ? mueble.position.y - apoyo.y : 0,
          dz: apoyo ? mueble.position.z - apoyo.z : 0,
          rot: mueble.userData.sitio.rot,
          pared: apoyo?.pared,
          destino: null
        });
        avisosRef.current.onSeleccionarMueble?.(id);
      }
    };

    const alMover = (e) => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!gesto) return;

      if (gesto.tipo === 'pellizco') {
        if (dedos.size < 2) return;
        const nueva = distanciaEntreDedos();
        motor.objetivo.distance = limitar((motor.objetivo.distance * separacion) / nueva, DISTANCIA.min, DISTANCIA.max);
        separacion = nueva;
        motor.repintar();
        return;
      }

      gesto.movido ||= Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0) > UMBRAL_ARRASTRE_PX;
      if (!gesto.movido) return;

      if (gesto.tipo === 'camara') {
        motor.objetivo.azimuth -= (e.clientX - gesto.x) * 0.007;
        motor.objetivo.polar = limitar(motor.objetivo.polar - (e.clientY - gesto.y) * 0.006, POLAR.min, POLAR.max);
        gesto.x = e.clientX;
        gesto.y = e.clientY;
        motor.repintar();
        return;
      }

      apuntar(e);
      const apoyo = puntoDeApoyo(gesto.id);
      if (!apoyo) return;
      if (apoyo.pared !== gesto.pared) Object.assign(gesto, { pared: apoyo.pared, dx: 0, dz: 0 });
      const sitio = ajustarALaSala(gesto.id, apoyo.x + gesto.dx, apoyo.z + gesto.dz, gesto.rot, apoyo.pared);
      const colgado = OBJETOS_PARED_ID.has(gesto.id);
      const alt = colgado ? limitar(apoyo.y + gesto.dy, ALTURA_MIN, gesto.mueble.userData.altMax) : 0;
      gesto.mueble.userData.sitio = { x: sitio.x, y: colgado ? alt : ALTURA_AL_COGER, z: sitio.z, rot: sitio.rot };
      gesto.mueble.userData.pared = sitio.pared;
      gesto.destino = { ...mundoAPct(sitio.x, sitio.z), rot: sitio.rot, ...(colgado && { alt: Number(alt.toFixed(2)) }) };
      motor.arrastrando = gesto.id;
      motor.repintar();
    };

    const terminarMueble = () => {
      motor.arrastrando = null;
      if (gesto.destino) avisosRef.current.onMoverMueble?.(gesto.id, gesto.destino);
    };

    const alSoltar = (e) => {
      if (!dedos.delete(e.pointerId) || !gesto) return;
      if (gesto.tipo === 'mueble') terminarMueble();
      else {
        if (gesto.tipo === 'camara' && !gesto.movido) avisosRef.current.onSeleccionarMueble?.(null);
        avisosRef.current.onActualizarCamara?.({ ...motor.objetivo });
      }
      gesto = null;
    };

    const alGirarRueda = (e) => {
      e.preventDefault();
      motor.objetivo.distance = limitar(motor.objetivo.distance + e.deltaY * 0.008, DISTANCIA.min, DISTANCIA.max);
      avisosRef.current.onActualizarCamara?.({ ...motor.objetivo });
      motor.repintar();
    };

    dom.addEventListener('pointerdown', alBajar);
    dom.addEventListener('pointermove', alMover);
    dom.addEventListener('pointerup', alSoltar);
    dom.addEventListener('pointercancel', alSoltar);
    dom.addEventListener('wheel', alGirarRueda, { passive: false });

    const medidor = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = contenedor;
      if (!w || !h) return;
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
      renderer.setSize(w, h);
      motor.repintar();
    });
    medidor.observe(contenedor);

    // ---------- Pintado: solo cuando algo cambia o hay objetos con movimiento ----------
    let cuadro = 0;
    let ultimo = 0;
    // Acerca un valor a su destino al mismo ritmo en pantallas de 60 y de 120 Hz
    const acercar = (desde, hasta, ritmo, dt) => {
      const d = hasta - desde;
      return quieto || Math.abs(d) < 0.0008 ? hasta : desde + d * (1 - Math.exp(-ritmo * dt));
    };

    const moverCamara = (dt) => {
      const { vista, objetivo } = motor;
      let quedaPorMover = false;
      ['azimuth', 'polar', 'distance'].forEach((k) => {
        vista[k] = acercar(vista[k], objetivo[k], RITMO.camara, dt);
        quedaPorMover ||= vista[k] !== objetivo[k];
      });
      // En pantallas estrechas se aleja para que quepa la sala entera
      const r = vista.distance * Math.max(1, 1.2 / camara.aspect) * 1.36;
      camara.position.set(
        r * Math.sin(vista.polar) * Math.sin(vista.azimuth),
        r * Math.cos(vista.polar) + 0.55,
        r * Math.sin(vista.polar) * Math.cos(vista.azimuth)
      );
      camara.lookAt(0, 0.55, 0);
      return quedaPorMover;
    };

    // Las paredes que quedan entre la cámara y la sala se bajan
    const moverParedes = (dt) => {
      let quedaPorMover = false;
      paredes.forEach((pared) => {
        const { eje, en, corte, remate } = pared;
        pared.subida = Math.sign(en) * camara.position[eje] < Math.abs(en);
        const altura = pared.subida ? ALTO_PARED : ALTO_PARED_BAJA;
        corte.constant = motor.recienAbierta ? altura : acercar(corte.constant, altura, RITMO.pared, dt);
        remate.position.y = corte.constant + 0.05;
        quedaPorMover ||= corte.constant !== altura;
      });
      return quedaPorMover;
    };

    const moverMuebles = (dt) => {
      let quedaPorMover = false;
      modelos.forEach((modelo, id) => {
        const { sitio, pared, seVa } = modelo.userData;
        const antes = [modelo.position.x, modelo.position.y, modelo.position.z, modelo.rotation.y, modelo.scale.x];
        const ritmo = motor.arrastrando === id ? RITMO.arrastre : RITMO.mueble;
        ['x', 'y', 'z'].forEach((k) => {
          modelo.position[k] = acercar(modelo.position[k], sitio[k], ritmo, dt);
        });
        // Se gira por el lado corto
        const giro = Math.atan2(Math.sin(sitio.rot - modelo.rotation.y), Math.cos(sitio.rot - modelo.rotation.y));
        modelo.rotation.y = acercar(sitio.rot - giro, sitio.rot, ritmo, dt);

        modelo.userData.tamano = acercar(modelo.userData.tamano, seVa ? 0 : 1, RITMO.tamano, dt);
        // Lo colgado se encoge y crece a la vez que baja y sube su pared
        const asomada = pared
          ? (paredes[PAREDES.indexOf(pared)].corte.constant - ALTO_PARED_BAJA) / (ALTO_PARED - ALTO_PARED_BAJA)
          : 1;
        const tamano = modelo.userData.tamano * asomada;
        modelo.visible = tamano > 0.02;
        modelo.scale.setScalar(ESCALA * Math.max(tamano, 0.02));

        const ahora = [modelo.position.x, modelo.position.y, modelo.position.z, modelo.rotation.y, modelo.scale.x];
        quedaPorMover ||= ahora.some((v, i) => v !== antes[i]);
        if (seVa && modelo.userData.tamano === 0) {
          muebles.remove(modelo);
          liberarMueble3D(modelo);
          modelos.delete(id);
        }
      });
      if (quedaPorMover) renderer.shadowMap.needsUpdate = true;
      return quedaPorMover;
    };

    const moverAnillo = (dt) => {
      const elegido = modelos.get(motor.elegido);
      const enSuelo = elegido && !OBJETOS_PARED_ID.has(motor.elegido);
      if (enSuelo) {
        anillo.position.x = elegido.position.x;
        anillo.position.z = elegido.position.z;
        anillo.scale.setScalar((RADIO_POR_OBJETO[motor.elegido] ?? 0.45) * ESCALA * 1.2);
      }
      const opacidad = enSuelo ? 0.9 : 0;
      anillo.material.opacity = acercar(anillo.material.opacity, opacidad, RITMO.anillo, dt);
      anillo.visible = anillo.material.opacity > 0;
      return anillo.material.opacity !== opacidad;
    };

    const pintar = (ahora) => {
      cuadro = requestAnimationFrame(pintar);
      const conVida = !quieto && [...modelos.values()].some((m) => m.userData.animar);
      if (!sucio && (!conVida || ahora - ultimo < MS_POR_FOTOGRAMA)) return;
      // Tras un rato en reposo, o si el iPad se atasca, se sigue desde donde estaba sin dar un salto
      const dt = Math.min((ahora - ultimo) / 1000, 0.034);
      ultimo = ahora;
      sucio = [moverCamara, moverParedes, moverMuebles, moverAnillo].map((mover) => mover(dt)).some(Boolean);
      motor.recienAbierta = false;
      if (!quieto) modelos.forEach((m) => m.userData.animar?.(ahora / 1000));
      renderer.render(escena, camara);
    };
    cuadro = requestAnimationFrame(pintar);

    return () => {
      cancelAnimationFrame(cuadro);
      medidor.disconnect();
      modelos.forEach(liberarMueble3D);
      escena.traverse((o) => {
        if (muebles.getObjectById(o.id)) return;
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose?.();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      motorRef.current = null;
    };
  }, [esVela]);

  useEffect(() => {
    const motor = motorRef.current;
    // Al centrar se vuelve por el camino corto, sin deshacer todas las vueltas dadas
    const vueltas = Math.round((motor.vista.azimuth - camaraVista.azimuth) / (Math.PI * 2));
    const yaEsta = camaraVista.azimuth === motor.objetivo.azimuth;
    motor.objetivo = { ...camaraVista, azimuth: camaraVista.azimuth + (yaEsta ? 0 : vueltas * Math.PI * 2) };
    if (motor.recienAbierta) motor.vista = { ...motor.objetivo };
    motor.repintar();
  }, [camaraVista, esVela]);

  // Objetos colocados: solo se construye lo nuevo y se mueve lo que ya estaba
  useEffect(() => {
    const motor = motorRef.current;
    const { modelos, muebles } = motor;

    modelos.forEach((modelo, id) => {
      modelo.userData.seVa = !colocados[id];
    });

    Object.entries(colocados).forEach(([id, sitio]) => {
      let modelo = modelos.get(id);
      const esNuevo = !modelo;
      if (esNuevo) {
        modelo = crearMueble3D(id, { conLuz: true });
        modelo.scale.setScalar(ESCALA);
        modelo.userData.muebleId = id;
        modelo.userData.altMax = ALTO_PARED - MARGEN_TECHO - new THREE.Box3().setFromObject(modelo).max.y;
        if (modelo.userData.luz) modelo.userData.luz.intensity = modelo.userData.fuerzaLuz * (esVela ? 2.2 : 0.7);
        // Lo que ya estaba al abrir la sala sale puesto; lo que se añade después crece en su sitio
        modelo.userData.tamano = motor.recienAbierta ? 1 : 0;
        modelos.set(id, modelo);
        muebles.add(modelo);
      }
      if (motor.arrastrando === id) return;
      const { x, z } = pctAMundo(sitio.x, sitio.y);
      const { x: px, z: pz, rot, pared } = ajustarALaSala(id, x, z, Number(sitio.rot) || 0);
      const y = OBJETOS_PARED_ID.has(id)
        ? limitar(Number(sitio.alt ?? ALTURA_COLGADO), ALTURA_MIN, modelo.userData.altMax)
        : 0;
      modelo.userData.sitio = { x: px, y, z: pz, rot };
      modelo.userData.pared = pared;
      if (esNuevo) {
        modelo.position.set(px, y, pz);
        modelo.rotation.y = rot;
      }
    });

    motor.elegido = muebleSeleccionadoId;
    motor.repintar(true);
  }, [colocados, muebleSeleccionadoId, esVela]);

  return <div ref={contenedorRef} className="w-full h-full touch-none cursor-grab active:cursor-grabbing" />;
}
