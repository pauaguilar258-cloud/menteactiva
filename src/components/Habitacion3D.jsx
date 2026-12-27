import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { seCuelga, tipoDe } from '../data/muebles';
import { prefiereQuietud } from '../utils/movimiento';
import {
  BORDE, ESCALA, ajustarALaSala, juntarAlVecino, limitar, medidasDe, mundoAPct, otroEje, pctAMundo
} from './colocacion3D';
import { crearMueble3D, liberarMueble3D } from './muebles3D';
import { ALTO_PARED, PAREDES, crearLuces, crearSala, liberarSala } from './salas3D';

export const VISTA_INICIAL = { azimuth: Math.PI / 4, polar: 1.0, distance: 16 };

const ALTURA_COLGADO = 1.2;
const ALTURA_MIN = 0.2;
const MARGEN_TECHO = 0.12;
const DISTANCIA = { min: 7, max: 26 };
const POLAR = { min: 0.35, max: 1.42 };
const UMBRAL_ARRASTRE_PX = 5;
const MS_POR_FOTOGRAMA = 33;
const ALTURA_AL_COGER = 0.12;
const MS_CAMBIO_DE_SALA = 420;

// Rapidez con la que cada cosa llega a su sitio, por segundo
const RITMO = { camara: 9, mueble: 11, arrastre: 22, tamano: 8, pared: 7, anillo: 12 };

export default function Habitacion3D({
  sala = 'salon',
  suelo,
  pared,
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
    const muebles = new THREE.Group();
    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(0.93, 1, 56),
      new THREE.MeshBasicMaterial({ color: '#e0a24a', transparent: true, opacity: 0, depthWrite: false })
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.y = 0.07;
    anillo.visible = false;
    escena.add(muebles, anillo);

    const quieto = prefiereQuietud();
    const modelos = new Map();
    let sucio = true;
    const motor = {
      muebles,
      modelos,
      escena,
      paredes: [],
      lamparas: [],
      elegido: null,
      recienAbierta: true,
      vista: { ...VISTA_INICIAL },
      objetivo: { ...VISTA_INICIAL },
      arrastrando: null,
      repintar(conSombras = false) {
        sucio = true;
        if (conSombras) renderer.shadowMap.needsUpdate = true;
      },
      vaciar() {
        modelos.forEach((modelo) => {
          muebles.remove(modelo);
          liberarMueble3D(modelo);
        });
        modelos.clear();
      },
      // Deja encima una foto de lo que se veía, que se va fundiendo con lo nuevo
      fundir() {
        if (quieto || motor.recienAbierta || !motorRef.current) return;
        renderer.render(escena, camara);
        const foto = document.createElement('canvas');
        foto.width = dom.width;
        foto.height = dom.height;
        foto.getContext('2d').drawImage(dom, 0, 0);
        foto.className = 'absolute inset-0 w-full h-full pointer-events-none';
        contenedor.append(foto);
        const salida = foto.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MS_CAMBIO_DE_SALA, easing: 'ease-in-out' });
        salida.onfinish = () => foto.remove();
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
      if (!seCuelga(id)) {
        return rayo.ray.intersectPlane(planoSuelo, golpe) ? { x: golpe.x, y: 0, z: golpe.z } : null;
      }
      // De las paredes a la vista, la que se señala o la que queda más cerca del dedo
      let mejor = null;
      PAREDES.forEach((pared, i) => {
        if (!motor.paredes[i].subida || !motor.paredes[i].colgable || !rayo.ray.intersectPlane(planos[i], golpe)) return;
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
      const tipo = tipoDe(gesto.id);
      const colgado = seCuelga(gesto.id);
      const libre = ajustarALaSala(tipo, apoyo.x + gesto.dx, apoyo.z + gesto.dz, gesto.rot, { pared: apoyo.pared });
      const vecinos = [...modelos].filter(([id]) => id !== gesto.id && !seCuelga(id)).map(([id, m]) => ({ tipo: tipoDe(id), ...m.userData.sitio }));
      const sitio = colgado ? libre : ajustarALaSala(tipo, ...juntarAlVecino(tipo, libre, vecinos), gesto.rot);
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
      motor.paredes.forEach((pared) => {
        const { eje, en, corte, remate, alto, bajo } = pared;
        pared.subida = Math.sign(en) * camara.position[eje] < Math.abs(en);
        const altura = pared.subida ? alto : bajo;
        corte.constant = motor.recienAbierta ? altura : acercar(corte.constant, altura, RITMO.pared, dt);
        if (remate) remate.position.y = corte.constant + 0.05;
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
        const { corte, alto, bajo } = motor.paredes[PAREDES.indexOf(pared)] ?? {};
        const asomada = pared ? (corte.constant - bajo) / (alto - bajo) : 1;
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

    // Las lámparas puestas se reparten las luces que hay
    const encenderLamparas = () => {
      const encendidas = [...modelos.values()].filter((m) => m.userData.foco && m.visible);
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

    const pintar = (ahora) => {
      cuadro = requestAnimationFrame(pintar);
      const conVida = !quieto && [...modelos.values()].some((m) => m.userData.animar);
      if (!sucio && (!conVida || ahora - ultimo < MS_POR_FOTOGRAMA)) return;
      // Tras un rato en reposo, o si el iPad se atasca, se sigue desde donde estaba sin dar un salto
      const dt = Math.min((ahora - ultimo) / 1000, 0.034);
      ultimo = ahora;
      sucio = [moverCamara, moverParedes, moverMuebles, moverAnillo, encenderLamparas].map((mover) => mover(dt)).some(Boolean);
      motor.recienAbierta = false;
      if (!quieto) modelos.forEach((m) => m.userData.animar?.(ahora / 1000));
      renderer.render(escena, camara);
    };
    cuadro = requestAnimationFrame(pintar);

    return () => {
      cancelAnimationFrame(cuadro);
      medidor.disconnect();
      motor.vaciar();
      anillo.geometry.dispose();
      anillo.material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      motorRef.current = null;
    };
  }, []);

  // La habitación en la que se está, con su suelo y sus paredes
  const salaPuesta = useRef(null);
  useEffect(() => {
    const motor = motorRef.current;
    if (salaPuesta.current !== sala) {
      motor.vaciar();
      motor.recienAbierta = true;
    }
    salaPuesta.current = sala;
    const { sala: casa, paredes } = crearSala({ sala, suelo, pared, esVela });
    const { luces, lamparas } = crearLuces(esVela);
    Object.assign(motor, { paredes, lamparas, fuerzaLamparas: esVela ? 2.2 : 0.7 });
    motor.escena.add(casa, ...luces);
    motor.repintar(true);
    return () => {
      motor.fundir();
      motor.escena.remove(casa, ...luces);
      luces.forEach((l) => l.dispose());
      liberarSala(casa);
    };
  }, [sala, suelo, pared, esVela]);

  useEffect(() => {
    const motor = motorRef.current;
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

    modelos.forEach((modelo, id) => {
      modelo.userData.seVa = !colocados[id];
    });

    const colgables = PAREDES.filter((_, i) => motor.paredes[i].colgable);
    Object.entries(colocados).forEach(([id, sitio]) => {
      const tipo = tipoDe(id);
      let modelo = modelos.get(id);
      const esNuevo = !modelo;
      if (esNuevo) {
        const { x0, x1, z0, z1, y1 } = medidasDe(tipo);
        modelo = crearMueble3D(tipo);
        modelo.scale.setScalar(ESCALA);
        modelo.userData.muebleId = id;
        modelo.userData.altMax = ALTO_PARED - MARGEN_TECHO - y1;
        modelo.userData.radio = Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1));
        // Lo que ya estaba al abrir la sala sale puesto; lo que se añade después crece en su sitio
        modelo.userData.tamano = motor.recienAbierta ? 1 : 0;
        modelos.set(id, modelo);
        muebles.add(modelo);
      }
      if (motor.arrastrando === id) return;
      const { x, z } = pctAMundo(sitio.x, sitio.y);
      const { x: px, z: pz, rot, pared } = ajustarALaSala(tipo, x, z, Number(sitio.rot) || 0, { colgables });
      const y = seCuelga(id)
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
  }, [colocados, muebleSeleccionadoId, sala, esVela]);

  return <div ref={contenedorRef} className="relative w-full h-full touch-none cursor-grab active:cursor-grabbing" />;
}
