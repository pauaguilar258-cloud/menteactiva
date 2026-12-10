import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, Undo2, Eye, Sparkles, Trophy } from 'lucide-react';

const NUMEROS_GRANDES = [25, 50, 75, 100];
const NUMEROS_PEQUENOS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10];

// Genera una partida garantizando que existe al menos una solución exacta
function generarReto(dificultad) {
  const cantGrandes = dificultad === 'normal' ? 1 : dificultad === 'dificil' ? 2 : 3;
  const grandesMezclados = [...NUMEROS_GRANDES].sort(() => Math.random() - 0.5);
  const pequenosMezclados = [...NUMEROS_PEQUENOS].sort(() => Math.random() - 0.5);

  const fichasIniciales = [
    ...grandesMezclados.slice(0, cantGrandes),
    ...pequenosMezclados.slice(0, 6 - cantGrandes)
  ].sort(() => Math.random() - 0.5);

  // Simulamos operaciones aleatorias válidas para obtener un objetivo 100% alcanzable
  let pool = fichasIniciales.map((v, i) => ({ valor: v, expr: `${v}`, id: i }));
  const pasosSolucion = [];
  const pasosObjetivo = dificultad === 'normal' ? 3 : dificultad === 'dificil' ? 4 : 5;

  for (let paso = 0; paso < pasosObjetivo && pool.length > 1; paso++) {
    pool.sort(() => Math.random() - 0.5);
    const a = pool[0];
    const b = pool[1];
    const resto = pool.slice(2);

    const opciones = [];
    opciones.push({ op: '+', res: a.valor + b.valor, texto: `${a.valor} + ${b.valor} = ${a.valor + b.valor}` });
    if (a.valor > b.valor) {
      opciones.push({ op: '-', res: a.valor - b.valor, texto: `${a.valor} - ${b.valor} = ${a.valor - b.valor}` });
    } else if (b.valor > a.valor) {
      opciones.push({ op: '-', res: b.valor - a.valor, texto: `${b.valor} - ${a.valor} = ${b.valor - a.valor}` });
    }
    if (a.valor > 1 && b.valor > 1 && a.valor * b.valor <= 999) {
      opciones.push({ op: '×', res: a.valor * b.valor, texto: `${a.valor} × ${b.valor} = ${a.valor * b.valor}` });
    }
    if (b.valor > 1 && a.valor % b.valor === 0) {
      opciones.push({ op: '÷', res: a.valor / b.valor, texto: `${a.valor} ÷ ${b.valor} = ${a.valor / b.valor}` });
    } else if (a.valor > 1 && b.valor % a.valor === 0) {
      opciones.push({ op: '÷', res: b.valor / a.valor, texto: `${b.valor} ÷ ${a.valor} = ${b.valor / a.valor}` });
    }

    const elegida = opciones[Math.floor(Math.random() * opciones.length)];
    pasosSolucion.push(elegida.texto);
    pool = [...resto, { valor: elegida.res, id: Date.now() + paso }];
  }

  const objetivoFinal = pool[0].valor;

  // Si el objetivo salió demasiado trivial (menor de 100 en difícil/experto), regenerar
  if (dificultad !== 'normal' && (objetivoFinal < 120 || fichasIniciales.includes(objetivoFinal))) {
    return generarReto(dificultad);
  }
  if (dificultad === 'normal' && (objetivoFinal < 30 || fichasIniciales.includes(objetivoFinal))) {
    return generarReto(dificultad);
  }

  return {
    fichas: fichasIniciales.map((valor, idx) => ({ id: `init-${idx}`, valor, usada: false })),
    objetivo: objetivoFinal,
    solucion: pasosSolucion
  };
}

export default function CalculoExpres({ alVolver, onCompletarNivel }) {
  const [dificultad, setDificultad] = useState('dificil');
  const [reto, setReto] = useState(() => generarReto('dificil'));
  const [fichas, setFichas] = useState(reto.fichas);
  const [historial, setHistorial] = useState([]);
  const [primerId, setPrimerId] = useState(null);
  const [operador, setOperador] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [ganado, setGanado] = useState(false);
  const [mostrarSolucion, setMostrarSolucion] = useState(false);

  const iniciarNuevo = useCallback((nivel = dificultad) => {
    const nuevo = generarReto(nivel);
    setReto(nuevo);
    setFichas(nuevo.fichas);
    setHistorial([]);
    setPrimerId(null);
    setOperador(null);
    setMensaje('');
    setGanado(false);
    setMostrarSolucion(false);
  }, [dificultad]);

  useEffect(() => {
    iniciarNuevo(dificultad);
  }, [dificultad, iniciarNuevo]);

  const mostrarAviso = (texto) => {
    setMensaje(texto);
    setTimeout(() => setMensaje(''), 2500);
  };

  const seleccionarFicha = (ficha) => {
    if (ficha.usada || ganado) return;

    // Si no hay primer número o tocamos el mismo para deseleccionar
    if (primerId === null) {
      setPrimerId(ficha.id);
      return;
    }
    if (primerId === ficha.id) {
      setPrimerId(null);
      setOperador(null);
      return;
    }

    // Si hay primer número pero aún no eligió operador, cambiamos la selección
    if (!operador) {
      setPrimerId(ficha.id);
      return;
    }

    // Ejecutar operación entre primerId y ficha.id
    const fichaA = fichas.find(f => f.id === primerId);
    const fichaB = ficha;
    let resultado = null;

    if (operador === '+') resultado = fichaA.valor + fichaB.valor;
    if (operador === '-') {
      if (fichaA.valor <= fichaB.valor) {
        mostrarAviso('El resultado debe ser un número entero positivo');
        return;
      }
      resultado = fichaA.valor - fichaB.valor;
    }
    if (operador === '×') resultado = fichaA.valor * fichaB.valor;
    if (operador === '÷') {
      if (fichaB.valor === 0 || fichaA.valor % fichaB.valor !== 0) {
        mostrarAviso('La división debe ser exacta (sin decimales)');
        return;
      }
      resultado = fichaA.valor / fichaB.valor;
    }

    const textoOperacion = `${fichaA.valor} ${operador} ${fichaB.valor} = ${resultado}`;
    const nuevaFicha = { id: `res-${Date.now()}`, valor: resultado, usada: false, esResultado: true };

    const fichasActualizadas = [
      ...fichas.map(f => (f.id === fichaA.id || f.id === fichaB.id ? { ...f, usada: true } : f)),
      nuevaFicha
    ];

    setHistorial([...historial, { fichasPrevias: fichas, texto: textoOperacion }]);
    setFichas(fichasActualizadas);
    setPrimerId(null);
    setOperador(null);

    if (resultado === reto.objetivo) {
      setGanado(true);
      const mapaNivel = { normal: 1, dificil: 2, experto: 3 };
      if (typeof onCompletarNivel === 'function') {
        onCompletarNivel(mapaNivel[dificultad] || 1);
      }
    }
  };

  const deshacerPaso = () => {
    if (historial.length === 0 || ganado) return;
    const ultimo = historial[historial.length - 1];
    setFichas(ultimo.fichasPrevias);
    setHistorial(historial.slice(0, -1));
    setPrimerId(null);
    setOperador(null);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Cálculo Exprés</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700">
            Cifras y Lógica Numérica
          </span>
        </div>
        <button
          onClick={() => iniciarNuevo(dificultad)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Nuevo
        </button>
      </div>

      {/* Selector de dificultad */}
      <div className="flex gap-1.5 bg-slate-200/80 p-1 rounded-xl mb-5">
        {[
          { id: 'normal', label: 'Normal' },
          { id: 'dificil', label: 'Difícil' },
          { id: 'experto', label: 'Experto' }
        ].map(nivel => (
          <button
            key={nivel.id}
            onClick={() => setDificultad(nivel.id)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              dificultad === nivel.id
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {nivel.label}
          </button>
        ))}
      </div>

      {/* Número Objetivo */}
      <div className="w-full bg-slate-900 text-white rounded-2xl p-5 mb-5 text-center shadow-md">
        <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
          Número Objetivo
        </span>
        <div className="text-5xl font-black tracking-tight text-sky-400 mt-1">
          {reto.objetivo}
        </div>
        <p className="text-xs text-slate-300 mt-2">
          Combina las fichas usando +, −, ×, ÷ (cada ficha solo puede usarse una vez).
        </p>
      </div>

      {/* Aviso flotante */}
      {mensaje && (
        <div className="mb-3 px-4 py-1.5 bg-rose-600 text-white text-sm font-medium rounded-full shadow">
          {mensaje}
        </div>
      )}

      {/* Fichas numéricas disponibles */}
      <div className="w-full flex flex-wrap justify-center gap-2.5 mb-5">
        {fichas.filter(f => !f.usada).map((ficha) => {
          const seleccionada = primerId === ficha.id;
          return (
            <button
              key={ficha.id}
              onClick={() => seleccionarFicha(ficha)}
              className={`min-w-16 h-16 px-3 rounded-2xl font-extrabold text-xl transition-all cursor-pointer border-2 ${
                seleccionada
                  ? 'bg-sky-600 text-white border-sky-600 scale-105 shadow-md'
                  : ficha.esResultado
                    ? 'bg-amber-50 text-amber-900 border-amber-300 hover:border-amber-500'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400 shadow-xs'
              }`}
            >
              {ficha.valor}
            </button>
          );
        })}
      </div>

      {/* Barra de operadores */}
      {!ganado && (
        <div className="flex items-center gap-2.5 mb-6">
          {['+', '-', '×', '÷'].map((op) => (
            <button
              key={op}
              onClick={() => {
                if (!primerId) {
                  mostrarAviso('Primero selecciona un número');
                  return;
                }
                setOperador(op);
              }}
              className={`w-13 h-13 rounded-xl font-black text-2xl transition-all cursor-pointer border-2 ${
                operador === op
                  ? 'bg-indigo-600 text-white border-indigo-600 scale-105'
                  : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
              }`}
            >
              {op}
            </button>
          ))}

          <button
            onClick={deshacerPaso}
            disabled={historial.length === 0}
            className="h-13 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-700 font-semibold text-sm flex items-center gap-1.5 cursor-pointer ml-2"
            title="Deshacer última operación"
          >
            <Undo2 className="w-4 h-4" /> Deshacer
          </button>
        </div>
      )}

      {/* Historial de operaciones realizadas */}
      {historial.length > 0 && (
        <div className="w-full bg-white border border-slate-200 rounded-xl p-4 mb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Tus operaciones
          </h3>
          <div className="flex flex-col gap-1.5">
            {historial.map((paso, idx) => (
              <div key={idx} className="text-sm font-mono font-semibold text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg">
                {idx + 1}. {paso.texto}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pantalla de victoria */}
      {ganado && (
        <div className="w-full p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-xl text-emerald-900 mb-1">
            <Trophy className="w-6 h-6 text-amber-500" />
            ¡Cifra exacta conseguida!
          </div>
          <p className="text-sm text-emerald-800 mb-4">
            Has alcanzado el <strong>{reto.objetivo}</strong> en {historial.length} {historial.length === 1 ? 'paso' : 'pasos'}.
          </p>
          <button
            onClick={() => iniciarNuevo(dificultad)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Siguiente reto numérico
          </button>
        </div>
      )}

      {/* Botón para ver una solución posible */}
      {!ganado && (
        <div className="w-full text-center">
          <button
            onClick={() => setMostrarSolucion(!mostrarSolucion)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {mostrarSolucion ? 'Ocultar solución' : 'Me he atascado, ver una solución posible'}
          </button>

          {mostrarSolucion && (
            <div className="mt-3 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-left">
              <div className="text-xs font-bold text-amber-900 mb-1.5">Una forma de llegar a {reto.objetivo}:</div>
              {reto.solucion.map((linea, i) => (
                <div key={i} className="text-xs font-mono text-amber-800">
- {linea}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
