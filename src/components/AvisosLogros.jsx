import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MEDALLAS, sumaDeGranos } from '../utils/logros';
import { usePresencia } from '../utils/movimiento';
import { GranoCafeIcon } from './MuebleArte';
import Medalla from './Medalla';

const MAXIMO_SUELTOS = 3;
const DURACION_MS = 7000;
const DURACION_RESUMEN_MS = 15000;
const CHISPAS = Array.from({ length: 8 }, (_, i) => i * 45);

function Tarjeta({ medalla, icono, arriba, titulo, granos, orden = 0, alVer, alCerrar }) {
  return (
    <div className="logro-tarjeta" style={{ '--orden': orden }}>
      <button type="button" onClick={alVer} className="flex items-center gap-3 min-w-0 flex-1 p-3 text-left cursor-pointer">
        <span className="logro-simbolo">
          {CHISPAS.map((giro) => (
            <i key={giro} className="logro-chispa" style={{ '--giro': `${giro}deg` }} />
          ))}
          <Medalla medalla={medalla} icono={icono} className="w-14 h-14" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm text-tinta2">{arriba}</span>
          <span className="block font-bold leading-snug">{titulo}</span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-realce">
            <GranoCafeIcon className="w-4 h-4" /> +{granos} granitos
          </span>
        </span>
      </button>
      {alCerrar && (
        <button type="button" onClick={alCerrar} aria-label="Cerrar logros" className="w-11 h-11 grid place-items-center text-tinta2 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

// Los logros recién conseguidos, arriba a la derecha. Si llegan muchos de golpe se cuentan en una sola tarjeta.
export default function AvisosLogros({ logros, alVer, alCerrar }) {
  const [ultimos, setUltimos] = useState(logros);
  if (logros.length && logros !== ultimos) setUltimos(logros);
  const visible = usePresencia(logros.length > 0);
  const muchos = ultimos.length > MAXIMO_SUELTOS;

  useEffect(() => {
    if (!logros.length) return undefined;
    const espera = setTimeout(alCerrar, logros.length > MAXIMO_SUELTOS ? DURACION_RESUMEN_MS : DURACION_MS);
    return () => clearTimeout(espera);
  }, [logros, alCerrar]);

  if (!visible) return null;
  return (
    <div className={`self-end flex flex-col gap-2 w-80 max-w-full ${logros.length ? '' : 'logros-salen'}`}>
      {muchos ? (
        <Tarjeta
          medalla="oro"
          icono="Trophy"
          arriba="Todo esto ya es tuyo"
          titulo={`${ultimos.length} logros conseguidos`}
          granos={sumaDeGranos(ultimos)}
          alVer={alVer}
          alCerrar={alCerrar}
        />
      ) : (
        ultimos.map((l, i) => (
          <Tarjeta
            key={l.id}
            {...l}
            arriba={`Logro de ${MEDALLAS[l.medalla].nombre.toLowerCase()}`}
            orden={i}
            alVer={alVer}
            alCerrar={i === 0 ? alCerrar : null}
          />
        ))
      )}
    </div>
  );
}
