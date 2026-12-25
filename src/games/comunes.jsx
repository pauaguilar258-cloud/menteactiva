import { ArrowRight, RotateCcw } from 'lucide-react';
import { ETIQUETA_DIFICULTAD } from '../utils/azar';
import { etiquetaDia } from '../utils/calendario';

// Evita que lo que se escribe en las notas o en un formulario llegue al juego.
export function escribiendoEnCampo(evento) {
  const etiqueta = evento.target?.tagName;
  return (
    etiqueta === 'INPUT' ||
    etiqueta === 'TEXTAREA' ||
    etiqueta === 'SELECT' ||
    Boolean(document.querySelector('[role="dialog"]'))
  );
}

export function EtiquetaNivel({ nivel, dificultad, esRetoDiario }) {
  return (
    <span className="text-xs font-semibold text-slate-600">
      {esRetoDiario ? 'Reto del día' : etiquetaDia(nivel)}
      {dificultad ? ` · ${ETIQUETA_DIFICULTAD[dificultad]}` : ''}
    </span>
  );
}

export function BotonSiguiente({ onClick, esRetoDiario }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="boton-final inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl text-sm cursor-pointer"
    >
      {esRetoDiario ? 'Volver al inicio' : 'Continuar'} <ArrowRight className="w-4 h-4" />
    </button>
  );
}

export function BotonReintentar({ onClick, texto = 'Probar con otro puzle' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="boton-final inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
    >
      <RotateCcw className="w-4 h-4" /> {texto}
    </button>
  );
}
