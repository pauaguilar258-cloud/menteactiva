// Catálogo de juegos, agrupado por familias tal y como se ve en la portada.
export const FAMILIAS = [
  {
    id: 'palabras',
    titulo: 'Palabras',
    juegos: [
      { id: 'palabra-secreta', titulo: 'Palabra Secreta', descripcion: 'Cinco letras, seis intentos y una pista' },
      { id: 'conexiones', titulo: 'Conexión de Palabras', descripcion: 'Dieciséis palabras que esconden cuatro grupos' },
      { id: 'sopa', titulo: 'Sopa de Letras', descripcion: 'Rodea las palabras escondidas de cada tema' },
      { id: 'autodefinido', titulo: 'Mini-Crucigrama', descripcion: 'Un crucigrama pequeño con definiciones cortas' },
      { id: 'panal', titulo: 'El Panal de Letras', descripcion: 'Palabras con siete letras, siempre con la del centro' },
      { id: 'escalera', titulo: 'Escalera de Palabras', descripcion: 'De una palabra a otra cambiando una letra' },
      { id: 'criptograma', titulo: 'Criptograma', descripcion: 'Descubre el refrán detrás de las letras cambiadas' }
    ]
  },
  {
    id: 'logica',
    titulo: 'Números y lógica',
    juegos: [
      { id: 'sudoku', titulo: 'Sudoku Lógico', descripcion: 'El clásico del 1 al 9, con una sola solución' },
      { id: 'nonograma', titulo: 'Nonograma', descripcion: 'Rellena casillas siguiendo los números del borde' },
      { id: 'cifras', titulo: 'Cálculo Exprés', descripcion: 'Llega al número combinando seis cifras' },
      { id: 'secuencias', titulo: 'Secuencias Lógicas', descripcion: 'Averigua qué número viene después' },
      { id: 'deduccion', titulo: 'Reglas y Deducción', descripcion: 'Cruza las pistas y descubre quién tiene qué' }
    ]
  },
  {
    id: 'cultura',
    titulo: 'Cultura y en pareja',
    juegos: [
      { id: 'timeline', titulo: 'Línea del Tiempo', descripcion: 'Coloca cada suceso en su momento' },
      { id: 'estimacion', titulo: 'Estimación Rápida', descripcion: '¿Cuál es más grande, más alto o más antiguo?' },
      { id: 'codigo-cooperativo', titulo: 'Código Cooperativo', descripcion: 'Un duelo para dos: adivina las cuatro cifras' }
    ]
  }
];

export const JUEGOS = FAMILIAS.flatMap((f) => f.juegos);

const PISTAS_POR_JUEGO = {
  nonograma: [
    'Empieza por las líneas cuyos bloques, sumando los huecos entre ellos, casi llenan el ancho: ahí hay casillas seguras.',
    'Si una línea tiene un bloque grande cerca de un borde, mira hasta dónde puede moverse sin salirse.',
    'Cuando un bloque ya está completo, marca como vacías las casillas de sus lados.'
  ],
  criptograma: [
    'Fíjate en las palabras de una, dos o tres letras: hay pocas opciones para cada una.',
    'Las letras que más se repiten suelen ser la E, la A y la O.',
    'Si un cambio deja una combinación imposible en otra palabra, descártalo y prueba otra letra.'
  ],
  escalera: [
    'Compara tu palabra con la de llegada letra a letra y busca el cambio que te acerque.',
    'Procura no tocar las letras que ya coinciden, salvo que necesites un puente.',
    'Si das vueltas entre dos palabras, retrocede un paso y cambia otra letra.'
  ],
  deduccion: [
    'Convierte primero cada pista en descartes antes de asignar nada.',
    'Busca a quién le quedan menos opciones: suele abrir el resto.',
    'Lee las pistas negativas de dos en dos: si no es ninguno de ellos, ¿quién queda?'
  ],
  sudoku: [
    'Busca un número que ya esté en dos filas de una misma franja: en la tercera tendrá pocos sitios.',
    'Mira las casillas con la fila, la columna y el bloque más llenos.',
    'Usa las notas para apuntar candidatos cuando dudes entre dos números.'
  ],
  cifras: [
    'Si el objetivo es alto, multiplica dos números medianos para acercarte rápido.',
    'Si te quedas cerca, busca una suma o resta pequeña para ajustar.',
    'Guarda los números pequeños para el final.'
  ]
};

export function obtenerPista(idJuego, nivel, indice) {
  const lista = PISTAS_POR_JUEGO[idJuego];
  return lista ? lista[(nivel + indice) % lista.length] : null;
}
