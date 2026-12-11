import { useState, useEffect } from 'react';
import { X, NotebookPen, Trash2, Check } from 'lucide-react';

const CLAVE_NOTAS = 'menteactiva_bloc_notas_v1';

export default function BlocNotas({ abierto, alCerrar }) {
  const [texto, setTexto] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_NOTAS) || '';
    } catch {
      return '';
    }
  });
  const [guardadoAviso, setGuardadoAviso] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_NOTAS, texto);
      setGuardadoAviso(true);
      const timer = setTimeout(() => setGuardadoAviso(false), 1200);
      return () => clearTimeout(timer);
    } catch {
      return undefined;
    }
  }, [texto]);

  useEffect(() => {
    if (!abierto) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') alCerrar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  const limpiarNotas = () => {
    setTexto('');
    try {
      localStorage.removeItem(CLAVE_NOTAS);
    } catch {
      // Ignorar si localStorage no está disponible
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2B1D14]/45 backdrop-blur-2xs flex items-center justify-center p-4"
      onClick={alCerrar}
    >
      <div
        className="w-full max-w-lg bg-[#F6EFE2] border border-[#D4C2A6] rounded-3xl shadow-xl overflow-hidden text-[#2B1D14]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#EFE4D2] border-b border-[#D4C2A6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#7E492B] text-[#F7F0E2] flex items-center justify-center">
              <NotebookPen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#2B1D14]">
                Bloc de notas rápido
              </h3>
              <p className="text-[11px] text-[#6F5949]">
                Apunta combinaciones, pistas o ideas mientras juegas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar bloc de notas"
            className="p-2 rounded-xl bg-[#E5D7C1] hover:bg-[#D8C6AA] text-[#352319] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <textarea
            rows={8}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe aquí tus anotaciones para sudokus, criptogramas, escaleras de palabras o código cooperativo..."
            className="w-full p-4 rounded-2xl bg-[#EFE4D2] border border-[#D4C2A6] text-sm text-[#2B1D14] placeholder:text-[#8E7868] focus:outline-none focus:border-[#8C5230] resize-y leading-relaxed"
          />

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-[#6F5949] font-medium">
              {guardadoAviso ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#4D7C5B]" />
                  <span className="text-[#3B5E2B] font-bold">Guardado automáticamente</span>
                </>
              ) : (
                <span>Se guarda en este navegador</span>
              )}
            </span>

            <button
              type="button"
              onClick={limpiarNotas}
              disabled={!texto}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE4D2] hover:bg-[#F5E0DC] text-[#6E231B] disabled:opacity-40 border border-[#D4C2A6] font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrar todo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}