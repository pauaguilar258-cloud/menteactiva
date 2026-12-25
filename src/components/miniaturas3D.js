import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { CATALOGO_MUEBLES } from '../utils/tiendaHabitacion';
import { crearMueble3D, liberarMueble3D } from './muebles3D';

const LADO = 220;
let pendiente = null;

const respirar = () => new Promise((resolver) => setTimeout(resolver));

// Fotografía cada objeto en 3D una sola vez, para que la tienda enseñe lo mismo que habrá en la sala.
async function fotografiar() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(LADO, LADO, false);
  renderer.toneMapping = THREE.NeutralToneMapping;

  const escena = new THREE.Scene();
  escena.add(new THREE.HemisphereLight('#fff6e6', '#c9a27a', 2.1));
  const sol = new THREE.DirectionalLight('#fff0d6', 2.2);
  sol.position.set(2.5, 5, 4);
  escena.add(sol);
  const camara = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  const direccion = new THREE.Vector3(0.62, 0.52, 1).normalize();

  const fotos = {};
  for (const { id } of CATALOGO_MUEBLES) {
    const modelo = crearMueble3D(id);
    escena.add(modelo);
    const esfera = new THREE.Box3().setFromObject(modelo).getBoundingSphere(new THREE.Sphere());
    camara.position.copy(esfera.center).addScaledVector(direccion, esfera.radius / Math.sin(THREE.MathUtils.degToRad(12)) * 0.92);
    camara.lookAt(esfera.center);
    renderer.render(escena, camara);
    fotos[id] = renderer.domElement.toDataURL('image/png');
    escena.remove(modelo);
    liberarMueble3D(modelo);
    await respirar();
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return fotos;
}

// Mientras se preparan, o si no hay 3D, devuelve un objeto vacío y se usa el dibujo plano.
export function useMiniaturas3D() {
  const [fotos, setFotos] = useState({});
  useEffect(() => {
    let montado = true;
    pendiente ??= fotografiar().catch(() => ({}));
    pendiente.then((listas) => montado && setFotos(listas));
    return () => {
      montado = false;
    };
  }, []);
  return fotos;
}
