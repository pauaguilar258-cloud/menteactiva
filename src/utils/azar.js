// Azar con semilla: la misma semilla produce siempre el mismo puzle.
export function crearAzar(semilla = 1) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mezclar(lista, azar) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function enteroEntre(azar, min, max) {
  return Math.floor(azar() * (max - min + 1)) + min;
}

// Cambia la semilla cuando se reintenta un nivel perdido, para que salga otro puzle.
export function semillaDeIntento(semilla, intento = 0) {
  return (semilla + Math.imul(intento, 0x9e3779b1)) >>> 0;
}

// Reparte una lista entre los niveles sin repetir hasta haberla agotado.
export function elegirPorNivel(lista, nivel, esRetoDiario, semilla, orden = 2026) {
  const barajada = mezclar(lista, crearAzar(orden));
  if (esRetoDiario) return barajada[semilla % barajada.length];
  return barajada[(nivel - 1) % barajada.length];
}

// Los primeros niveles son más suaves y la dificultad va subiendo.
export function dificultadDeNivel(nivel, esRetoDiario = false) {
  if (esRetoDiario) return 'dificil';
  if (nivel <= 100) return 'medio';
  if (nivel <= 300) return 'dificil';
  return 'experto';
}

export const ETIQUETA_DIFICULTAD = { medio: 'Medio', dificil: 'Difícil', experto: 'Experto' };

export function quitarTildes(texto) {
  return texto
    .toUpperCase()
    .replace(/Á/g, 'A')
    .replace(/É/g, 'E')
    .replace(/Í/g, 'I')
    .replace(/Ó/g, 'O')
    .replace(/[ÚÜ]/g, 'U');
}
