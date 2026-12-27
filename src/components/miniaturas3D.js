import * as THREE from 'three';
import { CATALOGO_MUEBLES } from '../data/muebles';
import { crearMueble3D, liberarMueble3D } from './muebles3D';

const LADO = 360;

// Hace las fotos de public/muebles/<id>.webp a partir de los modelos 3D. La web no lo usa: si cambias un
// modelo o añades un objeto, ejecútalo desde la consola con `npm run dev` y guarda ahí el resultado.
export function fotografiar(ids = CATALOGO_MUEBLES.map((m) => m.id)) {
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
  for (const id of ids) {
    const modelo = crearMueble3D(id);
    escena.add(modelo);
    const esfera = new THREE.Box3().setFromObject(modelo).getBoundingSphere(new THREE.Sphere());
    camara.position.copy(esfera.center).addScaledVector(direccion, esfera.radius / Math.sin(THREE.MathUtils.degToRad(12)) * 0.97);
    camara.lookAt(esfera.center);
    renderer.render(escena, camara);
    fotos[id] = renderer.domElement.toDataURL('image/webp', 0.88);
    escena.remove(modelo);
    liberarMueble3D(modelo);
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return fotos;
}
