import { crearAzar, mezclar, enteroEntre } from './azar.js';

// ---------- Sudoku ----------
const BITS = Array.from({ length: 10 }, (_, n) => 1 << n);

function crearRestricciones(tablero) {
  const filas = Array(9).fill(0);
  const columnas = Array(9).fill(0);
  const bloques = Array(9).fill(0);
  tablero.forEach((fila, r) =>
    fila.forEach((n, c) => {
      if (!n) return;
      filas[r] |= BITS[n];
      columnas[c] |= BITS[n];
      bloques[Math.floor(r / 3) * 3 + Math.floor(c / 3)] |= BITS[n];
    })
  );
  return { filas, columnas, bloques };
}

// Cuenta soluciones (hasta el límite) empezando siempre por la casilla con menos opciones.
function resolverSudoku(tablero, limite, azar = null) {
  const { filas, columnas, bloques } = crearRestricciones(tablero);
  let encontradas = 0;

  const buscar = () => {
    let mejor = null;
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        if (tablero[r][c]) continue;
        const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
        const usados = filas[r] | columnas[c] | bloques[b];
        const opciones = [];
        for (let n = 1; n <= 9; n += 1) if (!(usados & BITS[n])) opciones.push(n);
        if (opciones.length === 0) return false;
        if (!mejor || opciones.length < mejor.opciones.length) mejor = { r, c, b, opciones };
      }
    }
    if (!mejor) {
      encontradas += 1;
      return encontradas >= limite;
    }
    const { r, c, b, opciones } = mejor;
    for (const n of azar ? mezclar(opciones, azar) : opciones) {
      tablero[r][c] = n;
      filas[r] |= BITS[n];
      columnas[c] |= BITS[n];
      bloques[b] |= BITS[n];
      if (buscar()) return true;
      tablero[r][c] = 0;
      filas[r] &= ~BITS[n];
      columnas[c] &= ~BITS[n];
      bloques[b] &= ~BITS[n];
    }
    return false;
  };

  buscar();
  return encontradas;
}

export function generarSudoku(semilla, dificultad) {
  const azar = crearAzar(semilla);
  const solucion = Array.from({ length: 9 }, () => Array(9).fill(0));
  resolverSudoku(solucion, 1, azar);

  const puzzle = solucion.map((fila) => [...fila]);
  const objetivo = { medio: 40, dificil: 48, experto: 54 }[dificultad];
  const posiciones = mezclar(Array.from({ length: 81 }, (_, i) => i), azar);

  let eliminadas = 0;
  for (const pos of posiciones) {
    if (eliminadas >= objetivo) break;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    const respaldo = puzzle[r][c];
    puzzle[r][c] = 0;
    if (resolverSudoku(puzzle.map((fila) => [...fila]), 2) !== 1) puzzle[r][c] = respaldo;
    else eliminadas += 1;
  }
  return { puzzle, solucion };
}

// ---------- Nonograma ----------
export function calcularPistasLinea(linea) {
  const pistas = [];
  let conteo = 0;
  for (const valor of linea) {
    if (valor === 1) conteo += 1;
    else if (conteo > 0) {
      pistas.push(conteo);
      conteo = 0;
    }
  }
  if (conteo > 0) pistas.push(conteo);
  return pistas.length > 0 ? pistas : [0];
}

function posibilidadesDeLinea(pistas, largo) {
  if (pistas[0] === 0) return [Array(largo).fill(0)];
  const resultado = [];
  const colocar = (indice, desde, linea) => {
    if (indice === pistas.length) {
      resultado.push(linea.concat(Array(largo - linea.length).fill(0)));
      return;
    }
    const resto = pistas.slice(indice).reduce((a, b) => a + b, 0) + pistas.length - indice - 1;
    for (let i = desde; i + resto <= largo; i += 1) {
      const nueva = linea.concat(Array(i - linea.length).fill(0), Array(pistas[indice]).fill(1));
      if (indice < pistas.length - 1) nueva.push(0);
      colocar(indice + 1, nueva.length, nueva);
    }
  };
  colocar(0, 0, []);
  return resultado;
}

// true si se resuelve solo con lógica, línea a línea (y por tanto la solución es única).
export function nonogramaResoluble(solucion) {
  const n = solucion.length;
  const columna = (tabla, c) => tabla.map((fila) => fila[c]);
  let filas = solucion.map((fila) => posibilidadesDeLinea(calcularPistasLinea(fila), n));
  let columnas = solucion.map((_, c) => posibilidadesDeLinea(calcularPistasLinea(columna(solucion, c)), n));
  const conocido = Array.from({ length: n }, () => Array(n).fill(null));

  let cambio = true;
  while (cambio) {
    cambio = false;
    const fijar = (opciones, leer, escribir) => {
      for (let i = 0; i < n; i += 1) {
        if (leer(i) !== null) continue;
        const valor = opciones[0][i];
        if (opciones.every((op) => op[i] === valor)) {
          escribir(i, valor);
          cambio = true;
        }
      }
    };
    filas = filas.map((ops, r) => {
      const validas = ops.filter((op) => op.every((v, c) => conocido[r][c] === null || conocido[r][c] === v));
      fijar(validas, (c) => conocido[r][c], (c, v) => { conocido[r][c] = v; });
      return validas;
    });
    columnas = columnas.map((ops, c) => {
      const validas = ops.filter((op) => op.every((v, r) => conocido[r][c] === null || conocido[r][c] === v));
      fijar(validas, (r) => conocido[r][c], (r, v) => { conocido[r][c] = v; });
      return validas;
    });
  }
  return conocido.every((fila) => fila.every((v) => v !== null));
}

export function tamanoNonograma(nivel, esRetoDiario) {
  if (esRetoDiario) return 8;
  if (nivel <= 50) return 5;
  if (nivel <= 150) return 6;
  if (nivel <= 300) return 8;
  return 10;
}

export function generarNonograma(semilla, tamano) {
  const azar = crearAzar(semilla);
  for (;;) {
    const simetrico = azar() < 0.65;
    let dibujo = Array.from({ length: tamano }, () =>
      Array.from({ length: tamano }, () => (azar() < 0.56 ? 1 : 0))
    );
    // Agrupa manchas para que salgan figuras y no ruido.
    if (tamano > 5) {
      dibujo = dibujo.map((fila, r) =>
        fila.map((v, c) => {
          let suma = v;
          let total = 1;
          for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
            const vecino = dibujo[r + dr]?.[c + dc];
            if (vecino !== undefined) {
              suma += vecino;
              total += 1;
            }
          }
          return suma / total >= 0.5 ? 1 : 0;
        })
      );
    }
    if (simetrico) {
      dibujo = dibujo.map((fila) => fila.map((v, c) => (c < tamano / 2 ? v : fila[tamano - 1 - c])));
    }
    const rellenas = dibujo.flat().filter(Boolean).length / (tamano * tamano);
    const lineaVacia = dibujo.some((fila) => !fila.includes(1));
    if (rellenas < 0.4 || rellenas > 0.78 || lineaVacia) continue;
    if (nonogramaResoluble(dibujo)) return dibujo;
  }
}

// ---------- Sopa de letras ----------
export const TAMANO_SOPA = 12;
const LETRAS_RELLENO = 'AAAABCDEEEEFGHIIIJLLMNNOOOOPQRRSSTTUUVZ';
const DIRECCIONES_SUAVES = [[0, 1], [1, 0], [1, 1]];
const DIRECCIONES = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

export function generarSopa(items, semilla, dificultad) {
  const azar = crearAzar(semilla);
  const direcciones = dificultad === 'medio' ? DIRECCIONES_SUAVES : DIRECCIONES;
  const cantidad = { medio: 7, dificil: 8, experto: 10 }[dificultad];
  const grid = Array.from({ length: TAMANO_SOPA }, () => Array(TAMANO_SOPA).fill(''));
  const colocadas = [];

  for (const item of mezclar(items.filter((i) => i.palabra.length >= 4 && i.palabra.length <= 10), azar)) {
    if (colocadas.length >= cantidad) break;
    const { palabra } = item;
    // Una palabra contenida en otra daría dos sitios válidos para la misma.
    if (colocadas.some((o) => o.palabra.includes(palabra) || palabra.includes(o.palabra))) continue;
    for (let intento = 0; intento < 150; intento += 1) {
      const [df, dc] = direcciones[enteroEntre(azar, 0, direcciones.length - 1)];
      const f0 = enteroEntre(azar, 0, TAMANO_SOPA - 1);
      const c0 = enteroEntre(azar, 0, TAMANO_SOPA - 1);
      const fFin = f0 + df * (palabra.length - 1);
      const cFin = c0 + dc * (palabra.length - 1);
      if (fFin < 0 || fFin >= TAMANO_SOPA || cFin < 0 || cFin >= TAMANO_SOPA) continue;
      const celdas = [...palabra].map((_, i) => [f0 + df * i, c0 + dc * i]);
      if (celdas.some(([f, c], i) => grid[f][c] !== '' && grid[f][c] !== palabra[i])) continue;
      celdas.forEach(([f, c], i) => { grid[f][c] = palabra[i]; });
      colocadas.push({ ...item, celdas: celdas.map(([f, c]) => `${f}-${c}`) });
      break;
    }
  }

  const completa = grid.map((fila) =>
    fila.map((letra) => letra || LETRAS_RELLENO[enteroEntre(azar, 0, LETRAS_RELLENO.length - 1)])
  );
  return { grid: completa, colocadas };
}

// ---------- Mini-crucigrama ----------
export function generarCrucigrama(items, semilla, dificultad) {
  const azar = crearAzar(semilla);
  const lado = dificultad === 'medio' ? 7 : dificultad === 'dificil' ? 8 : 9;
  const meta = { medio: 6, dificil: 8, experto: 10 }[dificultad];
  let mejor = null;

  for (let vuelta = 0; vuelta < 12; vuelta += 1) {
    const grid = Array.from({ length: lado }, () => Array(lado).fill('.'));
    const puestas = [];
    const candidatas = mezclar(items.filter((i) => i.palabra.length <= lado - 1), azar).slice(0, 160);
    const en = (f, c) => grid[f]?.[c] ?? '.';

    const encaja = (palabra, f, c, dir) => {
      const df = dir === 'V' ? 1 : 0;
      const dc = dir === 'H' ? 1 : 0;
      const fFin = f + df * (palabra.length - 1);
      const cFin = c + dc * (palabra.length - 1);
      if (f < 0 || c < 0 || fFin >= lado || cFin >= lado) return 0;
      if (en(f - df, c - dc) !== '.' || en(fFin + df, cFin + dc) !== '.') return 0;
      let cruces = 0;
      for (let i = 0; i < palabra.length; i += 1) {
        const ff = f + df * i;
        const cc = c + dc * i;
        const actual = grid[ff][cc];
        if (actual === palabra[i]) cruces += 1;
        else if (actual !== '.') return 0;
        else if (en(ff + dc, cc + df) !== '.' || en(ff - dc, cc - df) !== '.') return 0;
      }
      return cruces === palabra.length ? 0 : cruces;
    };

    const poner = (item, f, c, dir) => {
      [...item.palabra].forEach((letra, i) => {
        grid[f + (dir === 'V' ? i : 0)][c + (dir === 'H' ? i : 0)] = letra;
      });
      puestas.push({ ...item, fila: f, col: c, dir });
    };

    const primera = candidatas.find((i) => i.palabra.length >= 5);
    poner(primera, Math.floor(lado / 2), Math.floor((lado - primera.palabra.length) / 2), 'H');

    for (const item of candidatas) {
      if (puestas.length >= meta) break;
      if (puestas.some((p) => p.palabra === item.palabra)) continue;
      let sitio = null;
      for (let f = 0; f < lado; f += 1) {
        for (let c = 0; c < lado; c += 1) {
          for (const dir of ['H', 'V']) {
            const cruces = encaja(item.palabra, f, c, dir);
            if (cruces > (sitio?.cruces || 0)) sitio = { f, c, dir, cruces };
          }
        }
      }
      if (sitio) poner(item, sitio.f, sitio.c, sitio.dir);
    }
    if (!mejor || puestas.length > mejor.puestas.length) mejor = { grid, puestas };
    if (mejor.puestas.length >= meta) break;
  }

  const { grid, puestas } = mejor;
  const inicios = [...new Set(puestas.map((p) => p.fila * lado + p.col))].sort((a, b) => a - b);
  const conNumero = puestas
    .map((p) => ({
      num: inicios.indexOf(p.fila * lado + p.col) + 1,
      fila: p.fila,
      col: p.col,
      largo: p.palabra.length,
      dir: p.dir,
      texto: p.pista
    }))
    .sort((a, b) => a.num - b.num);
  return {
    tablero: grid,
    lado,
    horizontales: conNumero.filter((p) => p.dir === 'H'),
    verticales: conNumero.filter((p) => p.dir === 'V')
  };
}

// ---------- Conexión de palabras ----------
const COLORES_GRUPO = [
  'grupo-1',
  'grupo-2',
  'grupo-3',
  'grupo-4'
];

export function generarConexiones(grupos, semilla) {
  const azar = crearAzar(semilla);
  const elegidos = [];
  for (const grupo of mezclar(grupos, azar)) {
    if (elegidos.length === 4) break;
    // Descarta las palabras que también encajarían en otro de los temas elegidos.
    const todos = [...elegidos.map((e) => e.grupo), grupo];
    const limpias = todos.map((g) =>
      g.palabras.filter((p) => todos.every((o) => o === g || !o.palabras.includes(p)))
    );
    if (limpias.some((lista) => lista.length < 4)) continue;
    elegidos.push({ grupo });
    elegidos.forEach((e, i) => { e.limpias = limpias[i]; });
  }
  const resultado = elegidos.map(({ grupo, limpias }, i) => ({
    tema: grupo.tema,
    explicacion: '',
    palabras: mezclar(limpias, azar).slice(0, 4),
    color: COLORES_GRUPO[i]
  }));
  return { grupos: resultado, palabras: mezclar(resultado.flatMap((g) => g.palabras), azar) };
}

// ---------- Escalera de palabras ----------
function vecinas(palabra, conjunto) {
  const lista = [];
  for (let i = 0; i < palabra.length; i += 1) {
    for (const letra of 'ABCDEFGHIJLMNÑOPQRSTUVXYZ') {
      if (letra === palabra[i]) continue;
      const nueva = palabra.slice(0, i) + letra + palabra.slice(i + 1);
      if (conjunto.has(nueva)) lista.push(nueva);
    }
  }
  return lista;
}

// Con esta sal los 500 niveles dan 500 parejas de palabras distintas.
const SAL_ESCALERA = 21;

export function generarEscalera(comunes, semilla, dificultad) {
  const azar = crearAzar((semilla ^ SAL_ESCALERA) >>> 0);
  const pasos = { medio: 3, dificil: 4, experto: 5 }[dificultad];
  const palabras = comunes.filter((p) => p.length === 4);
  const conjunto = new Set(palabras);
  for (;;) {
    const inicio = palabras[enteroEntre(azar, 0, palabras.length - 1)];
    const previa = new Map([[inicio, null]]);
    let capa = [inicio];
    for (let i = 0; i < pasos; i += 1) {
      const siguiente = [];
      for (const palabra of capa) {
        for (const vecina of vecinas(palabra, conjunto)) {
          if (previa.has(vecina)) continue;
          previa.set(vecina, palabra);
          siguiente.push(vecina);
        }
      }
      capa = siguiente;
    }
    if (capa.length === 0) continue;
    const meta = capa[enteroEntre(azar, 0, capa.length - 1)];
    const ruta = [];
    for (let p = meta; p; p = previa.get(p)) ruta.unshift(p);
    return { inicio, meta, minPasos: pasos, ruta };
  }
}

// ---------- Panal ----------
export function crearPanal(clave, comunes, extra) {
  const letras = new Set(clave);
  const vale = (p) => p.includes(clave[0]) && [...p].every((l) => letras.has(l));
  return {
    central: clave[0],
    exteriores: [...clave.slice(1)],
    palabras: comunes.filter(vale),
    extra: new Set(extra.filter(vale))
  };
}

// ---------- Línea del tiempo ----------
export function generarLinea(eventos, semilla, dificultad) {
  const azar = crearAzar(semilla);
  const separacion = { medio: 40, dificil: 15, experto: 4 }[dificultad];
  const elegidos = [];
  for (const evento of mezclar(eventos, azar)) {
    if (elegidos.length === 8) break;
    if (elegidos.every((e) => Math.abs(e.anio - evento.anio) >= separacion)) elegidos.push(evento);
  }
  return elegidos;
}

// ---------- Estimación ----------
export function generarEstimaciones(magnitudes, semilla, dificultad) {
  const azar = crearAzar(semilla);
  // Cuanto más parecidos los valores, más difícil.
  const [minimo, maximo] = { medio: [0.25, 1], dificil: [0.1, 0.6], experto: [0.04, 0.35] }[dificultad];
  return mezclar(magnitudes, azar).slice(0, 8).map((grupo, i) => {
    const orden = [...grupo.datos].sort((a, b) => a[1] - b[1]);
    const pares = [];
    for (let a = 0; a < orden.length; a += 1) {
      for (let b = a + 1; b < orden.length; b += 1) {
        const distancia = (b - a) / (orden.length - 1);
        if (distancia >= minimo && distancia <= maximo) pares.push([orden[a], orden[b]]);
      }
    }
    const par = mezclar(pares[enteroEntre(azar, 0, pares.length - 1)], azar);
    const opcion = ([nombre, valor]) => ({ nombre, valor });
    return {
      id: i,
      pregunta: grupo.pregunta,
      unidad: grupo.unidad,
      menorEsMasAntiguo: Boolean(grupo.menorGana),
      opcionA: opcion(par[0]),
      opcionB: opcion(par[1])
    };
  });
}

// ---------- Deducción ----------
const NOMBRES = ['Ana', 'Bruno', 'Clara', 'David', 'Elena', 'Hugo', 'Inés', 'Jordi', 'Lucía', 'Mateo', 'Nora', 'Óscar', 'Paula', 'Raúl', 'Sara', 'Tomás'];
const TEMAS_DEDUCCION = [
  { titulo: 'Las mascotas', verbo: 'tiene', atributos: ['un gato', 'un perro', 'un loro', 'una tortuga', 'un hámster', 'un conejo'] },
  { titulo: 'La cafetería', verbo: 'pide', atributos: ['un cortado', 'un té', 'un chocolate', 'un zumo', 'un capuchino', 'una infusión'] },
  { titulo: 'La merienda', verbo: 'elige', atributos: ['un cruasán', 'una tarta', 'unos churros', 'una tostada', 'un flan', 'unas galletas'] },
  { titulo: 'Las vacaciones', verbo: 'viaja a', atributos: ['Roma', 'París', 'Lisboa', 'Atenas', 'Londres', 'Praga'] },
  { titulo: 'La orquesta', verbo: 'toca', atributos: ['el piano', 'el violín', 'la flauta', 'el arpa', 'la trompeta', 'el tambor'] },
  { titulo: 'Los idiomas', verbo: 'estudia', atributos: ['griego', 'latín', 'japonés', 'árabe', 'italiano', 'alemán'] },
  { titulo: 'El jardín', verbo: 'planta', atributos: ['rosas', 'tulipanes', 'lavanda', 'girasoles', 'cactus', 'geranios'] },
  { titulo: 'Tarde de deporte', verbo: 'practica', atributos: ['tenis', 'natación', 'yoga', 'ciclismo', 'escalada', 'judo'] },
  { titulo: 'La biblioteca', verbo: 'lee', atributos: ['un cómic', 'una novela', 'un ensayo', 'un poemario', 'una biografía', 'un atlas'] },
  { titulo: 'El transporte', verbo: 'llega en', atributos: ['tren', 'bicicleta', 'autobús', 'metro', 'taxi', 'patinete'] }
];

function permutaciones(lista) {
  if (lista.length <= 1) return [lista];
  return lista.flatMap((x, i) =>
    permutaciones([...lista.slice(0, i), ...lista.slice(i + 1)]).map((p) => [x, ...p])
  );
}

export function generarDeduccion(semilla, dificultad) {
  const azar = crearAzar(semilla);
  const n = dificultad === 'medio' ? 4 : 5;
  const tema = TEMAS_DEDUCCION[enteroEntre(azar, 0, TEMAS_DEDUCCION.length - 1)];
  const sujetos = mezclar(NOMBRES, azar).slice(0, n);
  const atributos = mezclar(tema.atributos, azar).slice(0, n);
  // real[i] = índice del atributo del sujeto i
  const real = mezclar(atributos.map((_, i) => i), azar);
  const { verbo } = tema;

  const posibles = [];
  for (let s = 0; s < n; s += 1) {
    const falsos = mezclar(atributos.map((_, i) => i).filter((i) => i !== real[s]), azar);
    posibles.push({
      texto: `${sujetos[s]} no ${verbo} ${atributos[falsos[0]]}${dificultad === 'experto' ? '' : ` ni ${atributos[falsos[1]]}`}.`,
      cumple: (p) => p[s] !== falsos[0] && (dificultad === 'experto' || p[s] !== falsos[1])
    });
    const duda = mezclar([real[s], falsos[2]], azar);
    posibles.push({
      texto: `${sujetos[s]} ${verbo} ${atributos[duda[0]]} o ${atributos[duda[1]]}.`,
      cumple: (p) => duda.includes(p[s])
    });
    const otro = mezclar(sujetos.map((_, i) => i).filter((i) => i !== s), azar)[0];
    const pareja = mezclar([s, otro], azar);
    posibles.push({
      texto: `Quien ${verbo} ${atributos[real[s]]} es ${sujetos[pareja[0]]} o ${sujetos[pareja[1]]}.`,
      cumple: (p) => p[s] === real[s] || p[otro] === real[s]
    });
    posibles.push({
      texto: `Si ${sujetos[otro]} no ${verbo} ${atributos[falsos[1]]}, entonces ${sujetos[s]} ${verbo} ${atributos[real[s]]}.`,
      cumple: (p) => p[otro] === falsos[1] || p[s] === real[s]
    });
  }

  let restantes = permutaciones(atributos.map((_, i) => i));
  let pistas = [];
  for (const pista of mezclar(posibles, azar)) {
    const filtradas = restantes.filter(pista.cumple);
    if (filtradas.length < restantes.length) {
      pistas.push(pista);
      restantes = filtradas;
    }
    if (restantes.length === 1) break;
  }
  // Quita las pistas que sobran.
  const todas = permutaciones(atributos.map((_, i) => i));
  for (const pista of [...pistas]) {
    const sin = pistas.filter((p) => p !== pista);
    if (todas.filter((p) => sin.every((x) => x.cumple(p))).length === 1) pistas = sin;
  }
  if (restantes.length !== 1) return generarDeduccion(semilla + 1, dificultad);

  return {
    titulo: tema.titulo,
    sujetos,
    atributos,
    pistas: pistas.map((p) => p.texto),
    solucion: Object.fromEntries(sujetos.map((s, i) => [s, atributos[real[i]]]))
  };
}

// ---------- Criptograma ----------
const ABECEDARIO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export function cifrarTexto(texto, semilla) {
  const azar = crearAzar(semilla);
  // Un ciclo completo garantiza que ninguna letra se cifra como ella misma.
  const ciclo = mezclar(ABECEDARIO, azar);
  const mapa = Object.fromEntries(ciclo.map((l, i) => [l, ciclo[(i + 1) % ciclo.length]]));
  const usadas = mezclar([...new Set(texto)].filter((l) => mapa[l]), azar);
  return {
    textoCifrado: [...texto].map((l) => mapa[l] || l).join(''),
    pista: usadas.slice(0, 2).map((l) => `la clave ${mapa[l]} es la letra ${l}`).join(' y ')
  };
}
