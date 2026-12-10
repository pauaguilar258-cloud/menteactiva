import { useState, useEffect } from 'react';
import { ArrowLeft, RotateCcw, Shuffle, XCircle, Sparkles } from 'lucide-react';
import { TABLEROS_CONEXIONES } from '../data/conexiones';

function mezclarArray(array) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export default function ConexionPalabras({ alVolver, onCompletarNivel }) {
  const [indiceTablero, setIndiceTablero] = useState(0);
  const tableroActual = TABLEROS_CONEXIONES[indiceTablero];

  const [palabrasPendientes, setPalabrasPendientes] = useState([]);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [gruposResueltos, setGruposResueltos] = useState([]);
  const [intentosRestantes, setIntentosRestantes] = useState(4);
  const [mensaje, setMensaje] = useState('');
  const [terminado, setTerminado] = useState(false);

  const iniciarTablero = (idx) => {
    const tablero = TABLEROS_CONEXIONES[idx];
    const todas = tablero.grupos.flatMap(g => g.palabras);
    setPalabrasPendientes(mezclarArray(todas));
    setSeleccionadas([]);
    setGruposResueltos([]);
    setIntentosRestantes(4);
    setMensaje('');
    setTerminado(false);
  };

  useEffect(() => {
    iniciarTablero(indiceTablero);
  }, [indiceTablero]);

  const mostrarAviso = (texto) => {
    setMensaje(texto);
    setTimeout(() => setMensaje(''), 2500);
  };

  const alternarPalabra = (palabra) => {
    if (terminado) return;
    if (seleccionadas.includes(palabra)) {
      setSeleccionadas(seleccionadas.filter(p => p !== palabra));
    } else if (seleccionadas.length < 4) {
      setSeleccionadas([...seleccionadas, palabra]);
    }
  };

  const comprobarSeleccion = () => {
    if (seleccionadas.length !== 4 || terminado) return;

    // Comprobar si coincide exactamente con algún grupo
    const grupoAcertado = tableroActual.grupos.find(grupo =>
      seleccionadas.every(palabra => grupo.palabras.includes(palabra))
    );

    if (grupoAcertado) {
      const nuevosResueltos = [...gruposResueltos, grupoAcertado];
      setGruposResueltos(nuevosResueltos);
      setPalabrasPendientes(palabrasPendientes.filter(p => !grupoAcertado.palabras.includes(p)));
      setSeleccionadas([]);

      if (nuevosResueltos.length === 4) {
        setTerminado(true);
        if (typeof onCompletarNivel === 'function') {
          onCompletarNivel(indiceTablero + 1);
        }
      }
      return;
    }

    // Comprobar si acertó 3 de 4 en algún grupo
    const casiAcierta = tableroActual.grupos.some(grupo => {
      const coincidencias = seleccionadas.filter(p => grupo.palabras.includes(p)).length;
      return coincidencias === 3;
    });

    const nuevosIntentos = intentosRestantes - 1;
    setIntentosRestantes(nuevosIntentos);

    if (nuevosIntentos <= 0) {
      // Mostrar solución completa al perder
      setGruposResueltos(tableroActual.grupos);
      setPalabrasPendientes([]);
      setSeleccionadas([]);
      setTerminado(true);
      mostrarAviso('Sin intentos. ¡Mira las conexiones!');
    } else {
      mostrarAviso(casiAcierta ? '¡Casi! Tienes 3 de 4 correctas' : 'No forman un grupo, intenta de nuevo');
    }
  };

  const siguienteTablero = () => {
    const siguiente = (indiceTablero + 1) % TABLEROS_CONEXIONES.length;
    setIndiceTablero(siguiente);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Conexión de Palabras</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
            Tablero {indiceTablero + 1}: {tableroActual.titulo}
          </span>
        </div>
        <button
          onClick={() => iniciarTablero(indiceTablero)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
          title="Reiniciar tablero"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      <p className="text-sm text-slate-600 mb-4 text-center">
        Crea <strong>4 grupos de 4 conceptos</strong> que compartan una relación temática.
      </p>

      {/* Aviso flotante */}
      {mensaje && (
        <div className="mb-3 px-4 py-1.5 bg-slate-800 text-white text-sm font-medium rounded-full shadow">
          {mensaje}
        </div>
      )}

      {/* Grupos ya resueltos */}
      <div className="w-full flex flex-col gap-2.5 mb-2.5">
        {gruposResueltos.map((grupo) => (
          <div
            key={grupo.tema}
            className={`${grupo.color} p-4 rounded-xl text-center shadow-sm transition-all`}
          >
            <div className="font-extrabold text-sm sm:text-base uppercase tracking-wide">
              {grupo.tema}
            </div>
            <div className="font-bold text-xs sm:text-sm mt-0.5">
              {grupo.palabras.join(' • ')}
            </div>
            <p className="text-xs mt-1.5 opacity-90 font-medium">
              {grupo.explicacion}
            </p>
          </div>
        ))}
      </div>

      {/* Cuadrícula de palabras pendientes */}
      {palabrasPendientes.length > 0 && (
        <div className="w-full grid grid-cols-4 gap-2 sm:gap-2.5 mb-6">
          {palabrasPendientes.map((palabra) => {
            const estaSeleccionada = seleccionadas.includes(palabra);
            return (
              <button
                key={palabra}
                onClick={() => alternarPalabra(palabra)}
                className={`h-16 sm:h-20 px-1 rounded-xl font-bold text-xs sm:text-sm tracking-tight flex items-center justify-center text-center transition-all cursor-pointer select-none border-2 ${
                  estaSeleccionada
                    ? 'bg-slate-800 text-white border-slate-800 scale-95 shadow-inner'
                    : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200 shadow-xs'
                }`}
              >
                {palabra}
              </button>
            );
          })}
        </div>
      )}

      {/* Indicador de errores restantes */}
      {!terminado && (
        <div className="flex items-center gap-2 mb-5 text-sm text-slate-600 font-medium">
          <span>Errores permitidos:</span>
          <div className="flex gap-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-colors ${
                  i < intentosRestantes ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Botones de acción */}
      {!terminado ? (
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => setPalabrasPendientes(mezclarArray(palabrasPendientes))}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
          >
            <Shuffle className="w-4 h-4" /> Mezclar
          </button>

          <button
            onClick={() => setSeleccionadas([])}
            disabled={seleccionadas.length === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 font-semibold text-sm cursor-pointer"
          >
            <XCircle className="w-4 h-4" /> Limpiar
          </button>

          <button
            onClick={comprobarSeleccion}
            disabled={seleccionadas.length !== 4}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
          >
            Comprobar ({seleccionadas.length}/4)
          </button>
        </div>
      ) : (
        <div className="w-full p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-center mt-2">
          <div className="flex items-center justify-center gap-2 font-bold text-lg text-slate-800 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            {intentosRestantes > 0 ? '¡Tablero completado!' : '¡Buen intento!'}
          </div>
          <button
            onClick={siguienteTablero}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Jugar siguiente tablero
          </button>
        </div>
      )}
    </div>
  );
}
