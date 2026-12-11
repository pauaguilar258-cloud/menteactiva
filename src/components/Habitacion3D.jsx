import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function pctAMundo(xPct, yPct) {
  const nx = ((Number(xPct) || 50) - 50) / 34;
  const nz = ((Number(yPct) || 50) - 50) / 28;
  return {
    x: Math.max(-4.3, Math.min(4.3, nx * 4.2)),
    z: Math.max(-4.3, Math.min(4.3, nz * 4.2))
  };
}

function mundoAPct(x, z) {
  const xPct = Math.round((x / 4.2) * 34 + 50);
  const yPct = Math.round((z / 4.2) * 28 + 50);
  return {
    x: Math.max(18, Math.min(82, xPct)),
    y: Math.max(24, Math.min(76, yPct))
  };
}

function crearMueble3D(id) {
  const grupo = new THREE.Group();

  const matMadera = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 });
  const matMaderaClara = new THREE.MeshStandardMaterial({ color: 0xc89666, roughness: 0.7 });
  const matCrema = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.8 });
  const matVerde = new THREE.MeshStandardMaterial({ color: 0x4d7c5b, roughness: 0.75 });
  const matTerracota = new THREE.MeshStandardMaterial({ color: 0xb85d3b, roughness: 0.8 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.4, metalness: 0.5 });
  const matLuz = new THREE.MeshStandardMaterial({
    color: 0xffdf8e,
    emissive: 0xffb84d,
    emissiveIntensity: 0.7
  });

  switch (id) {
    case 'alfombra-tejida': {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.04, 1.8),
        new THREE.MeshStandardMaterial({ color: 0xb65e3c, roughness: 0.95 })
      );
      base.position.y = 0.02;
      const borde = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 1.4), matCrema);
      borde.position.y = 0.025;
      grupo.add(base, borde);
      break;
    }

    case 'tapete-redondo': {
      const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.04, 28), matCrema);
      disco.position.y = 0.02;
      const centro = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 0.045, 24),
        new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.9 })
      );
      centro.position.y = 0.024;
      grupo.add(disco, centro);
      break;
    }

    case 'planta-monstera':
    case 'bonsai-calma': {
      const maceta = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.21, 0.36, 16),
        matTerracota
      );
      maceta.position.y = 0.18;
      const tierra = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.05, 16),
        new THREE.MeshStandardMaterial({ color: 0x3d2817 })
      );
      tierra.position.y = 0.35;
      grupo.add(maceta, tierra);

      const hojas = id === 'bonsai-calma' ? 4 : 6;
      for (let i = 0; i < hojas; i += 1) {
        const ang = (i / hojas) * Math.PI * 2;
        const hoja = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), matVerde);
        hoja.position.set(
          Math.cos(ang) * 0.16,
          0.55 + (i % 2) * 0.14,
          Math.sin(ang) * 0.16
        );
        hoja.scale.set(1.1, 0.65, 0.9);
        grupo.add(hoja);
      }
      break;
    }

    case 'mesita-cafe': {
      const tablero = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.07, 20),
        matMaderaClara
      );
      tablero.position.y = 0.48;
      grupo.add(tablero);
      [
        [-0.3, -0.3],
        [0.3, -0.3],
        [-0.3, 0.3],
        [0.3, 0.3]
      ].forEach(([px, pz]) => {
        const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.48, 8), matMadera);
        pata.position.set(px, 0.24, pz);
        grupo.add(pata);
      });
      const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.12, 12), matCrema);
      taza.position.set(0.1, 0.57, 0.05);
      grupo.add(taza);
      break;
    }

    case 'silla-lectura': {
      const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), matMaderaClara);
      asiento.position.y = 0.45;
      const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.08), matMadera);
      respaldo.position.set(0, 0.72, -0.27);
      grupo.add(asiento, respaldo);
      [
        [-0.24, -0.24],
        [0.24, -0.24],
        [-0.24, 0.24],
        [0.24, 0.24]
      ].forEach(([px, pz]) => {
        const pata = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), matMadera);
        pata.position.set(px, 0.225, pz);
        grupo.add(pata);
      });
      break;
    }

    case 'sofa-mullido': {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.38, 0.82),
        new THREE.MeshStandardMaterial({ color: 0x7c8c6e, roughness: 0.9 })
      );
      base.position.y = 0.24;
      const respaldo = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.55, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x6b7b5e, roughness: 0.9 })
      );
      respaldo.position.set(0, 0.55, -0.3);
      const brazoIzq = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.82), matMadera);
      brazoIzq.position.set(-0.82, 0.3, 0);
      const brazoDer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.82), matMadera);
      brazoDer.position.set(0.82, 0.3, 0);
      grupo.add(base, respaldo, brazoIzq, brazoDer);
      break;
    }

    case 'cama-acogedora': {
      const marco = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.32, 2.0), matMadera);
      marco.position.y = 0.18;
      const colchon = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.22, 1.88), matCrema);
      colchon.position.y = 0.42;
      const edredon = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.24, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xb65e3c, roughness: 0.9 })
      );
      edredon.position.set(0, 0.44, 0.28);
      const cabecero = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.85, 0.12), matMadera);
      cabecero.position.set(0, 0.55, -0.94);
      const almohada = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.36), matCrema);
      almohada.position.set(0, 0.58, -0.65);
      grupo.add(marco, colchon, edredon, cabecero, almohada);
      break;
    }

    case 'estanteria-libros': {
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.55, 0.38), matMadera);
      cuerpo.position.y = 0.78;
      grupo.add(cuerpo);
      const coloresLibros = [0xb65e3c, 0x4d7c5b, 0x5b7b8c, 0xc2782d, 0x7a5c7e];
      [0.35, 0.78, 1.2].forEach((alt, idx) => {
        const balda = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.05, 0.4), matMaderaClara);
        balda.position.set(0, alt, 0.02);
        grupo.add(balda);
        for (let b = 0; b < 5; b += 1) {
          const libro = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.28, 0.26),
            new THREE.MeshStandardMaterial({ color: coloresLibros[(b + idx) % coloresLibros.length] })
          );
          libro.position.set(-0.34 + b * 0.17, alt + 0.16, 0.05);
          grupo.add(libro);
        }
      });
      break;
    }

    case 'lampara-pie': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 16), matMadera);
      base.position.y = 0.03;
      const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 10), matMetal);
      mastil.position.y = 0.7;
      const pantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.34, 16), matLuz);
      pantalla.position.y = 1.42;
      grupo.add(base, mastil, pantalla);
      break;
    }

    case 'cafetera-cozy':
    case 'maquina-escribir':
    case 'tocadiscos-vinilo':
    case 'tele-retro':
    case 'acuario-peces': {
      const mesita = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.55), matMaderaClara);
      mesita.position.y = 0.275;
      grupo.add(mesita);

      if (id === 'acuario-peces') {
        const pecera = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.42, 0.38),
          new THREE.MeshStandardMaterial({ color: 0x7cc6de, roughness: 0.2 })
        );
        pecera.position.y = 0.76;
        grupo.add(pecera);
      } else if (id === 'tele-retro') {
        const tele = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.42), matMadera);
        tele.position.y = 0.81;
        const pantalla = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.36, 0.04),
          new THREE.MeshStandardMaterial({
            color: 0x3b4d59,
            emissive: 0x223340,
            emissiveIntensity: 0.5
          })
        );
        pantalla.position.set(0, 0.82, 0.21);
        grupo.add(tele, pantalla);
      } else {
        const aparato = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.36), matMetal);
        aparato.position.y = 0.72;
        grupo.add(aparato);
      }
      break;
    }

    case 'baul-tesoros': {
      const caja = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.56), matMadera);
      caja.position.y = 0.24;
      const tapa = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.95, 12),
        matMaderaClara
      );
      tapa.rotation.z = Math.PI / 2;
      tapa.position.y = 0.48;
      grupo.add(caja, tapa);
      break;
    }

    case 'globo-terraqueo': {
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.45, 14), matMadera);
      pie.position.y = 0.225;
      const esfera = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0x5b8fa8, roughness: 0.5 })
      );
      esfera.position.y = 0.72;
      grupo.add(pie, esfera);
      break;
    }

    case 'guitarra-acustica': {
      const cuerpo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.12, 16),
        matMaderaClara
      );
      cuerpo.rotation.x = Math.PI / 2;
      cuerpo.position.y = 0.34;
      const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.06), matMadera);
      mastil.position.y = 0.82;
      grupo.add(cuerpo, mastil);
      break;
    }

    case 'peluche-companero': {
      const cuerpo = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.95 })
      );
      cuerpo.position.y = 0.22;
      const cabeza = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.95 })
      );
      cabeza.position.set(0, 0.48, 0.06);
      grupo.add(cuerpo, cabeza);
      break;
    }

    default: {
      const cartel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.62, 0.1), matMaderaClara);
      cartel.position.y = 0.55;
      const interior = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.48, 0.12), matLuz);
      interior.position.y = 0.55;
      grupo.add(cartel, interior);
      break;
    }
  }

  grupo.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return grupo;
}

export default function Habitacion3D({
  colocados = {},
  muebleSeleccionadoId = null,
  puedeAgarrarCamara = false,
  esVela = false,
  camaraVista = { azimuth: Math.PI / 4, polar: 0.92, distance: 17 },
  onSeleccionarMueble,
  onMoverMueble,
  onActualizarCamara
}) {
  const contenedorRef = useRef(null);
  const escenaRef = useRef(null);
  const camaraRef = useRef(null);
  const rendererRef = useRef(null);
  const sueloMeshRef = useRef(null);
  const grupoMueblesRef = useRef(null);
  const anilloSeleccionRef = useRef(null);
  const meshesPorIdRef = useRef({});

  const vistaRef = useRef(camaraVista);
  vistaRef.current = camaraVista;

  const propsRef = useRef({
    muebleSeleccionadoId,
    puedeAgarrarCamara,
    onSeleccionarMueble,
    onMoverMueble,
    onActualizarCamara
  });
  propsRef.current = {
    muebleSeleccionadoId,
    puedeAgarrarCamara,
    onSeleccionarMueble,
    onMoverMueble,
    onActualizarCamara
  };

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return undefined;

    const ancho = contenedor.clientWidth || 800;
    const alto = contenedor.clientHeight || 560;

    const scene = new THREE.Scene();
    escenaRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, ancho / alto, 0.1, 100);
    camaraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(ancho, alto);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    contenedor.innerHTML = '';
    contenedor.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const luzAmbiental = new THREE.AmbientLight(0xfff4e0, 0.85);
    scene.add(luzAmbiental);

    const luzSol = new THREE.DirectionalLight(0xffe8c2, 1.15);
    luzSol.position.set(6, 11, 7);
    luzSol.castShadow = true;
    luzSol.shadow.mapSize.width = 1024;
    luzSol.shadow.mapSize.height = 1024;
    scene.add(luzSol);

    const sueloGeo = new THREE.BoxGeometry(10, 0.35, 10);
    const sueloMat = new THREE.MeshStandardMaterial({
      color: esVela ? 0x4e3524 : 0xcfa06e,
      roughness: 0.78
    });
    const sueloMesh = new THREE.Mesh(sueloGeo, sueloMat);
    sueloMesh.position.y = -0.175;
    sueloMesh.receiveShadow = true;
    scene.add(sueloMesh);
    sueloMeshRef.current = sueloMesh;

    const grid = new THREE.GridHelper(10, 10, 0x7e492b, 0x9c6b3e);
    grid.position.y = 0.005;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    const paredMat = new THREE.MeshStandardMaterial({
      color: esVela ? 0x38271c : 0xead9be,
      roughness: 0.85
    });

    const paredFondo = new THREE.Mesh(new THREE.BoxGeometry(10.3, 3.6, 0.3), paredMat);
    paredFondo.position.set(-0.15, 1.65, -5.15);
    paredFondo.receiveShadow = true;
    paredFondo.castShadow = true;
    scene.add(paredFondo);

    const paredIzq = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 10), paredMat);
    paredIzq.position.set(-5.15, 1.65, 0);
    paredIzq.receiveShadow = true;
    paredIzq.castShadow = true;
    scene.add(paredIzq);

    const cristalMat = new THREE.MeshStandardMaterial({
      color: esVela ? 0x283854 : 0xd6eef8,
      emissive: esVela ? 0x1b273d : 0xfff3d1,
      emissiveIntensity: 0.45
    });
    const marcoMat = new THREE.MeshStandardMaterial({ color: 0x6e4226 });

    const ventana1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.36), cristalMat);
    ventana1.position.set(-1.5, 2.0, -5.14);
    const marco1 = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.6, 0.32), marcoMat);
    marco1.position.set(-1.5, 2.0, -5.15);
    scene.add(marco1, ventana1);

    const ventana2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.45, 2.1), cristalMat);
    ventana2.position.set(-5.14, 2.0, -1.2);
    const marco2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.6, 2.26), marcoMat);
    marco2.position.set(-5.15, 2.0, -1.2);
    scene.add(marco2, ventana2);

    const grupoMuebles = new THREE.Group();
    scene.add(grupoMuebles);
    grupoMueblesRef.current = grupoMuebles;

    const anillo = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.72, 28),
      new THREE.MeshBasicMaterial({ color: 0xf5c95a, side: THREE.DoubleSide })
    );
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.y = 0.03;
    anillo.visible = false;
    scene.add(anillo);
    anilloSeleccionRef.current = anillo;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const planoSuelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const puntoInterseccion = new THREE.Vector3();

    let modoArrastre = null; // 'camara' | 'mueble' | null
    let muebleArrastradoId = null;
    let seArrastro = false;
    let prevX = 0;
    let prevY = 0;
    let ultimaCoordsMueble = null;

    const actualizarPointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e) => {
      actualizarPointer(e);
      raycaster.setFromCamera(pointer, camera);

      // Si está activado agarrar cámara o es clic central, siempre gira la cámara
      if (propsRef.current.puedeAgarrarCamara || e.button === 1) {
        modoArrastre = 'camara';
        muebleArrastradoId = null;
        seArrastro = false;
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      // Comprobar si se pulsó encima de algún mueble
      const hitsMuebles = raycaster.intersectObjects(grupoMuebles.children, true);
      if (hitsMuebles.length > 0) {
        let obj = hitsMuebles[0].object;
        while (obj && !obj.userData?.muebleId) {
          obj = obj.parent;
        }
        if (obj?.userData?.muebleId) {
          modoArrastre = 'mueble';
          muebleArrastradoId = obj.userData.muebleId;
          seArrastro = false;
          ultimaCoordsMueble = null;
          propsRef.current.onSeleccionarMueble?.(muebleArrastradoId);
          return;
        }
      }

      modoArrastre = null;
      muebleArrastradoId = null;
      seArrastro = false;
    };

    const onPointerMove = (e) => {
      if (!modoArrastre) return;

      if (modoArrastre === 'camara') {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          seArrastro = true;
        }
        prevX = e.clientX;
        prevY = e.clientY;

        const actual = vistaRef.current;
        const nuevoAzimuth = actual.azimuth - dx * 0.008;
        const nuevoPolar = Math.max(0.35, Math.min(1.32, actual.polar - dy * 0.007));
        propsRef.current.onActualizarCamara?.({
          azimuth: nuevoAzimuth,
          polar: nuevoPolar,
          distance: actual.distance
        });
        return;
      }

      if (modoArrastre === 'mueble' && muebleArrastradoId) {
        seArrastro = true;
        actualizarPointer(e);
        raycaster.setFromCamera(pointer, camera);

        if (raycaster.ray.intersectPlane(planoSuelo, puntoInterseccion)) {
          const xClamped = Math.max(-4.3, Math.min(4.3, puntoInterseccion.x));
          const zClamped = Math.max(-4.3, Math.min(4.3, puntoInterseccion.z));

          const malla = meshesPorIdRef.current[muebleArrastradoId];
          if (malla) {
            malla.position.set(xClamped, 0.08, zClamped);
          }
          if (anilloSeleccionRef.current) {
            anilloSeleccionRef.current.visible = true;
            anilloSeleccionRef.current.position.set(xClamped, 0.03, zClamped);
          }
          ultimaCoordsMueble = mundoAPct(xClamped, zClamped);
        }
      }
    };

    const onPointerUp = () => {
      if (modoArrastre === 'mueble' && muebleArrastradoId) {
        const malla = meshesPorIdRef.current[muebleArrastradoId];
        if (malla) {
          malla.position.y = 0;
        }
        if (seArrastro && ultimaCoordsMueble) {
          propsRef.current.onMoverMueble?.(muebleArrastradoId, ultimaCoordsMueble);
        }
      }
      modoArrastre = null;
      muebleArrastradoId = null;
      seArrastro = false;
      ultimaCoordsMueble = null;
    };

    const onWheel = (e) => {
      e.preventDefault();
      const actual = vistaRef.current;
      const nuevaDist = Math.max(8, Math.min(26, actual.distance + e.deltaY * 0.008));
      propsRef.current.onActualizarCamara?.({
        azimuth: actual.azimuth,
        polar: actual.polar,
        distance: nuevaDist
      });
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!contenedor) return;
      const w = contenedor.clientWidth || 800;
      const h = contenedor.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const renderLoop = () => {
      const { azimuth, polar, distance } = vistaRef.current;
      const camX = distance * Math.sin(polar) * Math.sin(azimuth);
      const camY = distance * Math.cos(polar);
      const camZ = distance * Math.sin(polar) * Math.cos(azimuth);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0.6, 0);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [esVela]);

  useEffect(() => {
    const grupo = grupoMueblesRef.current;
    const anillo = anilloSeleccionRef.current;
    if (!grupo) return;

    while (grupo.children.length > 0) {
      grupo.remove(grupo.children[0]);
    }
    meshesPorIdRef.current = {};

    let posSeleccionada = null;

    Object.entries(colocados).forEach(([id, posPct]) => {
      const modelo = crearMueble3D(id);
      const { x, z } = pctAMundo(posPct.x, posPct.y);
      modelo.position.set(x, 0, z);
      modelo.userData.muebleId = id;
      grupo.add(modelo);
      meshesPorIdRef.current[id] = modelo;

      if (id === muebleSeleccionadoId) {
        posSeleccionada = { x, z };
      }
    });

    if (anillo) {
      if (posSeleccionada) {
        anillo.visible = true;
        anillo.position.set(posSeleccionada.x, 0.03, posSeleccionada.z);
      } else {
        anillo.visible = false;
      }
    }
  }, [colocados, muebleSeleccionadoId]);

  return (
    <div
      ref={contenedorRef}
      className={`w-full h-full touch-none ${
        puedeAgarrarCamara ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
    />
  );
}