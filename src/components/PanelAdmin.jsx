import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, ShieldCheck, RefreshCw, Users, Trash2, CheckCircle2
} from 'lucide-react';
import {
  obtenerTodosLosPerfilesNube,
  calcularResumenUsuario,
  CATALOGO_PROGRESO
} from '../utils/progreso.jsx';

const CLAVE_PROGRESO_LOCAL = 'menteactiva_progreso_v1';

export default function PanelAdmin({
  listaJuegos = CATALOGO_PROGRESO,
  ambienteId = 'cafecito',
  alVolver
}) {
  const esVela = ambienteId === 'vela';

  const [perfiles, setPerfiles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [eliminandoUsuario, setEliminandoUsuario] = useState('');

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

  const manejarEliminar = (usuario) => {
    if (!usuario) return;
    setEliminandoUsuario(usuario);
    setError('');
    setAviso('');
    try {
      try {
        const raw = localStorage.getItem(CLAVE_PROGRESO_LOCAL);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.usuarios && parsed.usuarios[usuario]) {
            delete parsed.usuarios[usuario];
            if (parsed.usuarioActivo === usuario) {
              const restantes = Object.keys(parsed.usuarios);
              parsed.usuarioActivo = restantes[0] || 'Invitado';
            }
            localStorage.setItem(CLAVE_PROGRESO_LOCAL, JSON.stringify(parsed));
          }
        }
      } catch {
        // Ignorar si no está en localStorage
      }
      setPerfiles((prev) => prev.filter((p) => p.usuario !== usuario));
      setAviso(`Perfil "${usuario}" quitado de la vista local.`);
    } catch (e) {
      setError(e.message || `No se pudo quitar el perfil "${usuario}".`);
    } finally {
      setEliminandoUsuario('');
    }
  };

  const cardClass = esVela
    ? 'bg-[#31241B] border-[#4C382A] text-[#F4E9D8]'
    : 'bg-[#F6EFE2] border-[#D4C2A6] text-[#2B1D14]';

  const subCardClass = esVela
    ? 'bg-[#261B14] border-[#463326] text-[#F4E9D8]'
    : 'bg-[#EFE4D2] border-[#D4C2A6] text-[#2B1D14]';

  const titleClass = esVela ? 'text-[#F7EFE2]' : 'text-[#2B1D14]';
  const mutedClass = esVela ? 'text-[#C8B296]' : 'text-[#6F5949]';

  return (
    <div className={`max-w-4xl mx-auto px-4 py-8 space-y-6 ${esVela ? 'text-[#F4E9D8]' : 'text-[#2B1D14]'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={alVolver}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${cardClass} ${
              esVela ? 'hover:bg-[#3B2C21]' : 'hover:bg-[#EFE4D2]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#C87D4B]" />
              <h2 className={`text-xl sm:text-2xl font-extrabold ${titleClass}`}>
                Panel de control
              </h2>
            </div>
            <p className={`text-xs ${mutedClass}`}>
              Gestión de perfiles registrados y sincronización en la nube
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void cargarPerfiles()}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7E492B] hover:bg-[#65381F] disabled:opacity-60 text-[#F7F0E2] text-xs font-bold cursor-pointer transition-colors"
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

      {aviso && (
        <div className="bg-[#DCE6D5] border border-[#9BB68D] text-[#2B461F] rounded-2xl p-4 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{aviso}</span>
        </div>
      )}

      <div className={`border rounded-3xl p-5 shadow-2xs space-y-4 ${cardClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#C87D4B]" />
            <h3 className={`text-base font-extrabold ${titleClass}`}>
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
                  <p className={`text-sm font-extrabold ${titleClass}`}>{perfil.usuario}</p>
                  <p className={`text-xs ${mutedClass}`}>
                    {perfil.nivelesSuperados}/{perfil.nivelesTotales} niveles ({perfil.porcentaje}%) · Racha: {perfil.rachaActual}d
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => manejarEliminar(perfil.usuario)}
                  disabled={eliminandoUsuario === perfil.usuario}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5E0DC] hover:bg-[#EBCBC5] text-[#6E231B] disabled:opacity-50 text-xs font-bold cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{eliminandoUsuario === perfil.usuario ? 'Quitando...' : 'Quitar'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}