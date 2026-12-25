import { useState, useMemo } from 'react';
import { ArrowLeft, Lightbulb, Trophy } from 'lucide-react';
import { EtiquetaNivel, BotonSiguiente, BotonReintentar } from './comunes';
import { crearAzar, dificultadDeNivel, enteroEntre, semillaDeIntento } from '../utils/azar';

export function generarSecuencia(semilla, dificultad) {
  const azar = crearAzar(semilla);
  const randInt = (min, max) => enteroEntre(azar, min, max);

  if (dificultad === 'medio') {
    const tipo = randInt(0, 2);
    if (tipo === 0) {
      // Progresión aritmética con paso creciente (+d, +d+1, +d+2...)
      const inicio = randInt(3, 40);
      let paso = randInt(2, 9);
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
      const inicio = randInt(2, 9);
      const mult = randInt(2, 3);
      const sumar = randInt(1, 6);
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
      const inicio = randInt(12, 45);
      const suma = randInt(7, 15);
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
      const base = randInt(2, 9);
      const offset = randInt(1, 12) * (azar() < 0.4 ? -1 : 1);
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
      const a = randInt(1, 12);
      const b = randInt(2, 15);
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
      const inicio = randInt(1, 25);
      let factor = randInt(2, 3);
      const primero = factor;
      const seq = [inicio];
      for (let i = 1; i < 6; i++) {
        seq.push(seq[i - 1] * factor);
        factor += 1;
      }
      return {
        serie: seq.slice(0, 5),
        respuesta: seq[5],
        regla: `Se multiplica por ${primero}, luego por ${primero + 1}, luego por ${primero + 2}, y así sucesivamente.`,
        pista: `Divide cada término entre el anterior para ver el multiplicador creciente.`
      };
    }
  }

  // Nivel Experto: reglas compuestas o dos subseries entrelazadas
  const tipo = randInt(0, 2);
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
  } else if (tipo === 1) {
    // La diferencia se duplica en cada paso
    const seq = [randInt(2, 30)];
    const inicial = randInt(2, 7);
    let paso = inicial;
    for (let i = 1; i < 6; i++) {
      seq.push(seq[i - 1] + paso);
      paso *= 2;
    }
    return {
      serie: seq.slice(0, 5),
      respuesta: seq[5],
      regla: `Primero se suma ${inicial} y en cada paso se suma el doble que antes.`,
      pista: 'Escribe lo que se suma en cada paso y mira cómo crece.'
    };
  } else {
    // Término n = n*(n+1) + constante (números pronicos desplazados)
    const startN = randInt(2, 9);
    const k = randInt(1, 19);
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

// Recorre los niveles anteriores para que ninguna serie se repita en otro nivel.
export function secuenciaDeNivel(nivel) {
  const vistas = new Set();
  let actual;
  for (let n = 1; n <= nivel; n += 1) {
    for (let vuelta = 0; ; vuelta += 1) {
      actual = generarSecuencia(semillaDeIntento(n * 7919, vuelta), dificultadDeNivel(n));
      if (!vistas.has(actual.serie.join())) break;
    }
    vistas.add(actual.serie.join());
  }
  return actual;
}

export default function SecuenciasLogicas({ alVolver, nivelActual = 1, semillaNivel = 1, esRetoDiario = false, onCompletarNivel, onPerder, onSiguienteNivel }) {
  const dificultad = dificultadDeNivel(nivelActual, esRetoDiario);
  const [intento, setIntento] = useState(0);
  const reto = useMemo(
    () =>
      intento === 0 && !esRetoDiario
        ? secuenciaDeNivel(nivelActual)
        : generarSecuencia(semillaDeIntento(semillaNivel, intento), dificultad),
    [nivelActual, semillaNivel, esRetoDiario, intento, dificultad]
  );
  const [valorUsuario, setValorUsuario] = useState('');
  const [mostrarPista, setMostrarPista] = useState(false);
  const [estado, setEstado] = useState('jugando'); // 'jugando' | 'acertado' | 'fallado'

  const reintentar = () => {
    setIntento(intento + 1);
    setValorUsuario('');
    setMostrarPista(false);
    setEstado('jugando');
  };

  const comprobar = (e) => {
    e.preventDefault();
    if (estado !== 'jugando') return;
    const num = Number(valorUsuario.trim());
    if (Number.isNaN(num) || valorUsuario.trim() === '') return;

    if (num === reto.respuesta) {
      setEstado('acertado');
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel();
      }
    } else {
      setEstado('fallado');
      onPerder?.();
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
          <EtiquetaNivel nivel={nivelActual} dificultad={dificultad} esRetoDiario={esRetoDiario} />
        </div>
        <span className="w-16" aria-hidden="true" />
      </div>

      {/* Serie numérica */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-6 mb-5 shadow-2xs text-center">
        <p className="text-xs font-bold text-slate-400 mb-4">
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
            className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-bold text-base focus:outline-none focus:border-violet-500"
            inputMode="numeric"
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
              ? `Correcto, el número es ${reto.respuesta}`
              : `No era ese. El término correcto era ${reto.respuesta}`}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 mb-4">
            <strong>Regla:</strong> {reto.regla}
          </p>
          {estado === 'acertado' ? <BotonSiguiente onClick={onSiguienteNivel} esRetoDiario={esRetoDiario} /> : <BotonReintentar onClick={reintentar} texto="Probar otra secuencia" />}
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
