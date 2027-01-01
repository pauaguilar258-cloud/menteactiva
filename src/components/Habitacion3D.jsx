import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Lock } from 'lucide-react';
import { habitacion, plantaDe } from '../data/casa';
import { seCuelga, tipoDe } from '../data/muebles';
import { salaDe } from '../utils/casa';
import { prefiereQuietud } from '../utils/movimiento';
import {
  ESCALA, aLoAnchoDe, ajustarALaSala, juntarAlVecino, limitar, medidasDe, mundoAPct, pctAMundo
} from './colocacion3D';
import { crearMueble3D, liberarMueble3D, pintarMueble3D } from './muebles3D';
import {
  ALTO_ARCO, ALTO_PARED, centroDe, crearLuces, crearParcela, crearSala, crearSolar, liberarSala, liberarTexturas, salaEn
} from './salas3D';

export const VISTA_CASA = { azimuth: Math.PI / 4, polar: 0.86, distance: 50, x: -0.2, z: 0.4, lente: 18 };
// Cuanto más grande es la habitación, desde más lejos se mira
const distanciaDeSala = (id) => {
  const { ancho, fondo } = plantaDe(id);
  return Math.max(10.5, 16 * Math.max((ancho + fondo) / 21.2, Math.max(ancho, fondo) / 13));
};
export const vistaDeSala = (id, azimuth = VISTA_CASA.azimuth) => ({ azimuth, polar: 0.95, distance: distanciaDeSala(id), lente: 34, ...centroDe(id) });
export const distanciasDeSala = (id) => ({ min: 6, max: distanciaDeSala(id) * 1.5 });
const DISTANCIA_CASA = { min: 36, max: 60 };

// Lo que hay que pasarse del tope para cambiar entre la casa y una habitación
const TIRON = 2;

const ALTURA_COLGADO = 1.2;
const ALTURA_MIN = 0.2;
const MARGEN_TECHO = 0.12;
// Al ver la casa entera las paredes se quedan más bajas, para que no tapen la habitación de detrás
const PARED_DE_LEJOS = { interior: 0.4, exterior: 0.82 };
// Lo colgado se ve desde que la pared llega a esta altura, y del todo un poco más arriba
const COLGADO_ASOMA = { desde: 1.9, hasta: 2.8 };
const POLAR = { min: 0.35, max: 1.42 };
const UMBRAL_ARRASTRE_PX = 5;
const MS_POR_FOTOGRAMA = 33;
const MAX_CON_VIDA_DE_LEJOS = 60;
const MS_DE_MONTAJE = 20;
const ALTURA_AL_COGER = 0.12;
const MS_FUNDIDO = 420;

// Rapidez con la que cada cosa llega a su sitio, por segundo
const RITMO = { camara: 6, mueble: 11, arrastre: 22, tamano: 8, pared: 7, anillo: 12 };

export default function Habitacion3D({
  habitaciones,
  foco = null,
  colocados = {},
  colores = {},
  muebleSeleccionadoId = null,
  esVela = false,
  camaraVista = VISTA_CASA,
  onEnfocar,
  onSeleccionarMueble,
  onMoverMueble,
  onActualizarCamara
}) {
  const contenedorRef = useRef(null);
  const motorRef = useRef(null);
  const avisosRef = useRef({});
  const rotulosRef = useRef({});

  useEffect(() => {
    avisosRef.current = { onEnfocar, onSeleccionarMueble, onMoverMueble, onActualizarCamara };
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
    const camara = new THREE.PerspectiveCamera(34, 1, 1, 400);
    const muebles = new THREE.Group();
    const parcela = crearParcela();
    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(0.93, 1, 56),
      new THREE.MeshBasicMaterial({ color: '#e0a24a', transparent: true, opacity: 0, depthWrite: false })
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.y = 0.07;
    anillo.visible = false;
    escena.add(parcela, muebles, anillo);

    const quieto = prefiereQuietud();
    const modelos = new Map();
    let sucio = true;
    const motor = {
      muebles,
      modelos,
      porMontar: [],
      montar: null,
      escena,
      salas: new Map(),
      foco: null,
      lamparas: [],
      fuerzaLamparas: 1,
      elegido: null,
      recienAbierta: true,
      vista: { ...VISTA_CASA },
      objetivo: { ...VISTA_CASA },
      contadas: new WeakSet(),
      arrastrando: null,
      repintar(conSombras = false) {
        sucio = true;
        if (conSombras) renderer.shadowMap.needsUpdate = true;
      },
      // Deja encima una foto de lo que se veía, que se va fundiendo con lo nuevo
      fundir() {
        if (quieto || motor.recienAbierta) return;
        renderer.render(escena, camara);
        const foto = document.createElement('canvas');
        foto.width = dom.width;
        foto.height = dom.height;
        foto.getContext('2d').drawImage(dom, 0, 0);
        foto.className = 'absolute inset-0 w-full h-full pointer-events-none';
        contenedor.append(foto);
        const salida = foto.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MS_FUNDIDO, easing: 'ease-in-out' });
        salida.onfinish = () => foto.remove();
      }
    };
    motorRef.current = motor;

    // ---------- Gestos ----------
    const rayo = new THREE.Raycaster();
    const puntero = new THREE.Vector2();
    const golpe = new THREE.Vector3();
    const planoPared = new THREE.Plane();
    const planoSuelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const dedos = new Map();
    let gesto = null;
    let separacion = 0;

    const apuntar = (clientX, clientY) => {
      const r = dom.getBoundingClientRect();
      puntero.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      rayo.setFromCamera(puntero, camara);
    };

    const muebleBajoElDedo = () => {
      let objeto = rayo.intersectObjects(muebles.children.filter((m) => m.visible && !m.userData.seVa), true)[0]?.object;
      while (objeto && !objeto.userData.muebleId) objeto = objeto.parent;
      return objeto || null;
    };

    const enElSuelo = () => (rayo.ray.intersectPlane(planoSuelo, golpe) ? { x: golpe.x, y: 0, z: golpe.z } : null);

    const salaBajoElDedo = () => {
      const mueble = muebleBajoElDedo();
      if (mueble) return mueble.userData.sala;
      const punto = enElSuelo();
      return punto && salaEn(punto.x, punto.z);
    };

    // De las paredes a la vista de la habitación, la que se señala o la que queda más cerca del dedo
    const enUnaPared = (sala) => {
      const { paredes, centro } = motor.salas.get(sala);
      let mejor = null;
      paredes.forEach((pared) => {
        planoPared.normal.set(pared.eje === 'x' ? 1 : 0, 0, pared.eje === 'z' ? 1 : 0);
        planoPared.constant = -(pared.en + centro[pared.eje]);
        if (!pared.subida || pared.valla || !rayo.ray.intersectPlane(planoPared, golpe)) return;
        const d = aLoAnchoDe(pared, { x: golpe.x - centro.x, z: golpe.z - centro.z });
        const fuera = Math.max(0, pared.desde - d, d - pared.hasta);
        if (!mejor || fuera < mejor.fuera) mejor = { x: golpe.x, y: golpe.y, z: golpe.z, pared, fuera };
      });
      return mejor;
    };

    const puntoDeApoyo = (id, sala) => (seCuelga(id) ? enUnaPared(sala) : enElSuelo());

    // Al acercarse mucho a la casa se entra en una habitación, y al alejarse de ella se vuelve a ver entera
    const cambiarDistancia = (distancia, clientX, clientY) => {
      const { min, max } = motor.foco ? distanciasDeSala(motor.foco) : DISTANCIA_CASA;
      motor.objetivo.distance = limitar(distancia, motor.foco ? min : min - TIRON, motor.foco ? max + TIRON : max);
      motor.repintar();
      if (motor.foco && distancia >= max + TIRON) avisosRef.current.onEnfocar?.(null);
      else if (!motor.foco && distancia <= min - TIRON) {
        apuntar(clientX, clientY);
        const sala = salaBajoElDedo();
        if (sala) avisosRef.current.onEnfocar?.(sala);
        return Boolean(sala);
      } else return false;
      return true;
    };

    const contarVista = () => {
      const vista = { ...motor.objetivo };
      motor.contadas.add(vista);
      avisosRef.current.onActualizarCamara?.(vista);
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

      apuntar(e.clientX, e.clientY);
      const debajo = motor.foco && muebleBajoElDedo();
      // Solo se cogen los muebles de la habitación en la que se está
      const mueble = debajo?.userData.sala === motor.foco ? debajo : null;
      const rotulo = e.target.closest('[data-sala]')?.dataset.sala;
      gesto = { tipo: mueble ? 'mueble' : 'camara', rotulo, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, movido: false };
      if (mueble) {
        const id = mueble.userData.muebleId;
        const apoyo = puntoDeApoyo(id, motor.foco);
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
        const [a, b] = [...dedos.values()];
        // Cambiar entre la casa y una habitación termina el gesto, para no pasarse de largo
        if (cambiarDistancia((motor.objetivo.distance * separacion) / nueva, (a.x + b.x) / 2, (a.y + b.y) / 2)) gesto = null;
        separacion = nueva;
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
      arrastrarMueble(e);
    };

    const arrastrarMueble = (e) => {
      const { id, mueble, rot } = gesto;
      const tipo = tipoDe(id);
      const colgado = seCuelga(id);
      apuntar(e.clientX, e.clientY);
      const apoyo = puntoDeApoyo(id, mueble.userData.sala);
      if (!apoyo) return;
      if (apoyo.pared !== gesto.pared) Object.assign(gesto, { pared: apoyo.pared, dx: 0, dz: 0 });

      const x = apoyo.x + gesto.dx;
      const z = apoyo.z + gesto.dz;
      // Lo del suelo puede pasar a cualquier otra habitación abierta
      const debajo = colgado ? null : salaEn(x, z);
      const sala = motor.salas.get(debajo)?.abierta ? debajo : mueble.userData.sala;
      const { centro } = motor.salas.get(sala);
      let local = ajustarALaSala(sala, tipo, x - centro.x, z - centro.z, rot, { pared: apoyo.pared });
      if (!colgado) {
        const vecinos = [...modelos]
          .filter(([otro, m]) => otro !== id && m.userData.sala === sala && !seCuelga(otro))
          .map(([otro, { userData: { sitio } }]) => ({ ...sitio, tipo: tipoDe(otro), x: sitio.x - centro.x, z: sitio.z - centro.z }));
        local = ajustarALaSala(sala, tipo, ...juntarAlVecino(sala, tipo, local, vecinos), rot);
      }
      const alt = colgado ? limitar(apoyo.y + gesto.dy, ALTURA_MIN, mueble.userData.altMax) : 0;
      Object.assign(mueble.userData, {
        sala,
        pared: local.pared,
        sitio: { x: centro.x + local.x, y: colgado ? alt : ALTURA_AL_COGER, z: centro.z + local.z, rot: local.rot }
      });
      gesto.destino = { ...mundoAPct(local.x, local.z), rot: local.rot, sala, ...(colgado && { alt: Number(alt.toFixed(2)) }) };
      motor.arrastrando = id;
      motor.repintar();
    };

    const terminarMueble = () => {
      motor.arrastrando = null;
      if (gesto.destino) avisosRef.current.onMoverMueble?.(gesto.id, gesto.destino);
    };

    const alSoltar = (e) => {
      if (!dedos.delete(e.pointerId) || !gesto) return;
      if (gesto.tipo === 'mueble') terminarMueble();
      else if (gesto.tipo === 'camara' && !gesto.movido) {
        apuntar(e.clientX, e.clientY);
        const sala = gesto.rotulo ?? salaBajoElDedo();
        if (sala && sala !== motor.foco) avisosRef.current.onEnfocar?.(sala);
        else avisosRef.current.onSeleccionarMueble?.(null);
      } else contarVista();
      gesto = null;
    };

    const alGirarRueda = (e) => {
      e.preventDefault();
      const paso = motor.foco ? 0.008 : 0.02;
      const cambia = cambiarDistancia(motor.objetivo.distance + e.deltaY * paso, e.clientX, e.clientY);
      if (!cambia) contarVista();
    };

    // Se escucha en el marco, para que los gestos funcionen también si empiezan sobre un rótulo
    const marco = contenedor.parentElement;
    const escucha = new AbortController();
    const { signal } = escucha;
    marco.addEventListener('pointerdown', alBajar, { signal });
    marco.addEventListener('pointermove', alMover, { signal });
    marco.addEventListener('pointerup', alSoltar, { signal });
    marco.addEventListener('pointercancel', alSoltar, { signal });
    marco.addEventListener('wheel', alGirarRueda, { passive: false, signal });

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
      Object.keys(objetivo).forEach((k) => {
        vista[k] = acercar(vista[k], objetivo[k], RITMO.camara, dt);
        quedaPorMover ||= vista[k] !== objetivo[k];
      });
      // En pantallas estrechas se aleja para que quepa todo
      const r = (vista.distance * Math.max(1, 1.2 / camara.aspect) * 0.416) / Math.tan(THREE.MathUtils.degToRad(vista.lente / 2));
      camara.fov = vista.lente;
      camara.updateProjectionMatrix();
      camara.position.set(
        vista.x + r * Math.sin(vista.polar) * Math.sin(vista.azimuth),
        r * Math.cos(vista.polar) + 0.55,
        vista.z + r * Math.sin(vista.polar) * Math.cos(vista.azimuth)
      );
      camara.lookAt(vista.x, 0.55, vista.z);
      camara.updateMatrixWorld();
      return quedaPorMover;
    };

    // Las paredes que quedan por delante se bajan: las de cada habitación hacia la cámara y, al mirar una
    // habitación de cerca, todas las que hay antes de llegar a ella
    const moverParedes = (dt) => {
      let quedaPorMover = false;
      const mirada = motor.foco && plantaDe(motor.foco);
      const { azimuth } = motor.vista;
      motor.salas.forEach(({ paredes, centro }, id) => {
        const tapa = ({ eje, en, desde, hasta, sentido }) => {
          if (!mirada || id === motor.foco) return false;
          const medio = ((desde + hasta) / 2) * sentido;
          const x = centro.x + (eje === 'x' ? en : medio);
          const z = centro.z + (eje === 'z' ? en : medio);
          return (x - limitar(x, mirada.x0, mirada.x1)) * Math.sin(azimuth) + (z - limitar(z, mirada.z0, mirada.z1)) * Math.cos(azimuth) > 0.05;
        };
        paredes.forEach((pared) => {
          const { eje, en, corte, remate, dintel, alto, bajo, valla, interior } = pared;
          pared.subida = !tapa(pared) && Math.sign(en) * (camara.position[eje] - centro[eje]) < Math.abs(en);
          const entera = id === motor.foco || valla ? alto : alto * PARED_DE_LEJOS[interior ? 'interior' : 'exterior'];
          const altura = pared.subida ? entera : bajo;
          corte.constant = motor.recienAbierta ? altura : acercar(corte.constant, altura, RITMO.pared, dt);
          if (remate) {
            remate.position.y = corte.constant + 0.05;
            dintel.visible = corte.constant > ALTO_ARCO;
          }
          quedaPorMover ||= corte.constant !== altura;
        });
      });
      return quedaPorMover;
    };

    const moverMuebles = (dt) => {
      let quedaPorMover = false;
      let cambianSombras = false;
      modelos.forEach((modelo, id) => {
        const { sitio, sala, pared, seVa } = modelo.userData;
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
        const muro = pared && motor.salas.get(sala).paredes.find((p) => p.rot === pared.rot && !p.valla);
        const asomada = muro ? limitar((muro.corte.constant - COLGADO_ASOMA.desde) / (COLGADO_ASOMA.hasta - COLGADO_ASOMA.desde), 0, 1) : 1;
        const tamano = modelo.userData.tamano * asomada;
        const seVeia = modelo.visible;
        modelo.visible = tamano > 0.02;
        modelo.scale.setScalar(ESCALA * Math.max(tamano, 0.02));

        const ahora = [modelo.position.x, modelo.position.y, modelo.position.z, modelo.rotation.y, modelo.scale.x];
        const seMueve = ahora.some((v, i) => v !== antes[i]);
        quedaPorMover ||= seMueve;
        cambianSombras ||= seVeia !== modelo.visible || (seMueve && (!muro || asomada === 1 || motor.arrastrando === id));
        if (seVa && modelo.userData.tamano === 0) {
          muebles.remove(modelo);
          liberarMueble3D(modelo);
          modelos.delete(id);
          cambianSombras = true;
        }
      });
      if (cambianSombras && !motor.porMontar.length) renderer.shadowMap.needsUpdate = true;
      return quedaPorMover;
    };

    const moverAnillo = (dt) => {
      const elegido = modelos.get(motor.elegido);
      const enSuelo = elegido && !seCuelga(motor.elegido);
      if (enSuelo) {
        anillo.position.x = elegido.position.x;
        anillo.position.z = elegido.position.z;
        anillo.scale.setScalar(elegido.userData.radio * 1.08);
      }
      const opacidad = enSuelo ? 0.9 : 0;
      anillo.material.opacity = acercar(anillo.material.opacity, opacidad, RITMO.anillo, dt);
      anillo.visible = anillo.material.opacity > 0;
      return anillo.material.opacity !== opacidad;
    };

    // Las lámparas más cercanas a lo que se mira se reparten las luces que hay
    const encenderLamparas = () => {
      const { x, z } = motor.objetivo;
      const lejania = ({ position }) => Math.hypot(position.x - x, position.z - z);
      const encendidas = [...modelos.values()]
        .filter((m) => m.userData.foco && m.visible)
        .sort((a, b) => lejania(a) - lejania(b));
      motor.lamparas.forEach((lampara, i) => {
        const modelo = encendidas[i];
        lampara.intensity = 0;
        lampara.visible = encendidas.length > 0;
        if (!modelo) return;
        const { sitio, color, fuerza, alcance } = modelo.userData.foco;
        modelo.updateMatrixWorld();
        lampara.position.copy(modelo.localToWorld(golpe.copy(sitio)));
        lampara.color.set(color);
        lampara.distance = alcance;
        lampara.intensity = fuerza * motor.fuerzaLamparas * modelo.userData.tamano;
      });
      return false;
    };

    // Con la casa llena, los muebles se van montando a ratos para no congelar la pantalla al entrar
    const montarMuebles = () => {
      const hasta = performance.now() + MS_DE_MONTAJE;
      if (!motor.porMontar.length) return false;
      while (motor.porMontar.length && performance.now() < hasta) motor.montar(motor.porMontar.shift());
      return true;
    };

    const colocarRotulos = () => {
      if (motor.foco) return false;
      const { clientWidth: w, clientHeight: h } = contenedor;
      const puestos = Object.entries(rotulosRef.current).filter(([, rotulo]) => rotulo).map(([id, rotulo]) => {
        const centro = centroDe(id);
        golpe.set(centro.x, 0.4, centro.z).project(camara);
        return {
          rotulo, x: ((golpe.x + 1) / 2) * w, y: ((1 - golpe.y) / 2) * h,
          ancho: rotulo.offsetWidth / 2 + 1, alto: rotulo.offsetHeight / 2 + 1
        };
      });
      // En pantallas pequeñas se tocan: se apartan lo justo, por donde menos haya que moverlos
      for (let vuelta = 0; vuelta < 12; vuelta += 1) {
        puestos.forEach((a, i) => puestos.slice(i + 1).forEach((b) => {
          const dx = a.ancho + b.ancho - Math.abs(a.x - b.x);
          const dy = a.alto + b.alto - Math.abs(a.y - b.y);
          if (dx <= 0 || dy <= 0) return;
          const eje = dx < dy ? 'x' : 'y';
          const empuje = (Math.min(dx, dy) / 2) * (a[eje] < b[eje] ? 1 : -1);
          a[eje] -= empuje;
          b[eje] += empuje;
        }));
      }
      puestos.forEach(({ rotulo, x, y, ancho, alto }) => {
        const dentroX = limitar(x, ancho + 2, w - ancho - 2);
        rotulo.style.transform = `translate(${dentroX - ancho + 1}px, ${y - alto + 1}px)`;
      });
      return false;
    };

    const pintar = (ahora) => {
      cuadro = requestAnimationFrame(pintar);
      const vivos = quieto ? [] : [...modelos.values()].filter(({ userData }) =>
        userData.animar && (motor.foco ? userData.sala === motor.foco : modelos.size <= MAX_CON_VIDA_DE_LEJOS)
      );
      if (!sucio && (!vivos.length || ahora - ultimo < MS_POR_FOTOGRAMA)) return;
      // Tras un rato en reposo, o si el iPad se atasca, se sigue desde donde estaba sin dar un salto
      const dt = Math.min((ahora - ultimo) / 1000, 0.034);
      ultimo = ahora;
      sucio = [montarMuebles, moverCamara, moverParedes, moverMuebles, moverAnillo, encenderLamparas, colocarRotulos]
        .map((mover) => mover(dt))
        .some(Boolean);
      motor.recienAbierta = false;
      vivos.forEach((m) => m.userData.animar(ahora / 1000));
      renderer.render(escena, camara);
    };
    cuadro = requestAnimationFrame(pintar);

    return () => {
      cancelAnimationFrame(cuadro);
      medidor.disconnect();
      modelos.forEach(liberarMueble3D);
      motor.salas.forEach(({ sala }) => liberarSala(sala));
      liberarSala(parcela);
      liberarTexturas();
      anillo.geometry.dispose();
      anillo.material.dispose();
      escucha.abort();
      renderer.dispose();
      renderer.forceContextLoss();
      motorRef.current = null;
    };
  }, []);

  useEffect(() => {
    const motor = motorRef.current;
    const { luces, lamparas, alumbrar } = crearLuces(esVela);
    Object.assign(motor, { lamparas, alumbrar, fuerzaLamparas: esVela ? 2.2 : 0.7 });
    motor.escena.add(...luces);
    return () => {
      motor.escena.remove(...luces);
      luces.forEach((l) => l.dispose?.());
    };
  }, [esVela]);

  // Las habitaciones: solo se rehace la que cambia. Las cerradas son un solar hasta que se miran de cerca
  useEffect(() => {
    const motor = motorRef.current;
    const cambios = habitaciones
      .map(({ id, abierta, suelo, pared }) => {
        const entera = abierta || id === foco;
        return { id, abierta, suelo, pared, entera, clave: [entera, entera && `${suelo} ${pared} ${esVela}`].join() };
      })
      .filter(({ id, abierta, clave }) => {
        const puesta = motor.salas.get(id);
        if (puesta) puesta.abierta = abierta;
        return puesta?.clave !== clave;
      });
    if (cambios.some(({ id, entera }) => entera && motor.salas.get(id)?.entera)) motor.fundir();
    cambios.forEach(({ id, abierta, suelo, pared, entera, clave }) => {
      const vieja = motor.salas.get(id);
      const { sala, paredes } = entera ? crearSala({ sala: id, suelo, pared, esVela }) : crearSolar(id);
      // Al cambiar de estilo las paredes siguen a su altura; las recién levantadas suben desde el suelo
      paredes.forEach((p, i) => {
        p.corte.constant = vieja?.paredes[i]?.corte.constant ?? p.bajo;
      });
      if (vieja) {
        motor.escena.remove(vieja.sala);
        liberarSala(vieja.sala);
      }
      motor.escena.add(sala);
      motor.salas.set(id, { sala, paredes, entera, abierta, clave, centro: centroDe(id) });
    });
    motor.foco = foco;
    motor.repintar(true);
  }, [habitaciones, foco, esVela]);

  useEffect(() => {
    const motor = motorRef.current;
    motor.alumbrar(...Object.values(foco ? centroDe(foco) : { x: 0, z: 0 }), Boolean(foco));
    motor.repintar(true);
  }, [foco, esVela]);

  useEffect(() => {
    const motor = motorRef.current;
    // Lo que ha contado la propia escena ya está puesto, y puede llegar con retraso
    if (motor.contadas.has(camaraVista)) return;
    // Al centrar se vuelve por el camino corto, sin deshacer todas las vueltas dadas
    const vueltas = Math.round((motor.vista.azimuth - camaraVista.azimuth) / (Math.PI * 2));
    const yaEsta = camaraVista.azimuth === motor.objetivo.azimuth;
    motor.objetivo = { ...camaraVista, azimuth: camaraVista.azimuth + (yaEsta ? 0 : vueltas * Math.PI * 2) };
    if (motor.recienAbierta) motor.vista = { ...motor.objetivo };
    motor.repintar();
  }, [camaraVista]);

  // Objetos colocados: solo se construye lo nuevo y se mueve lo que ya estaba
  useEffect(() => {
    const motor = motorRef.current;
    const { modelos, muebles } = motor;

    const situar = (id, modelo) => {
      const sitio = colocados[id];
      const sala = salaDe(sitio);
      const { centro, paredes } = motor.salas.get(sala);
      const { x, z } = pctAMundo(sitio.x, sitio.y);
      const local = ajustarALaSala(sala, tipoDe(id), x, z, Number(sitio.rot) || 0, { colgables: paredes.filter((p) => !p.valla) });
      const y = seCuelga(id) ? limitar(Number(sitio.alt ?? ALTURA_COLGADO), ALTURA_MIN, modelo.userData.altMax) : 0;
      Object.assign(modelo.userData, {
        sala,
        pared: local.pared,
        sitio: { x: centro.x + local.x, y, z: centro.z + local.z, rot: local.rot }
      });
    };

    motor.montar = (id) => {
      if (modelos.has(id)) return;
      const { x0, x1, z0, z1, y1 } = medidasDe(tipoDe(id));
      const modelo = crearMueble3D(tipoDe(id), colores[id]);
      Object.assign(modelo.userData, {
        muebleId: id,
        color: colores[id],
        altMax: ALTO_PARED - MARGEN_TECHO - y1,
        radio: Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)),
        tamano: 0
      });
      situar(id, modelo);
      const { x, y, z, rot } = modelo.userData.sitio;
      modelo.position.set(x, y, z);
      modelo.rotation.y = rot;
      modelo.scale.setScalar(ESCALA * 0.02);
      modelos.set(id, modelo);
      muebles.add(modelo);
    };

    const alaVista = Object.keys(colocados).filter((id) => motor.salas.get(salaDe(colocados[id]))?.entera);
    modelos.forEach((modelo, id) => {
      modelo.userData.seVa = !alaVista.includes(id);
      if (!modelo.userData.seVa && motor.arrastrando !== id) situar(id, modelo);
      if (modelo.userData.color !== colores[id]) {
        modelo.userData.color = colores[id];
        pintarMueble3D(modelo, tipoDe(id), colores[id]);
      }
    });
    // Primero lo de la habitación en la que se está
    motor.porMontar = alaVista
      .filter((id) => !modelos.has(id))
      .sort((a, b) => (salaDe(colocados[b]) === foco) - (salaDe(colocados[a]) === foco));
    motor.elegido = muebleSeleccionadoId;
    motor.repintar(true);
  }, [colocados, colores, muebleSeleccionadoId, habitaciones, foco, esVela]);

  return (
    <div className="relative w-full h-full overflow-hidden touch-none">
      <div ref={contenedorRef} className="relative w-full h-full touch-none cursor-grab active:cursor-grabbing" />
      <div
        role="group"
        aria-label="Habitaciones"
        inert={Boolean(foco)}
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${foco ? 'opacity-0' : ''}`}
      >
        {habitaciones.map(({ id, abierta }) => (
          <button
            key={id}
            ref={(nodo) => {
              rotulosRef.current[id] = nodo;
            }}
            type="button"
            data-sala={id}
            // Los toques los atiende el marco, que distingue tocar de arrastrar; aquí solo llega el teclado
            onClick={(e) => e.detail === 0 && onEnfocar(id)}
            className={`absolute left-0 top-0 inline-flex flex-col sm:flex-row items-center sm:gap-1.5 rounded-full px-2 sm:px-3 py-1 sm:min-h-8 text-[11px] sm:text-sm leading-tight font-semibold whitespace-nowrap cursor-pointer border border-linea ${
              abierta ? 'bg-papel/90 text-tinta' : 'bg-papel2/90 text-tinta2'
            } ${foco ? '' : 'pointer-events-auto'}`}
          >
            {habitacion(id).nombre}
            {!abierta && (
              <span className="inline-flex items-center gap-0.5 tabular-nums">
                <Lock className="w-3 h-3" /> {habitacion(id).precio}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
