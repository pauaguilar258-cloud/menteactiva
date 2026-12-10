import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Lightbulb, Sparkles, Trophy, Flame } from 'lucide-react';

function generarSecuencia(dificultad) {
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  if (dificultad === 'medio') {
    const tipo = randInt(0, 2);
    if (tipo === 0) {
      // Progresión aritmética con paso creciente (+d, +d+1, +d+2...)
      const inicio = randInt(3, 18);
      let paso = randInt(2, 5);
      const seq = [inicio];
      for (let i = 1; i < 6; i++) {
        seq.push(seq[i - 1] + paso);
        paso += 1;
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: 'La diferencia entre términos consecutivos aumenta en 1 en cada paso.',
        pista: `Observa cuánto se suma entre el 1.º y 2.º término, y entre el 2.º y 3.º.`
      };
    } else if (tipo === 1) {
      // Doble o triple más un ajuste pequeño
      const inicio = randInt(2, 6);
      const mult = randInt(2, 3);
      const sumar = randInt(1, 3);
      const seq = [inicio];
      for (let i = 1; i < 6; i++) {
        seq.push(seq[i - 1] * mult + sumar);
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: `Cada término se obtiene multiplicando el anterior por ${mult} y sumando ${sumar}.`,
        pista: `Comprueba qué pasa al multiplicar el primer número por ${mult}.`
      };
    } else {
      // Serie alterna de dos ritmos (+a, -b, +a, -b...)
      const inicio = randInt(12, 30);
      const suma = randInt(6, 12);
      const resta = randInt(3, 6);
      const seq = [inicio];
      for (let i = 1; i < 6; i++) {
        seq.push(i % 2 === 1 ? seq[i - 1] + suma : seq[i - 1] - resta);
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: `Alterna sumar ${suma} en pasos impares y restar ${resta} en pasos pares.`,
        pista: `Fíjate en los términos en posiciones 1-3-5 por un lado y 2-4 por otro.`
      };
    }
  }

  if (dificultad === 'dificil') {
    const tipo = randInt(0, 2);
    if (tipo === 0) {
      // Cuadrados desplazados: n^2 + k
      const base = randInt(2, 5);
      const offset = randInt(-3, 5);
      const seq = [];
      for (let i = 0; i < 6; i++) {
        const n = base + i;
        seq.push(n * n + offset);
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: `Sigue el patrón de cuadrados consecutivos (${base}², ${base + 1}², ...) ${offset >= 0 ? `+ ${offset}` : `- ${Math.abs(offset)}`}.`,
        pista: `Compara cada número con los cuadrados perfectos (9, 16, 25, 36, 49...).`
      };
    } else if (tipo === 1) {
      // Estilo Fibonacci: cada término es la suma de los dos anteriores
      const a = randInt(1, 5);
      const b = randInt(2, 6);
      const seq = [a, b];
      for (let i = 2; i < 6; i++) {
        seq.push(seq[i - 1] + seq[i - 2]);
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: 'A partir del tercer término, cada número es la suma de los dos anteriores.',
        pista: `Suma los dos últimos números visibles para obtener el siguiente.`
      };
    } else {
      // Multiplicación con incremento de factor (×2, ×3, ×4...)
      const inicio = randInt(1, 3);
      let factor = 2;
      const seq = [inicio];
      for (let i = 1; i < 6; i++) {
        seq.push(seq[i - 1] * factor);
        factor += 1;
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: 'Se multiplica sucesivamente por 2, luego por 3, luego por 4, y así sucesivamente.',
        pista: `Divide cada término entre el anterior para ver el multiplicador creciente.`
      };
    }
  }

  // Nivel Experto: reglas compuestas o dos subseries entrelazadas
  const tipo = randInt(0, 1);
  if (tipo === 0) {
    // Subseries entrelazadas: posiciones impares ×2, posiciones pares +paso
    const impInicio = randInt(2, 5);
    const parInicio = randInt(10, 25);
    const pasoPar = randInt(4, 9);
    const seq = [];
    let curImpar = impInicio;
    let curPar = parInicio;
    for (let i = 0; i < 6; i++) {
      if (i % 2 === 0) {
        seq.push(curImpar);
        curImpar *= 2;
      } else {
        seq.push(curPar);
        curPar += pasoPar;
      }
    }
    return {
      serie: seq.slice(0, 5),
      respuesta: seq[5],
      regla: `Dos series intercaladas: los puestos impares se duplican (×2) y los pares suman ${pasoPar}.`,
      pista: `Separa la serie en dos: 1.º, 3.º y 5.º número por un lado; 2.º y 4.º por otro.`
    };
  } else {
    // Término n = n*(n+1) + constante (números pronicos desplazados)
    const startN = randInt(2, 5);
    const k = randInt(1, 7);
    const seq = [];
    for (let i = 0; i < 6; i++) {
      const n = startN + i;
      seq.push(n * (n + 1) + k);
    }
    return {
      serie: seq.slice(0, 5),
      respuesta: seq[5],
      regla: `Calcula el producto de dos enteros consecutivos y súmale ${k} en cada posición.`,
      pista: `Resta ${k} a cada término: verás productos de números consecutivos (2×3, 3×4, 4×5...).`
    };
  }
}

export default function SecuenciasLogicas({ alVolver, onCompletarNivel }) {
  const [dificultad, setDificultad] = useState('dificil');
  const [reto, setReto] = useState(() => generarSecuencia('dificil'));
  const [valorUsuario, setValorUsuario] = useState('');
  const [mostrarPista, setMostrarPista] = useState(false);
  const [estado, setEstado] = useState('jugando'); // 'jugando' | 'acertado' | 'fallado'
  const [racha, setRacha] = useState(0);

  const nuevoReto = useCallback((nivel = dificultad) => {
    setReto(generarSecuencia(nivel));
    setValorUsuario('');
    setMostrarPista(false);
    setEstado('jugando');
  }, [dificultad]);

  useEffect(() => {
    nuevoReto(dificultad);
  }, [dificultad, nuevoReto]);

  const comprobar = (e) => {
    e.preventDefault();
    if (estado !== 'jugando') return;
    const num = Number(valorUsuario.trim());
    if (Number.isNaN(num) || valorUsuario.trim() === '') return;

    if (num === reto.respuesta) {
      setEstado('acertado');
      setRacha(r => r + 1);
      const mapaNivel = { medio: 1, dificil: 2, experto: 3 };
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(mapaNivel[dificultad] || 2);
      }
    } else {
      setEstado('fallado');
      setRacha(0);
    }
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
          <h2 className="font-bold text-lg text-slate-800">Secuencias Lógicas</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800">
            Razonamiento Abstracto
          </span>
        </div>
        <button
          onClick={() => nuevoReto(dificultad)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Nueva
        </button>
      </div>

      {/* Selector de dificultad y racha */}
      <div className="w-full flex items-center justify-between gap-2 mb-6">
        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          {[
            { id: 'medio', label: 'Medio' },
            { id: 'dificil', label: 'Difícil' },
            { id: 'experto', label: 'Experto' }
          ].map(nivel => (
            <button
              key={nivel.id}
              onClick={() => setDificultad(nivel.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                dificultad === nivel.id
                  ? 'bg-white text-violet-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {nivel.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700">
          <Flame className={`w-4 h-4 ${racha > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
          Racha: {racha}
        </div>
      </div>

      {/* Serie numérica */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-6 mb-5 shadow-2xs text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
          Deduce el patrón y completa el 6.º término
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {reto.serie.map((num, idx) => (
            <div
              key={idx}
              className="min-w-13 h-14 px-2.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-extrabold text-lg sm:text-xl text-slate-900"
            >
              {num}
            </div>
          ))}

          <div
            className={`min-w-15 h-14 px-3 rounded-xl border-2 border-dashed flex items-center justify-center font-black text-xl ${
              estado === 'acertado'
                ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                : estado === 'fallado'
                  ? 'bg-rose-100 border-rose-500 text-rose-900'
                  : 'bg-violet-50 border-violet-400 text-violet-700'
            }`}
          >
            {estado === 'jugando' ? (valorUsuario || '?') : reto.respuesta}
          </div>
        </div>
      </div>

      {/* Formulario de respuesta */}
      {estado === 'jugando' ? (
        <form onSubmit={comprobar} className="w-full max-w-sm flex gap-2 mb-4">
          <input
            type="number"
            value={valorUsuario}
            onChange={(e) => setValorUsuario(e.target.value)}
            placeholder="Escribe el número..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-bold text-base focus:outline-none focus:border-violet-500"
            autoFocus
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm shadow-xs cursor-pointer"
          >
            Comprobar
          </button>
        </form>
      ) : (
        <div
          className={`w-full p-5 rounded-2xl border text-center mb-4 ${
            estado === 'acertado'
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-slate-900 mb-1">
            <Trophy className={`w-5 h-5 ${estado === 'acertado' ? 'text-amber-500' : 'text-rose-500'}`} />
            {estado === 'acertado'
              ? `¡Correcto! El número es ${reto.respuesta}`
              : `No era ese. El término correcto era ${reto.respuesta}`}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 mb-4">
            <strong>Regla:</strong> {reto.regla}
          </p>
          <button
            onClick={() => nuevoReto(dificultad)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-violet-600 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Siguiente secuencia
          </button>
        </div>
      )}

      {/* Pista opcional */}
      {estado === 'jugando' && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setMostrarPista(!mostrarPista)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-violet-700 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            {mostrarPista ? 'Ocultar pista' : 'Necesito una pista'}
          </button>

          {mostrarPista && (
            <p className="mt-2 text-xs text-violet-900 bg-violet-50 border border-violet-200 px-4 py-2.5 rounded-xl max-w-md">
              {reto.pista}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
