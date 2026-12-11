import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const OBJETOS_PARED_ID = new Set([
  'reloj-cuco',
  'cuadro-paisaje',
  'pizarra-notas',
  'guirnalda-luces'
]);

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
  'guirnalda-luces': 0.65,
  'cafetera-cozy': 0.48,
  'maquina-escribir': 0.48,
  'tocadiscos-vinilo': 0.5,
  'tele-retro': 0.5,
  'acuario-peces': 0.48,
  'baul-tesoros': 0.55,
  'globo-terraqueo': 0.4,
  'guitarra-acustica': 0.42,
  'peluche-companero': 0.38
};

const PARED_INTERIOR = -5.0;
const BORDE_POSITIVO = 4.95;
const UMBRAL_PARED = 3.55;

function obtenerRadio(id) {
  return RADIO_POR_OBJETO[id] ?? 0.45;
}

function pctAMundo(xPct, yPct) {
  const nx = ((Number(xPct) || 50) - 50) / 36;
  const nz = ((Number(yPct) || 50) - 50) / 32;
  return {
    x: nx * 4.85,
    z: nz * 4.85
  };
}

function mundoAPct(x, z) {
  const xPct = Math.round((x / 4.85) * 36 + 50);
  const yPct = Math.round((z / 4.85) * 32 + 50);
  return {
    x: Math.max(10, Math.min(90, xPct)),
    y: Math.max(14, Math.min(86, yPct))
  };
}

function aplicarLimitesYChoque(id, x, z, rotActual = 0) {
  const radio = obtenerRadio(id);
  const minX = PARED_INTERIOR + radio;
  const maxX = BORDE_POSITIVO - radio;
  const minZ = PARED_INTERIOR + radio;
  const maxZ = BORDE_POSITIVO - radio;

  if (OBJETOS_PARED_ID.has(id)) {
    const posPared = PARED_INTERIOR + Math.min(0.18, radio * 0.35);
    const cercaFondo = z <= UMBRAL_PARED;
    const cercaIzq = x <= UMBRAL_PARED;

    if (cercaFondo && (!cercaIzq || Math.abs(z - posPared) <= Math.abs(x - posPared))) {
      return {
        x: Math.max(minX, Math.min(maxX, x)),
        z: posPared,
        rot: 0
      };
    }

    if (cercaIzq) {
      return {
        x: posPared,
        z: Math.max(minZ, Math.min(maxZ, z)),
        rot: Math.PI / 2
      };
    }
  }

  return {
    x: Math.max(minX, Math.min(maxX, x)),
    z: Math.max(minZ, Math.min(maxZ, z)),
    rot: rotActual
  };
}

function crearMueble3D(id) {
  const grupo = new THREE.Group();

  const matMadera = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 });
  const matMaderaOscura = new THREE.MeshStandardMaterial({ color: 0x5c3818, roughness: 0.75 });
  const matMaderaClara = new THREE.MeshStandardMaterial({ color: 0xc89666, roughness: 0.7 });
  const matCrema = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.8 });
  const matVerde = new THREE.MeshStandardMaterial({ color: 0x4d7c5b, roughness: 0.75 });
  const matTerracota = new THREE.MeshStandardMaterial({ color: 0xb85d3b, roughness: 0.8 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.4, metalness: 0.5 });
  const matDorado = new THREE.MeshStandardMaterial({ color: 0xe0b148, roughness: 0.35, metalness: 0.6 });
  const matLuz = new THREE.MeshStandardMaterial({
    color: 0xffdf8e,
    emissive: 0xffb84d,
    emissiveIntensity: 0.85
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

    case 'mesita-noche': {
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.5, 0.44), matMaderaClara);
      cuerpo.position.y = 0.27;
      const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.48), matMadera);
      tapa.position.y = 0.54;
      const cajon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.03), matMaderaOscura);
      cajon.position.set(0, 0.36, 0.225);
      const tirador = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), matDorado);
      tirador.position.set(0, 0.36, 0.245);

      const lamparaBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.08, 0.05, 14),
        matTerracota
      );
      lamparaBase.position.set(-0.12, 0.59, -0.02);
      const lamparaPantalla = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.16, 0.18, 16),
        matLuz
      );
      lamparaPantalla.position.set(-0.12, 0.72, -0.02);

      const libro = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.04, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x4d7c5b, roughness: 0.85 })
      );
      libro.position.set(0.11, 0.585, 0.04);
      libro.rotation.y = -0.25;

      [
        [-0.22, -0.17],
        [0.22, -0.17],
        [-0.22, 0.17],
        [0.22, 0.17]
      ].forEach(([px, pz]) => {
        const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.06, 8), matMadera);
        pata.position.set(px, 0.03, pz);
        grupo.add(pata);
      });

      grupo.add(cuerpo, tapa, cajon, tirador, lamparaBase, lamparaPantalla, libro);
      break;
    }

    case 'lampara-mesa': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.05, 16), matMadera);
      base.position.y = 0.025;
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.26, 12), matDorado);
      pie.position.y = 0.17;
      const pantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.24, 18), matLuz);
      pantalla.position.y = 0.38;
      grupo.add(base, pie, pantalla);
      break;
    }

    case 'puf-cozy': {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.46, 0.36, 22),
        new THREE.MeshStandardMaterial({ color: 0xc97b52, roughness: 0.92 })
      );
      base.position.y = 0.18;
      const cojin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.39, 0.41, 0.08, 22),
        matCrema
      );
      cojin.position.y = 0.38;
      grupo.add(base, cojin);
      break;
    }

    case 'chimenea-lena': {
      const cuerpo = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 1.05, 0.56),
        new THREE.MeshStandardMaterial({ color: 0x8a7d72, roughness: 0.9 })
      );
      cuerpo.position.y = 0.525;
      const repisa = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.09, 0.64), matMadera);
      repisa.position.y = 1.09;
      const boca = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.56, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.95 })
      );
      boca.position.set(0, 0.34, 0.25);
      const llama = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.32, 8),
        new THREE.MeshStandardMaterial({
          color: 0xffa73b,
          emissive: 0xff6d1a,
          emissiveIntensity: 1.1
        })
      );
      llama.position.set(0, 0.26, 0.24);
      const leno1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 8), matMaderaOscura);
      leno1.rotation.z = Math.PI / 2;
      leno1.position.set(0, 0.12, 0.24);

      grupo.add(cuerpo, repisa, boca, llama, leno1);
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

    case 'estanteria-baja': {
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.76, 0.38), matMaderaClara);
      cuerpo.position.y = 0.38;
      const tapa = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 0.42), matMadera);
      tapa.position.y = 0.78;
      const baldaMedia = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.04, 0.39), matMadera);
      baldaMedia.position.y = 0.4;
      grupo.add(cuerpo, tapa, baldaMedia);

      const cesta = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.24, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xcfa06e, roughness: 0.9 })
      );
      cesta.position.set(-0.46, 0.16, 0.03);
      const macetita = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.09, 0.15, 12),
        matTerracota
      );
      macetita.position.set(0.45, 0.87, 0);
      const copa = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), matVerde);
      copa.position.set(0.45, 0.99, 0);
      grupo.add(cesta, macetita, copa);
      break;
    }

    case 'estanteria-alta': {
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.15, 0.34), matMaderaOscura);
      cuerpo.position.y = 1.075;
      grupo.add(cuerpo);

      const colores = [0xb65e3c, 0x4d7c5b, 0x5b7b8c, 0xe0b148];
      [0.36, 0.78, 1.2, 1.62, 2.0].forEach((alt, idx) => {
        const balda = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.045, 0.36), matMaderaClara);
        balda.position.set(0, alt, 0.01);
        grupo.add(balda);

        if (idx < 4) {
          for (let b = 0; b < 3; b += 1) {
            const libro = new THREE.Mesh(
              new THREE.BoxGeometry(0.14, 0.26, 0.22),
              new THREE.MeshStandardMaterial({ color: colores[(b + idx) % colores.length] })
            );
            libro.position.set(-0.2 + b * 0.2, alt + 0.15, 0.04);
            grupo.add(libro);
          }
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

    case 'reloj-cuco': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.2), matMaderaOscura);
      base.position.set(0, 0.06, 0.06);
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.15, 0.16), matMadera);
      cuerpo.position.set(0, 0.68, 0.08);
      const tejadillo = new THREE.Mesh(
        new THREE.ConeGeometry(0.44, 0.28, 4),
        matMaderaOscura
      );
      tejadillo.rotation.y = Math.PI / 4;
      tejadillo.position.set(0, 1.38, 0.08);

      const esfera = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20),
        matCrema
      );
      esfera.rotation.x = Math.PI / 2;
      esfera.position.set(0, 0.95, 0.16);

      const manecilla1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.11, 0.02),
        matMetal
      );
      manecilla1.position.set(0, 0.99, 0.185);

      const manecilla2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.025, 0.02),
        matMetal
      );
      manecilla2.position.set(0.035, 0.95, 0.185);

      const ventanaPendulo = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.44, 0.04),
        matMaderaOscura
      );
      ventanaPendulo.position.set(0, 0.52, 0.15);

      const pendulo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16),
        matDorado
      );
      pendulo.rotation.x = Math.PI / 2;
      pendulo.position.set(0, 0.42, 0.175);

      grupo.add(base, cuerpo, tejadillo, esfera, manecilla1, manecilla2, ventanaPendulo, pendulo);
      break;
    }

    case 'cuadro-paisaje': {
      const marco = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.06), matMadera);
      marco.position.set(0, 0.34, 0.03);

      const cielo = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.54, 0.07),
        new THREE.MeshStandardMaterial({ color: 0xf5b971, roughness: 0.8 })
      );
      cielo.position.set(0, 0.34, 0.035);

      const sol = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xffb74d, emissiveIntensity: 0.4 })
      );
      sol.position.set(0.16, 0.44, 0.07);

      const montana = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.24, 4),
        new THREE.MeshStandardMaterial({ color: 0x6d597a, roughness: 0.85 })
      );
      montana.position.set(-0.14, 0.2, 0.07);

      grupo.add(marco, cielo, sol, montana);
      break;
    }

    case 'pizarra-notas': {
      const marco = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.74, 0.06), matMadera);
      marco.position.set(0, 0.37, 0.03);
      const superficie = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.6, 0.07),
        new THREE.MeshStandardMaterial({ color: 0x2d4739, roughness: 0.9 })
      );
      superficie.position.set(0, 0.37, 0.035);

      const trazo1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.02), matCrema);
      trazo1.position.set(-0.08, 0.51, 0.075);
      const trazo2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.03, 0.02),
        new THREE.MeshStandardMaterial({ color: 0xf5c95a })
      );
      trazo2.position.set(-0.14, 0.41, 0.075);
      const bandeja = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.1), matMaderaClara);
      bandeja.position.set(0, -0.02, 0.06);

      grupo.add(marco, superficie, trazo1, trazo2, bandeja);
      break;
    }

    case 'guirnalda-luces': {
      const cable = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.025, 0.025), matMetal);
      cable.position.set(0, 0.1, 0.04);
      cable.rotation.z = -0.08;
      grupo.add(cable);

      [-0.42, -0.14, 0.14, 0.42].forEach((bx, idx) => {
        const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), matLuz);
        bombilla.position.set(bx, idx % 2 === 0 ? -0.01 : -0.06, 0.05);
        grupo.add(bombilla);
      });
      break;
    }

    case 'cafetera-cozy': {
      const mesita = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.52), matMaderaClara);
      mesita.position.y = 0.24;
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.28), matMetal);
      cuerpo.position.set(-0.08, 0.66, 0);
      const jarra = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.11, 0.2, 14),
        new THREE.MeshStandardMaterial({ color: 0x4a2511, roughness: 0.2 })
      );
      jarra.position.set(0.14, 0.58, 0.04);
      grupo.add(mesita, cuerpo, jarra);
      break;
    }

    case 'maquina-escribir': {
      const mesita = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.52), matMaderaClara);
      mesita.position.y = 0.24;
      const baseMaquina = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.14, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x4b6558, roughness: 0.5 })
      );
      baseMaquina.position.set(0, 0.55, 0);
      const rodillo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 12), matMetal);
      rodillo.rotation.z = Math.PI / 2;
      rodillo.position.set(0, 0.65, -0.05);
      const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.015), matCrema);
      hoja.position.set(0, 0.76, -0.05);
      hoja.rotation.x = -0.25;
      grupo.add(mesita, baseMaquina, rodillo, hoja);
      break;
    }

    case 'tocadiscos-vinilo': {
      const mesita = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.52, 0.56), matMadera);
      mesita.position.y = 0.26;
      const basePlato = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.42), matMaderaClara);
      basePlato.position.y = 0.56;
      const vinilo = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24), matMetal);
      vinilo.position.set(-0.04, 0.61, 0);
      const etiqueta = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.025, 16),
        matTerracota
      );
      etiqueta.position.set(-0.04, 0.612, 0);
      const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.22), matDorado);
      brazo.position.set(0.18, 0.62, -0.03);
      brazo.rotation.y = 0.25;
      grupo.add(mesita, basePlato, vinilo, etiqueta, brazo);
      break;
    }

    case 'tele-retro': {
      const mesita = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.45, 0.52), matMadera);
      mesita.position.y = 0.225;
      const tele = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.5, 0.42), matMaderaClara);
      tele.position.y = 0.7;
      const pantalla = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.36, 0.04),
        new THREE.MeshStandardMaterial({
          color: 0x3b4d59,
          emissive: 0x223340,
          emissiveIntensity: 0.5
        })
      );
      pantalla.position.set(-0.06, 0.7, 0.21);
      const antena1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.35, 6), matDorado);
      antena1.position.set(-0.08, 1.1, 0);
      antena1.rotation.z = 0.35;
      const antena2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.35, 6), matDorado);
      antena2.position.set(0.08, 1.1, 0);
      antena2.rotation.z = -0.35;
      grupo.add(mesita, tele, pantalla, antena1, antena2);
      break;
    }

    case 'acuario-peces': {
      const mesita = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.48, 0.48), matMaderaClara);
      mesita.position.y = 0.24;
      const pecera = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.38, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x7cc6de, roughness: 0.2 })
      );
      pecera.position.y = 0.67;
      const pez = new THREE.Mesh(
        new THREE.ConeGeometry(0.05, 0.14, 8),
        new THREE.MeshStandardMaterial({ color: 0xf28c38 })
      );
      pez.rotation.z = Math.PI / 2;
      pez.position.set(0, 0.67, 0.04);
      grupo.add(mesita, pecera, pez);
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
      const cerradura = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.06), matDorado);
      cerradura.position.set(0, 0.42, 0.29);
      grupo.add(caja, tapa, cerradura);
      break;
    }

    case 'globo-terraqueo': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.06, 16), matMadera);
      base.position.y = 0.03;
      const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.42, 10), matDorado);
      pie.position.y = 0.24;
      const esfera = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0x5b8fa8, roughness: 0.5 })
      );
      esfera.position.y = 0.68;
      grupo.add(base, pie, esfera);
      break;
    }

    case 'guitarra-acustica': {
      const cuerpoAbajo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 0.11, 18),
        matMaderaClara
      );
      cuerpoAbajo.rotation.x = Math.PI / 2;
      cuerpoAbajo.position.set(0, 0.26, 0);

      const cuerpoArriba = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.11, 18),
        matMaderaClara
      );
      cuerpoArriba.rotation.x = Math.PI / 2;
      cuerpoArriba.position.set(0, 0.52, 0);

      const boca = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.12, 16),
        matMaderaOscura
      );
      boca.rotation.x = Math.PI / 2;
      boca.position.set(0, 0.44, 0.005);

      const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.04), matMadera);
      mastil.position.set(0, 0.88, 0);

      const clavijero = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.04), matMaderaOscura);
      clavijero.position.set(0, 1.2, 0);

      grupo.add(cuerpoAbajo, cuerpoArriba, boca, mastil, clavijero);
      break;
    }

    case 'peluche-companero': {
      const cuerpo = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.95 })
      );
      cuerpo.position.y = 0.22;
      const cabeza = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.95 })
      );
      cabeza.position.set(0, 0.5, 0.05);

      const orejaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.1), matMadera);
      orejaIzq.position.set(-0.18, 0.48, 0.05);
      orejaIzq.rotation.z = 0.25;

      const orejaDer = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.1), matMadera);
      orejaDer.position.set(0.18, 0.48, 0.05);
      orejaDer.rotation.z = -0.25;

      const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), matMetal);
      nariz.position.set(0, 0.49, 0.23);

      const colita = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 8), matMadera);
      colita.position.set(0, 0.3, -0.24);
      colita.rotation.x = -0.6;

      grupo.add(cuerpo, cabeza, orejaIzq, orejaDer, nariz, colita);
      break;
    }

    default: {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.35), matMaderaClara);
      base.position.y = 0.225;
      grupo.add(base);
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
  onRotarMueble,
  onCambiarAlturaMueble,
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
  const colocadosRef = useRef(colocados);
  colocadosRef.current = colocados;

  const vistaRef = useRef(camaraVista);
  vistaRef.current = camaraVista;

  const propsRef = useRef({
    muebleSeleccionadoId,
    puedeAgarrarCamara,
    onSeleccionarMueble,
    onMoverMueble,
    onRotarMueble,
    onCambiarAlturaMueble,
    onActualizarCamara
  });
  propsRef.current = {
    muebleSeleccionadoId,
    puedeAgarrarCamara,
    onSeleccionarMueble,
    onMoverMueble,
    onRotarMueble,
    onCambiarAlturaMueble,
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

    let modoArrastre = null;
    let muebleArrastradoId = null;
    let alturaArrastre = 0;
    let seArrastro = false;
    let prevX = 0;
    let prevY = 0;
    let ultimaActualizacionMueble = null;

    const actualizarPointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e) => {
      actualizarPointer(e);
      raycaster.setFromCamera(pointer, camera);

      if (propsRef.current.puedeAgarrarCamara || e.button === 1) {
        modoArrastre = 'camara';
        muebleArrastradoId = null;
        seArrastro = false;
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      const hitsMuebles = raycaster.intersectObjects(grupoMuebles.children, true);
      if (hitsMuebles.length > 0) {
        let obj = hitsMuebles[0].object;
        while (obj && !obj.userData?.muebleId) {
          obj = obj.parent;
        }
        if (obj?.userData?.muebleId) {
          modoArrastre = 'mueble';
          muebleArrastradoId = obj.userData.muebleId;
          const esPared = OBJETOS_PARED_ID.has(muebleArrastradoId);
          alturaArrastre = esPared ? Number(colocadosRef.current[muebleArrastradoId]?.alt ?? 1.2) : 0;
          planoSuelo.set(new THREE.Vector3(0, 1, 0), -alturaArrastre);
          seArrastro = false;
          ultimaActualizacionMueble = null;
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
          const rotPrevia = Number(colocadosRef.current[muebleArrastradoId]?.rot) || 0;
          const ajustado = aplicarLimitesYChoque(
            muebleArrastradoId,
            puntoInterseccion.x,
            puntoInterseccion.z,
            rotPrevia
          );

          const malla = meshesPorIdRef.current[muebleArrastradoId];
          if (malla) {
            malla.position.set(
              ajustado.x,
              alturaArrastre + (alturaArrastre === 0 ? 0.08 : 0),
              ajustado.z
            );
            malla.rotation.y = ajustado.rot;
          }
          if (anilloSeleccionRef.current) {
            anilloSeleccionRef.current.visible = true;
            anilloSeleccionRef.current.position.set(ajustado.x, 0.03, ajustado.z);
          }
          const pct = mundoAPct(ajustado.x, ajustado.z);
          ultimaActualizacionMueble = {
            x: pct.x,
            y: pct.y,
            rot: ajustado.rot
          };
        }
      }
    };

    const onPointerUp = () => {
      if (modoArrastre === 'mueble' && muebleArrastradoId) {
        const malla = meshesPorIdRef.current[muebleArrastradoId];
        if (malla) {
          malla.position.y = alturaArrastre;
        }
        if (seArrastro && ultimaActualizacionMueble) {
          propsRef.current.onMoverMueble?.(muebleArrastradoId, ultimaActualizacionMueble);
        }
      }
      modoArrastre = null;
      muebleArrastradoId = null;
      alturaArrastre = 0;
      seArrastro = false;
      ultimaActualizacionMueble = null;
    };

    const onWheel = (e) => {
      e.preventDefault();
      const selId = propsRef.current.muebleSeleccionadoId;
      if (e.altKey && selId && OBJETOS_PARED_ID.has(selId)) {
        const deltaAlt = e.deltaY > 0 ? -0.15 : 0.15;
        propsRef.current.onCambiarAlturaMueble?.(selId, deltaAlt);
        return;
      }
      if (e.shiftKey && selId) {
        const deltaRot = e.deltaY > 0 ? Math.PI / 8 : -Math.PI / 8;
        propsRef.current.onRotarMueble?.(selId, deltaRot);
        return;
      }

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
      const esPared = OBJETOS_PARED_ID.has(id);
      const alturaY = esPared ? Number(posPct.alt ?? 1.2) : 0;
      const ajustado = aplicarLimitesYChoque(id, x, z, Number(posPct.rot) || 0);

      modelo.position.set(ajustado.x, alturaY, ajustado.z);
      modelo.rotation.y = ajustado.rot;
      modelo.userData.muebleId = id;
      grupo.add(modelo);
      meshesPorIdRef.current[id] = modelo;

      if (id === muebleSeleccionadoId) {
        posSeleccionada = { x: ajustado.x, z: ajustado.z };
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