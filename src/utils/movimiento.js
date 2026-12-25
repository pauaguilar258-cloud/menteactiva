import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export const prefiereQuietud = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const DURACION_SALIDA_MS = 240;
const DURACION_NUMERO_MS = 700;

// Mantiene algo en pantalla un momento después de cerrarlo, para que pueda irse con suavidad.
export function usePresencia(abierto) {
  const [montado, setMontado] = useState(abierto);
  if (abierto && !montado) setMontado(true);

  useEffect(() => {
    if (abierto || !montado) return undefined;
    const espera = setTimeout(() => setMontado(false), prefiereQuietud() ? 0 : DURACION_SALIDA_MS);
    return () => clearTimeout(espera);
  }, [abierto, montado]);

  return abierto || montado;
}

// Cuenta poco a poco hasta el número nuevo en vez de saltar.
export function useNumeroSuave(valor) {
  const [visible, setVisible] = useState(valor);
  const actual = useRef(valor);

  useEffect(() => {
    const desde = actual.current;
    if (desde === valor) return undefined;
    const duracion = prefiereQuietud() ? 1 : DURACION_NUMERO_MS;
    const inicio = performance.now();
    let cuadro = 0;
    const avanzar = (ahora) => {
      const t = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
      actual.current = Math.round(desde + (valor - desde) * (1 - (1 - t) ** 3));
      setVisible(actual.current);
      if (t < 1) cuadro = requestAnimationFrame(avanzar);
    };
    cuadro = requestAnimationFrame(avanzar);
    return () => cancelAnimationFrame(cuadro);
  }, [valor]);

  return visible;
}

// Funde la página entera de un aspecto a otro. Donde no se puede, cambia sin más.
export function cambiarConFundido(cambiar) {
  if (!document.startViewTransition || prefiereQuietud()) cambiar();
  else document.startViewTransition(() => flushSync(cambiar));
}
