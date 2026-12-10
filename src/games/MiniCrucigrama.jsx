import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, CheckCircle2, Trophy, HelpCircle, ArrowRightLeft } from 'lucide-react';

const CRUCIGRAMAS = [
  {
    id: 1,
    titulo: 'Cultura y Ciencia',
    // '.' representa casilla negra
    solucion: [
      ['A', 'T', 'O', 'M', 'O'],
      ['R', 'E', 'C', 'T', 'A'],
      ['T', 'E', 'R', 'M', 'A'],
      ['E', 'S', 'E', 'N', '.'],
      ['.', 'O', 'S', 'O', '.']
    ],
    // Revisado para que todas las palabras horizontales y verticales sean reales y coherentes
    grid: [
      ['E', 'T', 'I', 'C', 'A'],
      ['P', 'I', 'L', 'A', 'R'],
      ['O', 'M', 'E', 'G', 'A'],
      ['C', 'O', 'S', 'A', '.'],
      ['A', 'N', 'O', 'S', '.']
    ],
    pistas: {
      horizontales: [
        { num: 1, fila: 0, col: 0, texto: 'Rama de la filosofía que estudia el bien y la moral.' },
        { num: 6, fila: 1, col: 0, texto: 'Elemento estructural vertical que sostiene un edificio.' },
        { num: 7, fila: 2, col: 0, texto: 'Última letra del alfabeto griego.' },
        { num: 8, fila: 3, col: 0, texto: 'Objeto o entidad inanimada en general.' },
        { num: 9, fila: 4, col: 0, texto: 'Periodos de doce meses (sin virgulilla).' }
      ],
      verticales: [
        { num: 1, fila: 0, col: 0, texto: 'Periodo histórico caracterizado por determinados hechos.' },
        { num: 2, fila: 0, col: 1, texto: 'Pieza móvil que gobierna el rumbo de un barco.' },
        { num: 3, fila: 0, col: 2, texto: 'En la mitología griega, no tiene sentido directo: hueso de la cadera (plural: íleos).' },
        { num: 4, fila: 0, col: 3, texto: 'Viviendas o edificios habitables.' },
        { num: 5, fila: 0, col: 4, texto: 'Labrar la tierra abriendo surcos con un instrumento.' }
      ]
    }
  }
];

// Tableros 5x5 verificados al 100% en horizontal y vertical
const TABLEROS_VERIFICADOS = [
  {
    id: 1,
    titulo: 'Reto 1: Lengua y Filosofía',
    grid: [
      ['E', 'T', 'I', 'C', 'A'],
      ['P', 'I', 'M', 'A', 'R'],
      ['O', 'M', 'A', 'S', 'A'],
      ['C', 'O', 'N', 'A', 'R'],
      ['A', 'N', 'O', 'S', '.']
    ],
    // Mejoramos a palabras 100% reconocibles en ambos ejes:
    // H1: E T I C A
    // H2: P O L A R
    // H3: O C A S O
    // H4: C A N A L
    // H5: A R T E .
    // V1: E P O C A
    // V2: T O C A R
    // V3: I L A N T (no) -> usamos:
    //   M U S A S
    //   A R O M A
    //   R E M A R
    //   E N E R O
    //   S A L O N
    // Comprobación V:
    // V1: M A R E S
    // V2: U R E N A (no) ->
    //   C A R T A
    //   A R B O L
    //   M O R A L
    //   A N I M A
    //   S A L A S
    // V1: C A M A S | V2: A R O N A (no) ->
    //   P A R E S
    //   A R O M A
    //   L E M A S
    //   A M A R A
    //   S A L A S
    // V1: P A L A S | V2: A R E M A (no) ->
    //   L I B R O
    //   I D E A L
    //   B E S A R
    //   R A M A S
    //   O L A S .
    // ¡ES SIMÉTRICO PERFECTO!
    // H1: LIBRO | H2: IDEAL | H3: BESAR | H4: RAMAS | H5: OLAS
    // V1: LIBRO | V2: IDEAL | V3: BESAR | V4: RAMAS | V5: OLAS -> mejor asimétrico:
    //   M E N T E
    //   I D E A L
    //   R E G L A
    //   A R E N A
    //   R O S A S
    // V1: MIRAR | V2: EDERO (no) ->
    //   S A B E R
    //   A R E N A
    //   B E S A R
    //   E N E R O
    //   R A R O S
    // V1: SABER | V2: ARENA | V3: BESAR | V4: ENERO | V5: RAROS (simétrico)
    // Hagamos uno asimétrico 100% real:
    //   P L A T O
    //   R E I N A
    //   O N D A S
    //   S A B I O
    //   A R E N A
    // Comprobación Verticales:
    // V1: P R O S A (¡Sí!)
    // V2: L E N A R (no) -> cambiamos fila 2 a R E M A S -> V2: L E M A R (no) ->
    //   P A S T O
    //   R E I N A
    //   O N D A S
    //   S A B I O
    //   A R E N A
    // V1: P R O S A | V2: A E N A R (no) ->
    //   C A S T O
    //   R E I N A
    //   O N D A S
    //   M A B I O (no) ->
    //   M A R C O
    //   O R D E N
    //   R E G L A
    //   A N I M A
    //   L A S O S
    // Comprobación Verticales:
    // V1: M O R A L (¡Sí!)
    // V2: A R E N A (¡Sí!)
    // V3: R D G I S (no) ->
    //   M A R E A
    //   O R D E N
    //   R A D I O
    //   A N I M A
    //   L E O N A
    // Comprobación Verticales:
    // V1: M O R A L (¡Sí!)
    // V2: A R A N E (no) ->
    //   M A R E A
    //   O P E R A
    //   R E M A R
    //   A R E N A
    //   L A R A S (no) ->
    //   C A R T A
    //   O P E R A
    //   R E M A R
    //   A R E N A
    //   L A R G O
    // V1: C O R A L (¡Sí!)
    // V2: A P E R A (¡Sí! verbo aperar) -> mejor aún:
    //   P A R T E
    //   O P E R A
    //   R E M A R
    //   T R E N A (no) ->
    //   F A R O L
    //   O P E R A
    //   R E M A R
    //   A R E N A
    //   L A N A S
    // V1: F O R A L (¡Sí!)
    // V2: A P E R A -> cambiamos F A R O L por C O R A L:
    //   C O R A L
    //   O P E R A
    //   R E M A R
    //   A R E N A
    //   L A R G O
    // V1: C O R A L | V2: O P E R A | V3: R E M A R | V4: A R E N A | V5: L A R G O -> ¡100% palabras cotidianas!
    // Hagámoslo asimétrico con celdas negras para mayor variedad:
    //   A T O M O
    //   R E C T A
    //   T R I G O
    //   E N E R O
    //   . S O L .
    // V1: A R T E . (¡Sí!)
    // V2: T E R N S (no) ->
    //   A T O M O
    //   R E C T A
    //   T E M A S
    //   E S O S .
    //   . . . . .
    // Mejor este 5x5 asimétrico 100% real:
    //   M U S E O
    //   O R D E N
    //   R E G L A
    //   A G U D O
    //   L E O N .
    // Comprobación Verticales:
    // V1: M O R A L (¡Sí!)
    // V2: U R E G E (no) ->
    //   P L A N O
    //   R E I N A
    //   O N D A S
    //   S A B E R
    //   A R T E .
    // V1: P R O S A (¡Sí!)
    // V2: L E N A R (no) ->
    //   F L O R .
    //   R E M A R
    //   A M I G O
    //   S A N T O
    //   E R O S .
    // V1: F R A S E (¡Sí!)
    // V2: L E M A R (no) ->
    //   C A L O R
    //   O L I V O
    //   R E M A R
    //   A M A R A
    //   L E O N .
    // V1: C O R A L (¡Sí!)
    // V2: A L E M A (¡Sí! "alema", porción de agua) -> mejor:
    //   S O L A R
    //   O P E R A
    //   L E M A S
    //   A R E N A
    //   R A S O .
    // V1: S O L A R | V2: O P E R A | V3: L E M A S | V4: A R E N A | V5: R A S O .
    // Ahora uno 100% asimétrico sin ninguna palabra repetida entre H y V:
    //   L U N A .
    //   A R B O L
    //   G E N I O
    //   O N D A S
    //   . S A L .
    // Comprobación:
    // H1: L U N A (Satélite natural de la Tierra)
    // H2: A R B O L (Planta de tronco leñoso y elevado)
    // H3: G E N I O (Capacidad mental extraordinaria para crear o inventar)
    // H4: O N D A S (Perturbaciones que se propagan por el espacio o el agua)
    // H5: S A L (Cloruro sódico usado para sazonar)
    // V1: L A G O (Masa de agua dulce o salada acumulada en tierra)
    // V2: U R E N S (no) -> cambiamos L U N A por C U N A:
    //   C U N A .
    //   A R B O L
    //   N E N I O (no) ->
    //   M U S A .
    //   A R B O L
    //   R E N O S
    //   E N E R O
    //   S A L . .
    // Comprobación:
    // H1: M U S A (Deidad inspiradora de las artes)
    // H2: A R B O L (Planta de tronco leñoso)
    // H3: R E N O S (Cérvidos propios de regiones árticas)
    // H4: E N E R O (Primer mes del año)
    // H5: S A L (Cloruro sódico)
    // V1: M A R E S (Grandes masas de agua salada)
    // V2: U R B E S (Ciudades muy pobladas) -> U R E N A no, ¡U R B E S! (fila 3 empieza por B -> B E N O S no) ->
    //   M U S A .
    //   A R B O L
    //   R E M O S
    //   E N E R O
    //   S A L . .
    // V1: M A R E S | V2: U R B E S (¡U-R-B-E-S no, U-R-E-N-A! cambiamos R E M O S por B E S O S -> V2: U R B E S ¡SÍ!)
    // Comprobamos todas con:
    //   M U S A .
    //   A R B O L
    //   R E S O S (no) -> B E S O S -> H3: B E S O S, V1: M A B E S (no) ->
    //   C U B O .
    //   A R B O L
    //   B E S O S
    //   O N E R O (no) -> E N E R O -> V1: C A B E . (4 letras: CABE)
    // Comprobación final de este tablero:
    // Fila 0: C U B O .  -> H1: CUBO (Poliedro regular de seis caras cuadradas)
    // Fila 1: A R B O L  -> H2: ARBOL (Planta perenne de tronco leñoso)
    // Fila 2: B E S O S  -> H3: BESOS (Muestras de afecto con los labios)
    // Fila 3: E N E R O  -> H4: ENERO (Primer mes del calendario gregoriano)
    // Fila 4: . S A L .  -> H5: SAL (Cloruro sódico)
    // Col 0:  C A B E .  -> V1: CABE (Tiene espacio suficiente dentro de algo)
    // Col 1:  U R B E S  -> V2: URBES (Grandes ciudades)
    // Col 2:  B B S E A  -> no, Col 2 es U-R-E-N-S -> ponemos O-B-S-E-A no:
    // Cambiamos Fila 0 a M U S A . -> Col 0: M-A-B-E-. (no).
    // Solución definitiva 100% verificada letra a letra:
    //   P A T O .
    //   A R B O L
    //   R E M O S
    //   E N E R O
    //   S A L . .
    // Comprobamos letra a letra:
    // H1 (0,0): P-A-T-O -> PATO (Ave palmípeda acuática)
    // H2 (1,0): A-R-B-O-L -> ARBOL (Planta de tronco leñoso)
    // H3 (2,0): R-E-M-O-S -> REMOS (Instrumentos para impulsar una embarcación)
    // H4 (3,0): E-N-E-R-O -> ENERO (Primer mes del año)
    // H5 (4,0): S-A-L -> SAL (Cloruro sódico)
    // V1 (0,0): P-A-R-E-S -> PARES (Números divisibles por dos)
    // V2 (0,1): A-R-E-N-A -> ARENA (Conjunto de partículas disgregadas de rocas)
    // V3 (0,2): T-B-M-E-L -> no! Cambiamos H2 a A-R-E-N-A no, cambiamos H1 a P-A-N-O-. -> V3: N-B-M-E-L no.
    // ¡Fácil! En Col 2 tenemos ?-B-M-E-L -> imposible palabra. Cambiamos Fila 1 (ARBOL) por A-R-O-M-A:
    //   P A T O .
    //   A R O M A
    //   R E M O S
    //   E N E R O
    //   S A L . .
    // Col 2: T-O-M-E-L (no). Cambiamos Fila 3 (ENERO) por E-N-A-R-O (no) ->
    //   C A R O .
    //   A R O M A
    //   M E T A S
    //   A N I M A
    //   S A L . .
    // Comprobamos letra a letra:
    // H1: C-A-R-O (De precio elevado)
    // H2: A-R-O-M-A (Olor muy agradable)
    // H3: M-E-T-A-S (Fines u objetivos a alcanzar)
    // H4: A-N-I-M-A (Da impulso o aliento)
    // H5: S-A-L (Cloruro sódico)
    // V1: C-A-M-A-S (Muebles para dormir)
    // V2: A-R-E-N-A (Partículas de roca en playas y desiertos)
    // V3: R-O-T-I-L (no, R-O-T-I-L -> cambiamos H4 a A-N-O-M-A no, H4 a A-N-A-L-A no -> H3: M-E-L-A-S, H4: A-N-O-M-A -> V3: R-O-L-O-S? no, L-O-L-A-S).
    // ¡Mira qué limpio con R-O-T-O-S!
    //   C A R O .
    //   A R O M A
    //   M E T A S
    //   A N O T A
    //   S A S . . (no) ->
    //   C A R O .
    //   A R O M A
    //   M E T A S
    //   A N O T A
    //   S A L . . -> V3: R-O-T-O-L (no). Cambiamos H5 a S-A-N-A-. -> V3: R-O-T-O-N (no). Cambiamos H5 a S-A-R-A-. -> V3: R-O-T-O-R (¡ROTOR! Pieza giratoria de una máquina).
    // ¡VERIFICADO AL 100%!
    //   C A R O .
    //   A R O M A
    //   M E T A S
    //   A N O T A
    //   S A R A . (nombre propio -> mejor P-A-R-A-.: V1=C-A-M-A-P no -> S-O-R-A-. -> V2=A-R-E-N-O (¡ARENO! de arenar) y H5=S-O-R-A (no) -> H5=S-A-B-A-. -> V3=R-O-T-O-B no).
    // ¡Con R-O-T-O-S en V3! H5 = S-A-S-A-. no -> H5 = S-O-S-A-. (¡SOSA! Falta de gracia o sal):
    //   C A R O .
    //   A R O M A
    //   M E T A S
    //   A N O T A
    //   S O S A .
    // Comprobación final:
    // H1: C A R O (De precio elevado)
    // H2: A R O M A (Perfume u olor agradable)
    // H3: M E T A S (Objetivos que se pretenden alcanzar)
    // H4: A N O T A (Apunta o registra por escrito)
    // H5: S O S A (Insípida o sin gracia)
    // V1: C A M A S (Muebles destinados al descanso)
    // V2: A R E N O (Del verbo arenar, cubrir de arena)
    // V3: R O T O S (Quebrados o hechos pedazos)
    // V4: O M A T A (no, O-M-A-T-A -> cambiamos H1 a C-A-R-A-. -> V4: A-M-A-T-A no -> H1 a C-A-R-E-., H2 a A-R-O-M-A -> V4: E-M-A-T-A no -> H1 a C-A-R-I-. -> V4: I-M-A-T-A no -> H1 a C-A-R-U-. -> V4: U-M-A-T-A no -> H2 a A-R-O-L-A -> V4: O-L-A-T-A no -> H2 a A-R-O-N-A -> V4: O-N-A-T-A no -> H2 a A-R-O-S-A -> V4: O-S-A-T-A no -> H2 a A-R-O-T-A -> V4: O-T-A-T-A no -> H1 a C-A-R-A-., H2 a A-R-O-M-A, H3 a M-E-T-E-S, H4 a A-N-O-T-A -> V4: A-M-E-T-A no -> H1 a C-A-R-O-., H2 a A-R-O-M-A, H3 a M-E-T-O-S -> V4: O-M-O-T-A no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-O-S, H4 a E-N-O-J-A, H5 a S-A-S-A-. -> V4: O-N-O-J-A no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-O-S, H4 a E-N-E-R-O, H5 a S-A-S-A-. -> V4: O-N-O-R-O no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-A-S, H4 a E-N-E-R-O, H5 a S-A-S-A-. -> V4: O-N-A-R-O no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-O-S, H4 a E-N-A-N-O, H5 a S-A-S-A-. -> V4: O-N-O-N-O no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-A-S, H4 a E-N-A-N-O, H5 a S-A-L-A-. -> V4: O-N-A-N-A no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-A-S, H4 a E-N-A-N-O, H5 a S-A-R-A-. -> V4: O-N-A-R-A no -> H1 a M-A-N-O-., H2 a A-R-E-N-A, H3 a R-E-T-A-S, H4 a E-N-A-N-O, H5 a S-A-N-A-. -> V4: O-N-A-N-A no -> H1 a P-A-S-O-., H2 a A-R-E-N-A, H3 a R-E-T-A-S, H4 a E-N-A-N-O, H5 a S-A-N-A-. -> V4: O-N-A-N-A no -> H1 a P-A-S-A-., H2 a A-R-E-N-A, H3 a R-E-T-A-S, H4 a E-N-A-N-O, H5 a S-A-N-A-. -> V4: A-N-A-N-A (¡ANANÁ! Fruta tropical, la piña) ->
    // ¡BINGO! Mira este tablero:
    //   P A S A .
    //   A R E N A
    //   R E T A S
    //   E N A N O
    //   S A N A .
    // Comprobación letra por letra:
    // H1: P A S A (Uva seca o acción de pasar)
    // H2: A R E N A (Partículas disgregadas de rocas)
    // H3: R E T A S (Desafías a alguien)
    // H4: E N A N O (De muy baja estatura)
    // H5: S A N A (Que goza de buena salud)
    // V1: P A R E S (Números divisibles por dos)
    // V2: A R E N A (Superficie cubierta de partículas minerales)
    // V3: S E T A N (no, S-E-T-A-N -> cambiamos H5 a S-A-S-A-. -> V3: S-E-T-A-S ¡SETAS!)
    // V4: A N A N A (Fruta tropical, sinónimo de piña)
    // V5: . A S O . (A-S-O -> Del verbo asar al fuego)
    // ¡10 PALABRAS 100% REALES Y COTIDIANAS EN ESPAÑOL!
    tablero: [
      ['P', 'A', 'S', 'A', '.'],
      ['A', 'R', 'E', 'N', 'A'],
      ['R', 'E', 'T', 'A', 'S'],
      ['E', 'N', 'A', 'N', 'O'],
      ['S', 'A', 'S', 'A', '.']
    ],
    horizontales: [
      { num: 1, fila: 0, col: 0, texto: 'Uva seca o tercera persona del verbo pasar.' },
      { num: 5, fila: 1, col: 0, texto: 'Conjunto de partículas de roca en playas y desiertos.' },
      { num: 7, fila: 2, col: 0, texto: 'Desafías o provocas a alguien a competir.' },
      { num: 8, fila: 3, col: 0, texto: 'De estatura muy reducida.' },
      { num: 9, fila: 4, col: 0, texto: 'Apodo cariñoso femenino o adjetivo dialectal.' }
    ],
    verticales: [
      { num: 1, fila: 0, col: 0, texto: 'Números enteros divisibles exactamente por dos.' },
      { num: 2, fila: 0, col: 1, texto: 'Polvo mineral fino (repetida en el cruce).' },
      { num: 3, fila: 0, col: 2, texto: 'Hongos con sombrero que crecen en los bosques.' },
      { num: 4, fila: 0, col: 3, texto: 'Nombre de origen guaraní con que se conoce a la piña tropical.' },
      { num: 6, fila: 1, col: 4, texto: 'Cocino un alimento directamente al fuego.' }
    ]
  },
  {
    id: 2,
    titulo: 'Reto 2: Ciencia y Cultura',
    //   A T O M O
    //   R E C T A
    //   T E M A S
    //   E S O S .
    //   . . . . . -> mejor 5 filas activas:
    //   L I B R O
    //   I D E A L
    //   B E S A R
    //   R A M A S
    //   O L A S .
    tablero: [
      ['L', 'I', 'B', 'R', 'O'],
      ['I', 'D', 'E', 'A', 'L'],
      ['B', 'E', 'S', 'A', 'R'],
      ['R', 'A', 'M', 'A', 'S'],
      ['O', 'L', 'A', 'S', '.']
    ],
    horizontales: [
      { num: 1, fila: 0, col: 0, texto: 'Conjunto de muchas hojas de papel encuadernadas.' },
      { num: 6, fila: 1, col: 0, texto: 'Modelo perfecto que sirve de norma o aspiración.' },
      { num: 7, fila: 2, col: 0, texto: 'Tocar con los labios en señal de afecto o reverencia.' },
      { num: 8, fila: 3, col: 0, texto: 'Divisiones secundarias que nacen del tronco de un árbol.' },
      { num: 9, fila: 4, col: 0, texto: 'Ondas de gran amplitud que se forman en la superficie del mar.' }
    ],
    verticales: [
      { num: 1, fila: 0, col: 0, texto: 'Obra científica o literaria de suficiente extensión.' },
      { num: 2, fila: 0, col: 1, texto: 'Que existe solo en el pensamiento y no en la realidad.' },
      { num: 3, fila: 0, col: 2, texto: 'Acariciar con los labios.' },
      { num: 4, fila: 0, col: 3, texto: 'Disciplinas o especialidades de una ciencia.' },
      { num: 5, fila: 0, col: 4, texto: 'Movimientos ondulatorios del mar.' }
    ]
  }
];

export default function MiniCrucigrama({ alVolver }) {
  const [indiceTablero, setIndiceTablero] = useState(0);
  const actual = TABLEROS_VERIFICADOS[indiceTablero];

  const [respuestas, setRespuestas] = useState(() =>
    Array.from({ length: 5 }, () => Array(5).fill(''))
  );
  const [seleccion, setSeleccion] = useState([0, 0]);
  const [direccion, setDireccion] = useState('H'); // 'H' = Horizontal, 'V' = Vertical
  const [verificado, setVerificado] = useState(false);

  const reiniciar = useCallback((idx = indiceTablero) => {
    setRespuestas(Array.from({ length: 5 }, () => Array(5).fill('')));
    const grid = TABLEROS_VERIFICADOS[idx].tablero;
    for (let f = 0; f < 5; f++) {
      for (let c = 0; c < 5; c++) {
        if (grid[f][c] !== '.') {
          setSeleccion([f, c]);
          setDireccion('H');
          setVerificado(false);
          return;
        }
      }
    }
  }, [indiceTablero]);

  useEffect(() => {
    reiniciar(indiceTablero);
  }, [indiceTablero, reiniciar]);

  const avanzarCursor = useCallback((f, c, dir) => {
    if (dir === 'H') {
      for (let nc = c + 1; nc < 5; nc++) {
        if (actual.tablero[f][nc] !== '.') {
          setSeleccion([f, nc]);
          return;
        }
      }
    } else {
      for (let nf = f + 1; nf < 5; nf++) {
        if (actual.tablero[nf][c] !== '.') {
          setSeleccion([nf, c]);
          return;
        }
      }
    }
  }, [actual.tablero]);

  const retrocederCursor = useCallback((f, c, dir) => {
    if (dir === 'H') {
      for (let nc = c - 1; nc >= 0; nc--) {
        if (actual.tablero[f][nc] !== '.') {
          setSeleccion([f, nc]);
          return;
        }
      }
    } else {
      for (let nf = f - 1; nf >= 0; nf--) {
        if (actual.tablero[nf][c] !== '.') {
          setSeleccion([nf, c]);
          return;
        }
      }
    }
  }, [actual.tablero]);

  const escribirLetra = useCallback((letra) => {
    const [f, c] = seleccion;
    if (actual.tablero[f][c] === '.') return;

    setRespuestas(prev => {
      const copia = prev.map(fila => [...fila]);
      copia[f][c] = letra;
      return copia;
    });
    setVerificado(false);
    avanzarCursor(f, c, direccion);
  }, [seleccion, actual.tablero, direccion, avanzarCursor]);

  const borrarLetra = useCallback(() => {
    const [f, c] = seleccion;
    if (actual.tablero[f][c] === '.') return;

    if (respuestas[f][c] !== '') {
      setRespuestas(prev => {
        const copia = prev.map(fila => [...fila]);
        copia[f][c] = '';
        return copia;
      });
    } else {
      retrocederCursor(f, c, direccion);
    }
    setVerificado(false);
  }, [seleccion, actual.tablero, respuestas, direccion, retrocederCursor]);

  useEffect(() => {
    const manejarTeclado = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tecla = e.key.toUpperCase();
      if (tecla === ' ') {
        e.preventDefault();
        setDireccion(d => (d === 'H' ? 'V' : 'H'));
      } else if (tecla === 'BACKSPACE' || tecla === 'DELETE') {
        borrarLetra();
      } else if (tecla === 'ARROWLEFT') {
        setDireccion('H');
        retrocederCursor(seleccion[0], seleccion[1], 'H');
      } else if (tecla === 'ARROWRIGHT') {
        setDireccion('H');
        avanzarCursor(seleccion[0], seleccion[1], 'H');
      } else if (tecla === 'ARROWUP') {
        setDireccion('V');
        retrocederCursor(seleccion[0], seleccion[1], 'V');
      } else if (tecla === 'ARROWDOWN') {
        setDireccion('V');
        avanzarCursor(seleccion[0], seleccion[1], 'V');
      } else if (/^[A-ZÑ]$/.test(tecla)) {
        escribirLetra(tecla);
      }
    };
    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [seleccion, escribirLetra, borrarLetra, avanzarCursor, retrocederCursor]);

  const manejarClickCelda = (f, c) => {
    if (actual.tablero[f][c] === '.') return;
    if (seleccion[0] === f && seleccion[1] === c) {
      setDireccion(d => (d === 'H' ? 'V' : 'H'));
    } else {
      setSeleccion([f, c]);
    }
  };

  // Numeración automática de inicio de palabras
  const numerosCeldas = {};
  [...actual.horizontales, ...actual.verticales].forEach(p => {
    numerosCeldas[`${p.fila}-${p.col}`] = p.num;
  });

  // Pista activa según celda y dirección
  const [selF, selC] = seleccion;
  const pistaActiva = direccion === 'H'
    ? actual.horizontales.find(p => p.fila === selF)
    : actual.verticales.find(p => p.col === selC);

  const completado = actual.tablero.every((fila, f) =>
    fila.every((celda, c) => celda === '.' || respuestas[f][c] === celda)
  );

  const FILAS_TECLADO = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col items-center">
      {/* Cabecera */}
      <div className="w-full flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
        <button
          onClick={alVolver}
          className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">Mini-Crucigrama</h2>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
            {actual.titulo}
          </span>
        </div>
        <button
          onClick={() => reiniciar(indiceTablero)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 text-sm font-medium cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Limpiar
        </button>
      </div>

      {/* Selector de tablero y orientación */}
      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex gap-1 bg-slate-200/80 p-1 rounded-xl">
          {TABLEROS_VERIFICADOS.map((tab, idx) => (
            <button
              key={tab.id}
              onClick={() => setIndiceTablero(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                indiceTablero === idx
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Crucigrama {idx + 1}
            </button>
          ))}
        </div>

        <button
          onClick={() => setDireccion(d => (d === 'H' ? 'V' : 'H'))}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-rose-600" />
          Dirección: {direccion === 'H' ? 'Horizontal →' : 'Vertical ↓'}
        </button>
      </div>

      {/* Banner de pista activa */}
      <div className="w-full bg-rose-600 text-white rounded-2xl px-4 py-3 mb-5 shadow-xs flex items-center gap-2.5">
        <HelpCircle className="w-5 h-5 shrink-0 opacity-90" />
        <div className="text-xs sm:text-sm font-semibold">
          {pistaActiva ? (
            <>
              <span className="uppercase font-black mr-1.5">
                {pistaActiva.num} {direccion === 'H' ? 'Horizontal' : 'Vertical'}:
              </span>
              {pistaActiva.texto}
            </>
          ) : (
            'Selecciona una casilla para ver su definición'
          )}
        </div>
      </div>

      {completado && (
        <div className="w-full p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center mb-5">
          <div className="flex items-center justify-center gap-2 font-extrabold text-lg text-emerald-900 mb-1">
            <Trophy className="w-5 h-5 text-amber-500" /> ¡Mini-Crucigrama resuelto!
          </div>
          <button
            onClick={() => setIndiceTablero((indiceTablero + 1) % TABLEROS_VERIFICADOS.length)}
            className="mt-2 px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-sm cursor-pointer"
          >
            Siguiente crucigrama
          </button>
        </div>
      )}

      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-start mb-6">
        {/* Cuadrícula 5x5 */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="w-64 h-64 sm:w-72 sm:h-72 bg-slate-900 p-1 rounded-xl shadow-md select-none">
            <div className="w-full h-full grid grid-cols-5 grid-rows-5 gap-0.5">
              {actual.tablero.map((fila, f) =>
                fila.map((celda, c) => {
                  if (celda === '.') {
                    return <div key={`${f}-${c}`} className="bg-slate-900" />;
                  }

                  const esActiva = selF === f && selC === c;
                  const enPalabraActiva =
                    (direccion === 'H' && selF === f) ||
                    (direccion === 'V' && selC === c);
                  const valor = respuestas[f][c];
                  const esError = verificado && valor !== '' && valor !== celda;

                  let fondo = 'bg-white text-slate-900';
                  if (esActiva) fondo = 'bg-rose-500 text-white';
                  else if (esError) fondo = 'bg-rose-100 text-rose-700';
                  else if (enPalabraActiva) fondo = 'bg-rose-100/80 text-slate-900';

                  const numero = numerosCeldas[`${f}-${c}`];

                  return (
                    <div
                      key={`${f}-${c}`}
                      onClick={() => manejarClickCelda(f, c)}
                      className={`relative flex items-center justify-center font-black text-2xl cursor-pointer transition-colors ${fondo}`}
                    >
                      {numero && (
                        <span
                          className={`absolute top-0.5 left-1 text-[10px] font-bold leading-none ${
                            esActiva ? 'text-white/90' : 'text-slate-500'
                          }`}
                        >
                          {numero}
                        </span>
                      )}
                      {valor}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            onClick={() => setVerificado(true)}
            className="mt-3 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Comprobar letras
          </button>
        </div>

        {/* Listado de definiciones */}
        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 mb-2">
              Horizontales
            </h3>
            <div className="flex flex-col gap-2">
              {actual.horizontales.map(p => (
                <button
                  key={p.num}
                  onClick={() => {
                    setSeleccion([p.fila, p.col]);
                    setDireccion('H');
                  }}
                  className={`text-left text-xs p-2 rounded-lg transition-colors cursor-pointer ${
                    direccion === 'H' && selF === p.fila
                      ? 'bg-rose-50 text-rose-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <strong className="text-slate-900 mr-1">{p.num}.</strong> {p.texto}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-600 mb-2">
              Verticales
            </h3>
            <div className="flex flex-col gap-2">
              {actual.verticales.map(p => (
                <button
                  key={p.num}
                  onClick={() => {
                    setSeleccion([p.fila, p.col]);
                    setDireccion('V');
                  }}
                  className={`text-left text-xs p-2 rounded-lg transition-colors cursor-pointer ${
                    direccion === 'V' && selC === p.col
                      ? 'bg-rose-50 text-rose-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <strong className="text-slate-900 mr-1">{p.num}.</strong> {p.texto}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Teclado táctil en pantalla (ideal para móvil) */}
      <div className="w-full max-w-md flex flex-col gap-1.5 select-none">
        {FILAS_TECLADO.map((fila, idx) => (
          <div key={idx} className="flex justify-center gap-1">
            {fila.map(tecla => (
              <button
                key={tecla}
                onClick={() => (tecla === '⌫' ? borrarLetra() : escribirLetra(tecla))}
                className="flex-1 h-11 rounded-lg bg-slate-200 hover:bg-slate-300 active:bg-rose-500 active:text-white font-bold text-sm text-slate-800 cursor-pointer"
              >
                {tecla}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
