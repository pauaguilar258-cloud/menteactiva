import { useEffect, useState } from 'react';
import { muestraDeEstilo } from './dibujosCasa';

// Se dibuja cuando el navegador tiene un hueco, para no frenar la apertura de la página
export default function MuestraEstilo({ id, className = '' }) {
  const [foto, setFoto] = useState(null);

  useEffect(() => {
    const espera = setTimeout(() => setFoto(muestraDeEstilo(id)), 0);
    return () => clearTimeout(espera);
  }, [id]);

  return foto ? <img src={foto} alt="" className={`aparecer object-cover ${className}`} /> : <div className={`bg-papel3 ${className}`} />;
}
