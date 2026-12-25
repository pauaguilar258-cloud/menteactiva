import { useState, useEffect, useRef } from 'react';
import {
  X, NotebookPen, Trash2, Check, Type, Pencil, Eraser, Undo2, Copy, Download
} from 'lucide-react';
import { usePresencia } from '../utils/movimiento';

const CLAVE_NOTAS = 'menteactiva_bloc_notas_v1';
const CLAVE_DIBUJO = 'menteactiva_bloc_dibujo_v1';

const COLORES_LAPIZ = [
  { nombre: 'Espresso', valor: '#2B1D14' },
  { nombre: 'Canela', valor: '#8C5230' },
  { nombre: 'Terracota', valor: '#B45309' },
  { nombre: 'Salvia', valor: '#4D7C5B' },
  { nombre: 'Ciruela', valor: '#7A5C7E' }
];

export default function BlocNotas({ abierto, alCerrar }) {
  const visible = usePresencia(abierto);
  const [modo, setModo] = useState('texto'); // 'texto' | 'lapiz'
  const [texto, setTexto] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_NOTAS) || '';
    } catch {
      return '';
    }
  });
  const [guardadoAviso, setGuardadoAviso] = useState(false);
  const [copiadoTexto, setCopiadoTexto] = useState(false);

  // Estado para modo lápiz
  const canvasRef = useRef(null);
  const dibujandoRef = useRef(false);
  const trazoActualRef = useRef([]);
  const [trazos, setTrazos] = useState(() => {
    try {
      const raw = localStorage.getItem(CLAVE_DIBUJO);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [colorLapiz, setColorLapiz] = useState('#2B1D14');
  const [grosorLapiz, setGrosorLapiz] = useState(3);
  const [usarGoma, setUsarGoma] = useState(false);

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
    try {
      localStorage.setItem(CLAVE_DIBUJO, JSON.stringify(trazos));
    } catch {
      // Ignorar si excede almacenamiento o no está disponible
    }
  }, [trazos]);

  useEffect(() => {
    if (!abierto) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') alCerrar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abierto, alCerrar]);

  const redibujarCanvas = (listaTrazos, borradorTrazo = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#EFE4D2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const todos = borradorTrazo ? [...listaTrazos, borradorTrazo] : listaTrazos;
    for (const trazo of todos) {
      if (!trazo || !Array.isArray(trazo.puntos) || trazo.puntos.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = trazo.grosor || 3;
      ctx.strokeStyle = trazo.esGoma ? '#EFE4D2' : (trazo.color || '#2B1D14');

      ctx.beginPath();
      const [primero, ...resto] = trazo.puntos;
      ctx.moveTo(primero.x, primero.y);
      if (resto.length === 0) {
        ctx.lineTo(primero.x + 0.1, primero.y + 0.1);
      } else {
        for (const pt of resto) {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    if (!abierto || modo !== 'lapiz') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ajustarTamano = () => {
      const rect = canvas.getBoundingClientRect();
      const ancho = Math.max(260, Math.floor(rect.width));
      const alto = 260;
      if (canvas.width !== ancho || canvas.height !== alto) {
        canvas.width = ancho;
        canvas.height = alto;
      }
      redibujarCanvas(trazos);
    };

    ajustarTamano();
    window.addEventListener('resize', ajustarTamano);
    return () => window.removeEventListener('resize', ajustarTamano);
  }, [abierto, modo, trazos]);

  if (!visible) return null;

  const obtenerPuntoRelativo = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const escalaX = canvas.width / (rect.width || 1);
    const escalaY = canvas.height / (rect.height || 1);
    return {
      x: (e.clientX - rect.left) * escalaX,
      y: (e.clientY - rect.top) * escalaY
    };
  };

  const iniciarTrazo = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dibujandoRef.current = true;
    const pt = obtenerPuntoRelativo(e);
    const nuevo = {
      color: colorLapiz,
      grosor: usarGoma ? grosorLapiz * 3.5 : grosorLapiz,
      esGoma: usarGoma,
      puntos: [pt]
    };
    trazoActualRef.current = nuevo;
    redibujarCanvas(trazos, nuevo);
  };

  const moverTrazo = (e) => {
    if (!dibujandoRef.current || !trazoActualRef.current) return;
    const pt = obtenerPuntoRelativo(e);
    trazoActualRef.current = {
      ...trazoActualRef.current,
      puntos: [...trazoActualRef.current.puntos, pt]
    };
    redibujarCanvas(trazos, trazoActualRef.current);
  };

  const terminarTrazo = () => {
    if (!dibujandoRef.current) return;
    dibujandoRef.current = false;
    const terminado = trazoActualRef.current;
    trazoActualRef.current = null;
    if (terminado && terminado.puntos.length > 0) {
      const siguiente = [...trazos, terminado];
      setTrazos(siguiente);
      redibujarCanvas(siguiente);
    }
  };

  const deshacerTrazo = () => {
    if (trazos.length === 0) return;
    const siguiente = trazos.slice(0, -1);
    setTrazos(siguiente);
    redibujarCanvas(siguiente);
  };

  const copiarNotas = async () => {
    if (!texto) return;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoTexto(true);
      setTimeout(() => setCopiadoTexto(false), 1600);
    } catch {
      setCopiadoTexto(false);
    }
  };

  const descargarDibujoPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || trazos.length === 0) return;
    redibujarCanvas(trazos);
    const url = canvas.toDataURL('image/png');
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `esquema-notas-${new Date().toISOString().slice(0, 10)}.png`;
    enlace.click();
  };

  const limpiarTodo = () => {
    if (modo === 'texto') {
      setTexto('');
      try {
        localStorage.removeItem(CLAVE_NOTAS);
      } catch {
        // Ignorar
      }
    } else {
      setTrazos([]);
      try {
        localStorage.removeItem(CLAVE_DIBUJO);
      } catch {
        // Ignorar
      }
      redibujarCanvas([]);
    }
  };

  return (
    <div
      className={`${abierto ? 'velo' : 'velo-sale'} fixed inset-0 z-50 bg-[#2B1D14]/45 flex items-center justify-center p-4`}
      role="dialog"
      aria-modal="true"
      aria-label="Notas"
      onClick={alCerrar}
    >
      <div
        className={`${abierto ? 'hoja' : 'hoja-sale'} w-full max-w-lg bg-papel border border-linea rounded-3xl shadow-xl overflow-hidden text-tinta`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-papel2 border-b border-linea flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-acento text-[#F7F0E2] flex items-center justify-center">
              <NotebookPen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-tinta">
                Notas
              </h3>
              <p className="text-xs text-tinta2">
                Escribe o dibuja mientras juegas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar bloc de notas"
            className="w-11 h-11 grid place-items-center rounded-xl hover:bg-papel3 text-tinta transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {/* Selector Texto / Lápiz + acción rápida de exportar/copiar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-2xl bg-papel2 border border-linea">
              <button
                type="button"
                onClick={() => setModo('texto')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-11 rounded-xl min-h-11 text-sm font-semibold transition-colors cursor-pointer ${
                  modo === 'texto'
                    ? 'bg-acento text-[#F7F0E2]'
                    : 'text-tinta2 hover:text-tinta'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Texto</span>
              </button>

              <button
                type="button"
                onClick={() => setModo('lapiz')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-11 rounded-xl min-h-11 text-sm font-semibold transition-colors cursor-pointer ${
                  modo === 'lapiz'
                    ? 'bg-acento text-[#F7F0E2]'
                    : 'text-tinta2 hover:text-tinta'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Lápiz</span>
              </button>
            </div>

            {modo === 'texto' ? (
              <button
                type="button"
                onClick={() => void copiarNotas()}
                disabled={!texto}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 disabled:opacity-40 border border-linea min-h-11 text-sm font-semibold text-tinta transition-colors cursor-pointer"
              >
                {copiadoTexto ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-verde" />
                    <span className="text-verde">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar texto</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={descargarDibujoPng}
                disabled={trazos.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 disabled:opacity-40 border border-linea min-h-11 text-sm font-semibold text-tinta transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PNG</span>
              </button>
            )}
          </div>

          {modo === 'texto' ? (
            <textarea
              rows={8}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe aquí tus anotaciones para sudokus, criptogramas, escaleras de palabras o código cooperativo..."
              className="w-full p-4 rounded-2xl bg-papel2 border border-linea text-sm text-tinta placeholder:text-tinta2 focus:outline-none focus:border-acento resize-y leading-relaxed"
            />
          ) : (
            <div className="space-y-2.5">
              {/* Barra de herramientas del lápiz */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-papel2 border border-linea">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setUsarGoma(false)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-xl min-h-11 text-sm font-semibold cursor-pointer ${
                      !usarGoma
                        ? 'bg-acento text-[#F7F0E2]'
                        : 'bg-papel3 text-tinta'
                    }`}
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Lápiz</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUsarGoma(true)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-xl min-h-11 text-sm font-semibold cursor-pointer ${
                      usarGoma
                        ? 'bg-acento text-[#F7F0E2]'
                        : 'bg-papel3 text-tinta'
                    }`}
                  >
                    <Eraser className="w-3 h-3" />
                    <span>Goma</span>
                  </button>

                  <button
                    type="button"
                    onClick={deshacerTrazo}
                    disabled={trazos.length === 0}
                    title="Deshacer último trazo"
                    className="inline-flex items-center gap-1 px-2.5 py-1 min-h-11 rounded-xl bg-papel3 hover:bg-papel3 disabled:opacity-40 min-h-11 text-sm font-semibold text-tinta cursor-pointer"
                  >
                    <Undo2 className="w-3 h-3" />
                  </button>
                </div>

                {!usarGoma && (
                  <div className="flex items-center gap-1.5">
                    {COLORES_LAPIZ.map((c) => (
                      <button
                        key={c.valor}
                        type="button"
                        onClick={() => setColorLapiz(c.valor)}
                        title={c.nombre}
                        aria-label={c.nombre}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                          colorLapiz === c.valor
                            ? 'scale-115 ring-2 ring-offset-1 ring-acento'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.valor }}
                      />
                    ))}

                    <select
                      value={grosorLapiz}
                      onChange={(e) => setGrosorLapiz(Number(e.target.value))}
                      aria-label="Grosor del lápiz"
                      className="ml-1 px-2 py-1 rounded-lg bg-papel border border-linea text-xs font-bold text-tinta"
                    >
                      <option value={2}>Fino</option>
                      <option value={3}>Medio</option>
                      <option value={6}>Grueso</option>
                    </select>
                  </div>
                )}
              </div>

              <canvas
                ref={canvasRef}
                onPointerDown={iniciarTrazo}
                onPointerMove={moverTrazo}
                onPointerUp={terminarTrazo}
                onPointerCancel={terminarTrazo}
                className="w-full h-[260px] rounded-2xl border border-linea touch-none cursor-crosshair block"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-tinta2 font-medium">
              {guardadoAviso ? (
                <>
                  <Check className="w-3.5 h-3.5 text-verde" />
                  <span className="text-verde font-bold">Guardado automáticamente</span>
                </>
              ) : (
                <span>Se guarda en este navegador</span>
              )}
            </span>

            <button
              type="button"
              onClick={limpiarTodo}
              disabled={modo === 'texto' ? !texto : trazos.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 rounded-xl bg-papel2 hover:bg-papel3 text-tinta disabled:opacity-40 border border-linea font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{modo === 'texto' ? 'Borrar texto' : 'Borrar dibujo'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}