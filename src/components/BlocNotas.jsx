import { useState, useEffect, useRef } from 'react';
import {
  NotebookPen, Type, Pencil, Eraser, Trash2, Undo2, X, Check
} from 'lucide-react';

const CLAVE_NOTAS_TEXTO = 'menteactiva_bloc_notas_texto_v1';
const CLAVE_NOTAS_DIBUJO = 'menteactiva_bloc_notas_dibujo_v1';

const COLORES_LAPIZ = [
  { nombre: 'Índigo', valor: '#4f46e5' },
  { nombre: 'Carbón', valor: '#0f172a' },
  { nombre: 'Esmeralda', valor: '#059669' },
  { nombre: 'Ámbar', valor: '#d97706' },
  { nombre: 'Rosa', valor: '#e11d48' }
];

export default function BlocNotas({ abierto, alCerrar }) {
  const [modo, setModo] = useState('texto'); // 'texto' | 'lapiz'
  const [texto, setTexto] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_NOTAS_TEXTO) || '';
    } catch {
      return '';
    }
  });
  const [estadoGuardado, setEstadoGuardado] = useState('Guardado');

  const [herramienta, setHerramienta] = useState('lapiz'); // 'lapiz' | 'goma'
  const [color, setColor] = useState('#4f46e5');
  const [grosor, setGrosor] = useState(3);
  const [dibujando, setDibujando] = useState(false);

  const canvasRef = useRef(null);
  const historialRef = useRef([]);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_NOTAS_TEXTO, texto);
      setEstadoGuardado('Guardado');
    } catch {
      setEstadoGuardado('Sin espacio');
    }
  }, [texto]);

  const guardarLienzoEnStorage = (canvas) => {
    if (!canvas) return;
    try {
      localStorage.setItem(CLAVE_NOTAS_DIBUJO, canvas.toDataURL('image/png'));
      setEstadoGuardado('Guardado');
    } catch {
      // Ignorar si el navegador bloquea el almacenamiento
    }
  };

  const guardarInstantaneaHistorial = (canvas) => {
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const pila = historialRef.current;
      if (pila[pila.length - 1] !== dataUrl) {
        pila.push(dataUrl);
        if (pila.length > 20) pila.shift();
      }
    } catch {
      // Ignorar errores de lienzo
    }
  };

  useEffect(() => {
    if (!abierto || modo !== 'lapiz') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const ancho = 640;
    const alto = 340;
    canvas.width = ancho;
    canvas.height = alto;

    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, ancho, alto);

    try {
      const guardado = localStorage.getItem(CLAVE_NOTAS_DIBUJO);
      if (guardado) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, ancho, alto);
          historialRef.current = [canvas.toDataURL('image/png')];
        };
        img.src = guardado;
        return;
      }
    } catch {
      // Continuar con lienzo en blanco
    }

    historialRef.current = [canvas.toDataURL('image/png')];
  }, [abierto, modo]);

  const obtenerCoordenadas = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const escalaX = canvas.width / rect.width;
    const escalaY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * escalaX,
      y: (e.clientY - rect.top) * escalaY
    };
  };

  const empezarTrazo = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    guardarInstantaneaHistorial(canvas);
    const ctx = canvas.getContext('2d');
    const { x, y } = obtenerCoordenadas(e, canvas);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = herramienta === 'goma' ? grosor * 4 : grosor;
    ctx.strokeStyle = herramienta === 'goma' ? '#fffbeb' : color;

    e.currentTarget.setPointerCapture(e.pointerId);
    setDibujando(true);
  };

  const moverTrazo = (e) => {
    if (!dibujando) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = obtenerCoordenadas(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const terminarTrazo = (e) => {
    if (!dibujando) return;
    setDibujando(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.closePath();
    if (e?.pointerId && e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    guardarInstantaneaHistorial(canvas);
    guardarLienzoEnStorage(canvas);
  };

  const deshacerTrazo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historialRef.current.length <= 1) return;
    historialRef.current.pop();
    const anterior = historialRef.current[historialRef.current.length - 1];
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      guardarLienzoEnStorage(canvas);
    };
    img.src = anterior;
  };

  const limpiarTodo = () => {
    if (modo === 'texto') {
      setTexto('');
      try {
        localStorage.removeItem(CLAVE_NOTAS_TEXTO);
      } catch {
        // Ignorar
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    guardarInstantaneaHistorial(canvas);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    guardarInstantaneaHistorial(canvas);
    guardarLienzoEnStorage(canvas);
  };

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-xl bg-amber-50 border border-amber-200 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Cabecera del bloc */}
        <div className="px-4 py-3 bg-white border-b border-amber-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <NotebookPen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Bloc de notas</h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                <Check className="w-3 h-3" /> {estadoGuardado}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={limpiarTodo}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer"
              title={modo === 'texto' ? 'Borrar texto' : 'Limpiar lienzo'}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Borrar</span>
            </button>

            <button
              type="button"
              onClick={alCerrar}
              aria-label="Cerrar bloc de notas"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Selector de modo: Escribir o Lápiz */}
        <div className="px-4 pt-3 pb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-2xl bg-amber-100/80 border border-amber-200">
            <button
              type="button"
              onClick={() => setModo('texto')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                modo === 'texto'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-amber-900/75 hover:text-slate-900'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Escribir</span>
            </button>
            <button
              type="button"
              onClick={() => setModo('lapiz')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                modo === 'lapiz'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-amber-900/75 hover:text-slate-900'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Lápiz</span>
            </button>
          </div>

          {modo === 'lapiz' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHerramienta('lapiz')}
                className={`p-2 rounded-xl border text-xs cursor-pointer ${
                  herramienta === 'lapiz'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-amber-200'
                }`}
                title="Lápiz"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setHerramienta('goma')}
                className={`p-2 rounded-xl border text-xs cursor-pointer ${
                  herramienta === 'goma'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-amber-200'
                }`}
                title="Goma de borrar"
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>

              {herramienta === 'lapiz' && (
                <div className="flex items-center gap-1 px-1.5 py-1 rounded-xl bg-white border border-amber-200">
                  {COLORES_LAPIZ.map((c) => (
                    <button
                      key={c.valor}
                      type="button"
                      onClick={() => setColor(c.valor)}
                      aria-label={c.nombre}
                      className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                        color === c.valor ? 'scale-125 ring-2 ring-offset-1 ring-slate-400' : ''
                      }`}
                      style={{ backgroundColor: c.valor }}
                    />
                  ))}
                </div>
              )}

              <select
                value={grosor}
                onChange={(e) => setGrosor(Number(e.target.value))}
                aria-label="Grosor del trazo"
                className="px-2 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-bold text-slate-700"
              >
                <option value={2}>Fino</option>
                <option value={3}>Medio</option>
                <option value={6}>Grueso</option>
              </select>

              <button
                type="button"
                onClick={deshacerTrazo}
                aria-label="Deshacer trazo"
                className="p-2 rounded-xl bg-white border border-amber-200 text-slate-700 hover:bg-amber-100/60 cursor-pointer"
                title="Deshacer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Contenido: Escribir o Lienzo */}
        <div className="p-4 pt-1">
          {modo === 'texto' ? (
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Apunta aquí tus pistas, números, combinaciones o ideas mientras juegas..."
              rows={9}
              className="w-full p-4 rounded-2xl bg-[#fffbeb] border border-amber-200/90 text-sm text-slate-900 placeholder:text-amber-900/40 leading-relaxed focus:outline-none focus:border-amber-400 resize-none"
            />
          ) : (
            <div className="rounded-2xl overflow-hidden border border-amber-200/90 bg-[#fffbeb] shadow-inner">
              <canvas
                ref={canvasRef}
                onPointerDown={empezarTrazo}
                onPointerMove={moverTrazo}
                onPointerUp={terminarTrazo}
                onPointerCancel={terminarTrazo}
                className="w-full h-[270px] sm:h-[310px] block touch-none cursor-crosshair"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}