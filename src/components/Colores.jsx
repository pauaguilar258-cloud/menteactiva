import { colorDeSerie, coloresDe } from '../data/colores';

// Muestras de color de un mueble. La primera es la suya, y se elige con `null`
export default function Colores({ tipo, elegido = null, alElegir, className = '' }) {
  const opciones = [{ id: null, nombre: 'Original', hex: colorDeSerie(tipo) }, ...coloresDe(tipo)];
  return (
    <div role="group" aria-label="Color" className={className}>
      {opciones.map(({ id, nombre, hex }) => (
        <button
          key={nombre}
          type="button"
          aria-label={nombre}
          aria-pressed={id === elegido}
          title={nombre}
          onClick={() => alElegir(id)}
          className="shrink-0 w-11 h-11 grid place-items-center cursor-pointer"
        >
          <span
            className={`block w-9 h-9 rounded-full p-0.5 border-2 transition-colors ${id === elegido ? 'border-acento' : 'border-transparent'}`}
          >
            <span className="block w-full h-full rounded-full border border-black/15" style={{ background: hex }} />
          </span>
        </button>
      ))}
    </div>
  );
}
