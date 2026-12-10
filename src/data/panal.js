export const RETOS_PANAL = [
  {
    id: 1,
    titulo: "Reto 1: Naturaleza y Lenguaje",
    central: "R",
    exteriores: ["A", "C", "E", "I", "N", "T"],
    pangrama: "CRIANTE",
    palabras: [
      "AIRE", "AIREAN", "AIREAR", "AIREEN", "ANCLAR", "ANTE", "ARCA", "ARCE", "ARENA", "ARENAR",
      "ARIETE", "ARTE", "ARTERIA", "ATRAER", "CAER", "CAERAN", "CAERIAN", "CANTERA", "CARENCIA",
      "CARENTE", "CARETA", "CARNE", "CARNET", "CARRERA", "CARRETA", "CARTA", "CARTERA", "CATAR",
      "CENAR", "CENTRA", "CENTRAR", "CERA", "CERCA", "CERCANA", "CERRAR", "CIERTA", "CINTA",
      "CINTAR", "CITAR", "CRIA", "CRIANTE", "CRIAR", "CRIN", "ENTERAR", "ENTRA", "ENTRAR",
      "ENTRE", "ERA", "ERRAR", "ERRATA", "INERTE", "INTERNA", "INTERNAR", "IRA", "IRACIA",
      "NACER", "NACERIAN", "NARANJA", "NARRA", "NARRAR", "NECIA", "NETA", "NIETA", "RANA",
      "RANCIA", "RATA", "RATEAR", "REACIA", "RECAER", "RECETA", "RECETAR", "RECIEN", "RECINTA",
      "RECTA", "REINA", "REINAR", "RENTA", "RENTAR", "RETA", "RETAR", "RETINA", "RETIRAR",
      "RIENDA", "RIMA", "RITA", "TARARE", "TAREA", "TARIFA", "TEATRAL", "TENER", "TERCA",
      "TERCIA", "TERNA", "TERRA", "TIERRA", "TINA", "TIRANA", "TIRAR", "TRACA", "TRAER",
      "TRAICION", "TRAMA", "TRANCE", "TREN", "TRENZA", "TRIA", "TRIAR", "TRINAR"
    ].filter(p => {
      const letras = new Set(["R", "A", "C", "E", "I", "N", "T"]);
      return p.length >= 3 && p.includes("R") && [...p].every(l => letras.has(l));
    })
  },
  {
    id: 2,
    titulo: "Reto 2: Ciencia y Pensamiento",
    central: "L",
    exteriores: ["A", "C", "G", "I", "O", "S"],
    pangrama: "LOGICAS",
    palabras: [
      "ACOGIA", "ACOSAR", "AGIL", "ALAS", "ALCA", "ALGAS", "ALIAS", "ALIS", "ALLA", "ALO",
      "ALSA", "ALZA", "ASILO", "CALA", "CALAS", "CALCO", "CALCOS", "CALI", "CALIZA", "CALLA",
      "CALLO", "CALO", "CALOS", "CASAL", "CASILLA", "CICLO", "CICLOS", "CIGALA", "CLASE",
      "CLASICO", "CLAVO", "COALICION", "COLA", "COLAS", "COLEGA", "COLGA", "COLINA", "COLISA",
      "GALA", "GALAS", "GALICIA", "GALO", "GALOS", "GLACIAL", "GLOSA", "GLOSAS", "GOLA",
      "GOLAS", "IGUAL", "ISLA", "ISLAS", "LACA", "LACAS", "LACIO", "LACIOS", "LAGO", "LAGOS",
      "LAICA", "LAICAS", "LAICO", "LAICOS", "LASA", "LASAS", "LASO", "LASOS", "LIGA", "LIGAS",
      "LILA", "LILAS", "LISA", "LISAS", "LISO", "LISOS", "LOCA", "LOCAS", "LOCO", "LOCOS",
      "LOGICA", "LOGICAS", "LOGICO", "LOGICOS", "LOSA", "LOSAS", "OCASIONAL", "OLA", "OLAS",
      "OLIVA", "SALA", "SALAS", "SALGA", "SALGO", "SALIDA", "SALIO", "SALSA", "SIGLA", "SIGLAS",
      "SIGLO", "SIGLOS", "SILLA", "SILO", "SILOS", "SOCIAL", "SOLA", "SOLAS", "SOLO", "SOLOS"
    ].filter(p => {
      const letras = new Set(["L", "A", "C", "G", "I", "O", "S"]);
      return p.length >= 3 && p.includes("L") && [...p].every(l => letras.has(l));
    })
  },
  {
    id: 3,
    titulo: "Reto 3: Arte y Cultura",
    central: "M",
    exteriores: ["A", "D", "E", "I", "N", "O"],
    pangrama: "DOMINAE",
    palabras: [
      "ADEMAN", "ADEMA", "ADENOMA", "ADMIRO", "AMADA", "AMADO", "AMAN", "AMANDO", "AMANO",
      "AMEN", "AMENA", "AMENO", "AMIDA", "AMIDON", "AMINA", "AMINO", "ANIMA", "ANIMADO",
      "ANIMO", "ANOMIA", "DAMA", "DAMAS", "DEMANDA", "DEMANDO", "DEMAS", "DEMONIO", "DENOMINA",
      "DIADEMA", "DIAMANTE", "DIMANA", "DIMANO", "DOMA", "DOMAN", "DOMINA", "DOMINAE", "DOMINO",
      "EMANA", "EMANADO", "EMANO", "ENMIENDA", "IDEMA", "IDIOMA", "IMAN", "IMANA", "IMANADO",
      "MADAMA", "MADEJA", "MADERA", "MADONA", "MAMA", "MAMAN", "MAMON", "MANA", "MANADA",
      "MANADO", "MANAN", "MANDA", "MANDADO", "MANDON", "MANEA", "MANEJO", "MANIA", "MANIDO",
      "MANO", "MANOJO", "MEDIANA", "MEDIANO", "MEDIDA", "MEDIDO", "MEDINA", "MEDIO", "MENA",
      "MENDA", "MENEA", "MENEO", "MENON", "MIEDO", "MIMA", "MIMADA", "MIMADO", "MIMAN", "MIMO",
      "MINA", "MINADA", "MINADO", "MINAN", "MINO", "MODA", "MODO", "MOMIA", "MONA", "MONADA",
      "MONEDA", "MONJA", "MONO", "NOMADA", "NOMBRE", "NOMINA", "NOMINADO"
    ].filter(p => {
      const letras = new Set(["M", "A", "D", "E", "I", "N", "O"]);
      return p.length >= 3 && p.includes("M") && [...p].every(l => letras.has(l));
    })
  }
];
