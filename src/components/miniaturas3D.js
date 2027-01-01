import * as THREE from 'three';
import { CATALOGO_MUEBLES } from '../data/muebles';
import { crearMueble3D, liberarMueble3D } from './muebles3D';

const LADO = 360;

function crearEstudio() {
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

  return {
    foto(tipo, color) {
      const modelo = crearMueble3D(tipo, color);
      escena.add(modelo);
      const esfera = new THREE.Box3().setFromObject(modelo).getBoundingSphere(new THREE.Sphere());
      camara.position.copy(esfera.center).addScaledVector(direccion, esfera.radius / Math.sin(THREE.MathUtils.degToRad(12)) * 0.97);
      camara.lookAt(esfera.center);
      renderer.render(escena, camara);
      escena.remove(modelo);
      liberarMueble3D(modelo);
      return renderer.domElement.toDataURL('image/webp', 0.88);
    },
    cerrar() {
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}

// Hace las fotos de public/muebles/<id>.webp a partir de los modelos 3D. La web no lo usa: si cambias un
// modelo o añades un objeto, ejecútalo desde la consola con `npm run dev` y guarda ahí el resultado.
export function fotografiar(pedidos = CATALOGO_MUEBLES.map((m) => [m.id])) {
  const estudio = crearEstudio();
  const fotos = {};
  for (const [id, color] of pedidos) fotos[color ? `${id}-${color}` : id] = estudio.foto(id, color);
  estudio.cerrar();
  return fotos;
}

// ---------- Fotos de los muebles en otro color, hechas al momento de pedirlas ----------
const hechas = new Map();
const cola = [];
let estudio = null;
let cierre = null;

function atender() {
  const pedido = cola.shift();
  if (!pedido) {
    // El navegador solo deja unos pocos lienzos 3D a la vez: el de las fotos se cierra cuando no hace falta
    cierre = setTimeout(() => {
      estudio.cerrar();
      estudio = null;
      cierre = null;
    }, 4000);
    return;
  }
  try {
    pedido.resolver(estudio.foto(pedido.tipo, pedido.color));
  } catch (error) {
    pedido.rechazar(error);
  }
  setTimeout(atender, 16);
}

export function fotoDeColor(tipo, color) {
  const clave = `${tipo}-${color}`;
  if (!hechas.has(clave)) {
    hechas.set(
      clave,
      new Promise((resolver, rechazar) => {
        cola.push({ tipo, color, resolver, rechazar });
        if (estudio && !cierre) return;
        clearTimeout(cierre);
        cierre = null;
        estudio ??= crearEstudio();
        setTimeout(atender, 0);
      })
    );
  }
  return hechas.get(clave);
}
