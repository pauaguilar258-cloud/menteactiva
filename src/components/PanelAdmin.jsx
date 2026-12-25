import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, ShieldCheck, RefreshCw, Users
} from 'lucide-react';
import {
  obtenerTodosLosPerfilesNube,
  calcularResumenUsuario,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

export default function PanelAdmin({
  listaJuegos = CATALOGO_PROGRESO,
  alVolver
}) {
  const [perfiles, setPerfiles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargarPerfiles = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const filas = await obtenerTodosLosPerfilesNube();
      const enriquecidos = filas.map((fila) => {
        const estadoTemp = {
          usuarioActivo: fila.usuario,
          sesionIniciada: true,
          usuarios: {
            [fila.usuario]: fila.perfil
          }
        };
        const resumen = calcularResumenUsuario(estadoTemp, listaJuegos);
        return {
          ...fila,
          nivelesSuperados: resumen.nivelesSuperados,
          nivelesTotales: resumen.nivelesTotales,
          porcentaje: resumen.porcentaje,
          rachaActual: resumen.rachaActual
        };
      });
      setPerfiles(enriquecidos);
    } catch (e) {
      setError(e.message || 'No se pudieron cargar los perfiles desde la nube.');
    } finally {
      setCargando(false);
    }
  }, [listaJuegos]);

  useEffect(() => {
    void cargarPerfiles();
  }, [cargarPerfiles]);

  const cardClass = 'bg-papel border-linea text-tinta';

  const subCardClass = 'bg-papel2 border-linea text-tinta';

  const titleClass = 'text-tinta';
  const mutedClass = 'text-tinta2';

  return (
    <div className={`max-w-4xl mx-auto px-4 py-8 space-y-6 text-tinta`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-11 rounded-xl border min-h-11 text-sm font-semibold cursor-pointer transition-colors ${cardClass} hover:bg-papel3`}
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-realce" />
              <h2 className={`text-xl sm:text-2xl font-bold ${titleClass}`}>
                Panel de control
              </h2>
            </div>
            <p className={`text-xs ${mutedClass}`}>
              Cuentas guardadas en la nube. Para borrar una, hazlo desde Supabase
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void cargarPerfiles()}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-11 rounded-xl bg-acento hover:bg-acento-oscuro disabled:opacity-60 text-[#F7F0E2] min-h-11 text-sm font-semibold cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {error && (
        <div className="bg-[#F5E0DC] border border-[#D99B91] text-[#6E231B] rounded-2xl p-4 text-xs sm:text-sm font-semibold">
          {error}
        </div>
      )}


      <div className={`border rounded-3xl p-5 shadow-2xs space-y-4 ${cardClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-realce" />
            <h3 className={`text-base font-bold ${titleClass}`}>
              Perfiles sincronizados ({perfiles.length})
            </h3>
          </div>
        </div>

        {cargando ? (
          <p className={`text-sm text-center py-8 ${mutedClass}`}>
            Cargando perfiles...
          </p>
        ) : perfiles.length === 0 ? (
          <p className={`text-sm text-center py-8 ${mutedClass}`}>
            No hay perfiles registrados en la nube todavía.
          </p>
        ) : (
          <div className="space-y-2.5">
            {perfiles.map((perfil) => (
              <div
                key={perfil.usuario}
                className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${subCardClass}`}
              >
                <div>
                  <p className={`text-sm font-bold ${titleClass}`}>{perfil.usuario}</p>
                  <p className={`text-xs ${mutedClass}`}>
                    {perfil.nivelesSuperados}/{perfil.nivelesTotales} niveles ({perfil.porcentaje}%) · Racha: {perfil.rachaActual}d
                  </p>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}