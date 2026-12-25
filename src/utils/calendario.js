// Cada nivel es un día: el 1 es el 1 de septiembre de 2026 y se abre uno nuevo cada día.
export const TOTAL_DIAS = 500;
const INICIO = { anio: 2026, mes: 8, dia: 1 };
const MS_DIA = 86400000;

const diaMes = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' });
const diaMesAnio = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

export function fechaDeNivel(nivel) {
  return new Date(INICIO.anio, INICIO.mes, INICIO.dia + nivel - 1);
}

export function nivelDeFecha(fecha) {
  // Se cuenta en UTC para que el cambio de hora no descuadre los días
  const dias =
    Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) -
    Date.UTC(INICIO.anio, INICIO.mes, INICIO.dia);
  return Math.round(dias / MS_DIA) + 1;
}

// El último nivel abierto: el de hoy.
export function nivelDeHoy() {
  return Math.min(TOTAL_DIAS, Math.max(1, nivelDeFecha(new Date())));
}

export function etiquetaDia(nivel) {
  const fecha = fechaDeNivel(nivel);
  return (fecha.getFullYear() === new Date().getFullYear() ? diaMes : diaMesAnio).format(fecha);
}

// El de hoy o, si ya está hecho, el día pendiente más reciente. null si está todo al día.
export function nivelPorJugar(completados = []) {
  const hechos = new Set(completados);
  for (let n = nivelDeHoy(); n >= 1; n -= 1) if (!hechos.has(n)) return n;
  return null;
}

// Al terminar un día: el siguiente pendiente hacia hoy y, si no queda, el más reciente sin hacer.
export function nivelSiguienteA(nivel, completados = []) {
  const hechos = new Set(completados);
  for (let n = nivel + 1; n <= nivelDeHoy(); n += 1) if (!hechos.has(n)) return n;
  return nivelPorJugar(completados);
}

// Los meses del calendario, cada uno con sus niveles y los huecos hasta el primer día (semana de lunes a domingo).
export const MESES = (() => {
  const meses = [];
  for (let n = 1; n <= TOTAL_DIAS; n += 1) {
    const fecha = fechaDeNivel(n);
    if (n === 1 || fecha.getDate() === 1) {
      meses.push({ fecha, huecos: (fecha.getDay() + 6) % 7, niveles: [] });
    }
    meses[meses.length - 1].niveles.push(n);
  }
  return meses;
})();

export function tieneMesCompleto(completados = []) {
  const hechos = new Set(completados);
  return MESES.some((mes) => mes.niveles.length >= 28 && mes.niveles.every((n) => hechos.has(n)));
}
