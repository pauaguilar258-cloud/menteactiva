import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Shuffle, Delete, CornerDownLeft, Sparkles, ChevronRight } from 'lucide-react';
import { RETOS_PANAL } from '../data/panal';

const RANGOS = [
  { nombre: 'Principiante', porcentaje: 0 },
  { nombre: 'Iniciado', porcentaje: 0.1 },
  { nombre: 'Avanzado', porcentaje: 0.25 },
  { nombre: 'Experto', porcentaje: 0.45 },
  { nombre: 'Genio', porcentaje: 0.7 }
];

function calcularPuntosPalabra(palabra, letrasSet) {
  if (palabra.length === 3) return 1;
  const esPangrama = [...letrasSet].every(l => palabra.includes(l));
  return palabra.length + (esPangrama ? 7 : 0);
}

export default function PanalLetras({ alVolver, onCompletarNivel }) {
  const [indiceReto, setIndiceReto] = useState(0);
  const reto = RETOS_PANAL[indiceReto];

  const [exteriores, setExteriores] = useState(reto.exteriores);
  const [entrada, setEntrada] = useState('');
  const [encontradas, setEncontradas] = useState([]);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: 'info' });
  const [verLista, setVerLista] = useState(false);
  const [retoCompletadoRegistrado, setRetoCompletadoRegistrado] = useState(false);

  const letrasValidas = new Set([reto.central, ...reto.exteriores]);
  const puntosMaximos = reto.palabras.reduce(
    (acc, p) => acc + calcularPuntosPalabra(p, letrasValidas),
    0
  );
  const puntosActuales = encontradas.reduce(
    (acc, p) => acc + calcularPuntosPalabra(p, letrasValidas),
    0
  );

  const rangoActual = [...RANGOS]
    .reverse()
    .find(r => puntosActuales >= Math.floor(puntosMaximos * r.porcentaje)) || RANGOS[0];

  const metaAlcanzada =
    puntosMaximos > 0 &&
    (puntosActuales >= Math.floor(puntosMaximos * 0.7) ||
      encontradas.length === reto.palabras.length);

  useEffect(() => {
    setExteriores(RETOS_PANAL[indiceReto].exteriores);
    setEntrada('');
    setEncontradas([]);
    setMensaje({ texto: '', tipo: 'info' });
    setRetoCompletadoRegistrado(false);
  }, [indiceReto]);

  useEffect(() => {
    if (metaAlcanzada && !retoCompletadoRegistrado) {
      setRetoCompletadoRegistrado(true);
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(indiceReto + 1);
      }
    }
  }, [metaAlcanzada, retoCompletadoRegistrado, onCompletarNivel, indiceReto]);

  const mostrarAviso = (texto, tipo = 'info') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: 'info' }), 2200);
  };

  const mezclarExteriores = () => {
    setExteriores(prev => [...prev].sort(() => Math.random() - 0.5));
  };

  const comprobarPalabra = useCallback(() => {
    const palabra = entrada.trim().toUpperCase();
    setEntrada('');

    if (palabra.length < 3) {
      mostrarAviso('Mínimo 3 letras', 'error');
      return;
    }
    if (!palabra.includes(reto.central)) {
      mostrarAviso(`Debe contener la letra central (${reto.central})`, 'error');
      return;
    }
    if (![...palabra].every(l => letrasValidas.has(l))) {
      mostrarAviso('Has usado letras que no están en el panal', 'error');
      return;
    }
    if (encontradas.includes(palabra)) {
      mostrarAviso('Ya has encontrado esa palabra', 'error');
      return;
    }
    if (!reto.palabras.includes(palabra)) {
      mostrarAviso('No está en el diccionario de este reto', 'error');
      return;
    }

    const pts = calcularPuntosPalabra(palabra, letrasValidas);
    const esPangrama = [...letrasValidas].every(l => palabra.includes(l));
    setEncontradas(prev => [palabra, ...prev]);

    if (esPangrama) {
      mostrarAviso(`¡PANGRAMA! +${pts} puntos`, 'exito');
    } else {
      mostrarAviso(`¡Bien! +${pts} ${pts === 1 ? 'punto' : 'puntos'}`, 'exito');
    }
  }, [entrada, reto, letrasValidas, encontradas]);

  useEffect(() => {
    const manejarTeclado = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tecla = e.key.toUpperCase();
      if (tecla === 'BACKSPACE') {
        setEntrada(prev => prev.slice(0, -1));
      } else if (tecla === 'ENTER') {
        comprobarPalabra();
      } else if (tecla === ' ') {
        e.preventDefault();
        mezclarExteriores();
      } else if (/^[A-ZÑ]$/.test(tecla)) {
        setEntrada(prev => prev + tecla);
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [comprobarPalabra]);

  const siguienteReto = () => {
    setIndiceReto((indiceReto + 1) % RETOS_PANAL.length);
  };

  // Coordenadas geométricas exactas (desplazamiento en píxeles desde el centro)
  // Radio = 82px para hexágonos de 80x70px -> separación uniforme de ~6px entre todos
  const offsetsHexagonos = [
    { x: 0, y: -82 },    // Arriba
    { x: 71, y: -41 },   // Arriba-derecha
    { x: 71, y: 41 },    // Abajo-derecha
    { x: 0, y: 82 },     // Abajo
    { x: -71, y: 41 },   // Abajo-izquierda
    { x: -71, y: -41 }   // Arriba-izquierda
  ];

  const progresoPorcentaje = Math.min(100, Math.round((puntosActuales / (puntosMaximos * 0.7)) * 100));
  const estiloHexagono = 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)';

  return (
    <div className="max-w-lg mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">El Panal de Letras</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
            {reto.titulo}
          </span>
        </div>
        <button
          onClick={siguienteReto}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          Otro <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Barra de Rango y Puntuación */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-3.5 mb-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
          <span className="text-amber-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Rango: {rangoActual.nombre}
          </span>
          <span className="text-slate-600">
            {puntosActuales} pts • {encontradas.length}/{reto.palabras.length} palabras
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-300 rounded-full"
            style={{ width: `${progresoPorcentaje}%` }}
          />
        </div>
      </div>

      {/* Caja desplegable de palabras encontradas */}
      <div className="w-full mb-4">
        <button
          onClick={() => setVerLista(!verLista)}
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-left text-xs text-slate-600 flex items-center justify-between cursor-pointer"
        >
          <span className="truncate font-medium">
            {encontradas.length === 0
              ? 'Tus palabras aparecerán aquí...'
              : encontradas.join(', ')}
          </span>
          <span className="font-bold text-amber-700 ml-2 shrink-0">
            {verLista ? 'Ocultar' : `Ver (${encontradas.length})`}
          </span>
        </button>

        {verLista && encontradas.length > 0 && (
          <div className="mt-2 p-3 bg-white border border-slate-200 rounded-xl flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
            {encontradas.map(p => {
              const esPangrama = [...letrasValidas].every(l => p.includes(l));
              return (
                <span
                  key={p}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                    esPangrama
                      ? 'bg-amber-400 text-amber-950'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {p}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Aviso flotante */}
      <div className="h-7 mb-2 flex items-center justify-center">
        {mensaje.texto && (
          <span
            className={`px-3.5 py-1 rounded-full text-xs font-bold shadow-xs ${
              mensaje.tipo === 'exito'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-white'
            }`}
          >
            {mensaje.texto}
          </span>
        )}
      </div>

      {/* Palabra que se está escribiendo */}
      <div className="h-12 flex items-center justify-center mb-3">
        {entrada ? (
          <div className="text-3xl font-black tracking-wider flex">
            {[...entrada].map((letra, i) => (
              <span
                key={i}
                className={
                  letra === reto.central
                    ? 'text-amber-500'
                    : letrasValidas.has(letra)
                      ? 'text-slate-900'
                      : 'text-rose-400'
                }
              >
                {letra}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-slate-400 text-sm font-medium">
            Toca o escribe letras (mín. 3, usa la central)
          </span>
        )}
      </div>

      {/* Panal Hexagonal simétrico de 7 letras */}
      <div className="relative w-64 h-64 mb-6 select-none flex items-center justify-center">
        {/* Celda Central */}
        <button
          onClick={() => setEntrada(prev => prev + reto.central)}
          style={{
            width: '80px',
            height: '70px',
            clipPath: estiloHexagono
          }}
          className="absolute bg-amber-400 hover:bg-amber-500 active:scale-95 text-slate-950 font-black text-2xl flex items-center justify-center transition-transform cursor-pointer"
        >
          {reto.central}
        </button>

        {/* 6 Celdas Exteriores perfectamente equidistantes */}
        {exteriores.map((letra, idx) => {
          const { x, y } = offsetsHexagonos[idx];
          return (
            <button
              key={`${letra}-${idx}`}
              onClick={() => setEntrada(prev => prev + letra)}
              style={{
                width: '80px',
                height: '70px',
                transform: `translate(${x}px, ${y}px)`,
                clipPath: estiloHexagono
              }}
              className="absolute bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-800 font-extrabold text-2xl flex items-center justify-center transition-transform cursor-pointer"
            >
              {letra}
            </button>
          );
        })}
      </div>

      {/* Controles inferiores */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setEntrada(prev => prev.slice(0, -1))}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
        >
          <Delete className="w-4 h-4" /> Borrar
        </button>

        <button
          onClick={mezclarExteriores}
          className="p-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 cursor-pointer"
          title="Mezclar letras exteriores"
        >
          <Shuffle className="w-5 h-5" />
        </button>

        <button
          onClick={comprobarPalabra}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-xs cursor-pointer"
        >
          <CornerDownLeft className="w-4 h-4" /> Enviar
        </button>
      </div>
    </div>
  );
}
