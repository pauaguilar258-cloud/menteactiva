import { useState } from 'react';
import {
  BookOpen, Grid3X3, Layers, Hexagon, Calculator,
  Search, Clock, FileQuestion, BrainCircuit, TrendingUp,
  KeyRound, GitCommitHorizontal, LayoutGrid, Scale, ListChecks
} from 'lucide-react';
import PalabraSecreta from './games/PalabraSecreta';
import ConexionPalabras from './games/ConexionPalabras';
import CalculoExpres from './games/CalculoExpres';
import Sudoku from './games/Sudoku';
import PanalLetras from './games/PanalLetras';
import LineaTiempo from './games/LineaTiempo';
import SopaLetras from './games/SopaLetras';
import MiniCrucigrama from './games/MiniCrucigrama';
import SecuenciasLogicas from './games/SecuenciasLogicas';
import Criptograma from './games/Criptograma';
import EscaleraPalabras from './games/EscaleraPalabras';
import Nonograma from './games/Nonograma';
import EstimacionRapida from './games/EstimacionRapida';
import ReglasDeduccion from './games/ReglasDeduccion';

const CATALOGO_JUEGOS = [
  {
    id: 'palabra-secreta',
    titulo: 'Palabra Secreta',
    descripcion: 'Adivina el concepto oculto de 5 letras en 6 intentos usando pistas temáticas.',
    categoria: 'Vocabulario',
    icono: BookOpen,
    color: 'bg-emerald-500'
  },
  {
    id: 'conexiones',
    titulo: 'Conexión de Palabras',
    descripcion: 'Agrupa 16 conceptos en 4 categorías temáticas ocultas antes de quedarte sin fallos.',
    categoria: 'Asociación',
    icono: Layers,
    color: 'bg-indigo-500'
  },
  {
    id: 'cifras',
    titulo: 'Cálculo Exprés',
    descripcion: 'Alcanza el número objetivo combinando 6 cifras con operaciones matemáticas.',
    categoria: 'Matemáticas',
    icono: Calculator,
    color: 'bg-sky-500'
  },
  {
    id: 'sudoku',
    titulo: 'Sudoku Lógico',
    descripcion: 'Completa la cuadrícula del 1 al 9 sin repetir números en filas, columnas ni bloques.',
    categoria: 'Lógica',
    icono: Grid3X3,
    color: 'bg-purple-500'
  },
  {
    id: 'panal',
    titulo: 'El Panal de Letras',
    descripcion: 'Forma todas las palabras posibles combinando 7 letras alrededor de una letra central.',
    categoria: 'Morfología',
    icono: Hexagon,
    color: 'bg-amber-500'
  },
  {
    id: 'timeline',
    titulo: 'Línea del Tiempo',
    descripcion: 'Ordena cronológicamente inventos, obras literarias y sucesos históricos.',
    categoria: 'Historia y Cultura',
    icono: Clock,
    color: 'bg-orange-500'
  },
  {
    id: 'sopa',
    titulo: 'Sopa de Letras',
    descripcion: 'Encuentra términos clave ocultos en la cuadrícula en todas las direcciones.',
    categoria: 'Atención',
    icono: Search,
    color: 'bg-teal-500'
  },
  {
    id: 'autodefinido',
    titulo: 'Mini-Crucigrama',
    descripcion: 'Resuelve el tablero cruzando definiciones rápidas de cultura general.',
    categoria: 'Léxico',
    icono: FileQuestion,
    color: 'bg-rose-500'
  },
  {
    id: 'secuencias',
    titulo: 'Secuencias Lógicas',
    descripcion: 'Deduce patrones numéricos, potencias y series intercaladas para hallar el siguiente término.',
    categoria: 'Razonamiento',
    icono: TrendingUp,
    color: 'bg-violet-500'
  },
  {
    id: 'criptograma',
    titulo: 'Criptograma',
    descripcion: 'Descifra citas y mensajes ocultos deduciendo la clave de sustitución de cada letra.',
    categoria: 'Deducción',
    icono: KeyRound,
    color: 'bg-yellow-600'
  },
  {
    id: 'escalera',
    titulo: 'Escalera de Palabras',
    descripcion: 'Conecta la palabra inicial con la objetivo cambiando una sola letra en cada paso.',
    categoria: 'Ingeniería Léxica',
    icono: GitCommitHorizontal,
    color: 'bg-cyan-600'
  },
  {
    id: 'nonograma',
    titulo: 'Nonograma',
    descripcion: 'Reconstruye figuras en la cuadrícula a partir de las pistas numéricas de filas y columnas.',
    categoria: 'Deducción Espacial',
    icono: LayoutGrid,
    color: 'bg-fuchsia-600'
  },
  {
    id: 'estimacion',
    titulo: 'Estimación Rápida',
    descripcion: 'Compara magnitudes, fechas y datos reales sin calculadora para encadenar rachas.',
    categoria: 'Sentido Cuantitativo',
    icono: Scale,
    color: 'bg-lime-600'
  },
  {
    id: 'deduccion',
    titulo: 'Reglas y Deducción',
    descripcion: 'Cruza pistas y condiciones lógicas para asignar el atributo exacto a cada elemento.',
    categoria: 'Lógica Proposicional',
    icono: ListChecks,
    color: 'bg-indigo-600'
  }
];

export default function App() {
  const [juegoActivo, setJuegoActivo] = useState(null);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={() => setJuegoActivo(null)}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="bg-indigo-600 p-2 rounded-xl text-white">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div className="text-left">
              <h1 className="font-extrabold text-xl tracking-tight text-slate-900 leading-none">
                MenteActiva
              </h1>
              <span className="text-xs text-slate-500 font-medium">Juegos diarios para aprender</span>
            </div>
          </button>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
            14 Juegos activos
          </span>
        </div>
      </header>

      <main>
        {juegoActivo === 'palabra-secreta' ? (
          <PalabraSecreta alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'conexiones' ? (
          <ConexionPalabras alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'cifras' ? (
          <CalculoExpres alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'sudoku' ? (
          <Sudoku alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'panal' ? (
          <PanalLetras alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'timeline' ? (
          <LineaTiempo alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'sopa' ? (
          <SopaLetras alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'autodefinido' ? (
          <MiniCrucigrama alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'secuencias' ? (
          <SecuenciasLogicas alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'criptograma' ? (
          <Criptograma alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'escalera' ? (
          <EscaleraPalabras alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'nonograma' ? (
          <Nonograma alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'estimacion' ? (
          <EstimacionRapida alVolver={() => setJuegoActivo(null)} />
        ) : juegoActivo === 'deduccion' ? (
          <ReglasDeduccion alVolver={() => setJuegoActivo(null)} />
        ) : (
          <div className="max-w-5xl mx-auto px-4 py-10">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
                Entrena tu mente jugando
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                Retos breves de vocabulario, lógica, matemáticas y cultura general diseñados para aprender cada día.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CATALOGO_JUEGOS.map((juego) => {
                const Icono = juego.icono;
                return (
                  <div
                    key={juego.id}
                    onClick={() => setJuegoActivo(juego.id)}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md p-5 flex flex-col justify-between transition-all cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className={`${juego.color} p-3 rounded-xl text-white shadow-sm`}>
                          <Icono className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                          {juego.categoria}
                        </span>
                      </div>

                      <h3 className="font-bold text-lg text-slate-900 mb-1.5">
                        {juego.titulo}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {juego.descripcion}
                      </p>
                    </div>

                    <button className="w-full py-2.5 bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer">
                      Jugar ahora
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
