import { crearAzar } from '../utils/azar';

const TAU = Math.PI * 2;

const liso = (color) => (c, w, h) => {
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
};

// Sin roundRect, que no existe en los iPad antiguos
const redondeado = (c, x, y, ancho, alto, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + ancho, y, x + ancho, y + alto, r);
  c.arcTo(x + ancho, y + alto, x, y + alto, r);
  c.arcTo(x, y + alto, x, y, r);
  c.arcTo(x, y, x + ancho, y, r);
};

const moteado = (c, w, h, azar, color, cuantos, tamano = 3) => {
  c.fillStyle = color;
  for (let i = 0; i < cuantos; i += 1) c.fillRect(azar() * w, azar() * h, 1 + azar() * tamano, 1 + azar() * tamano);
};

const tablas = (tonos, junta, filas = 12, veta = 'rgba(110,68,35,.10)') => (c, w, h, azar) => {
  const alto = h / filas;
  for (let f = 0; f < filas; f += 1) {
    let x = -azar() * 300;
    while (x < w) {
      const largo = 260 + azar() * 220;
      c.fillStyle = tonos[Math.floor(azar() * tonos.length)];
      c.fillRect(x, f * alto, largo, alto);
      c.strokeStyle = veta;
      c.lineWidth = 2;
      for (let v = 0; v < 4; v += 1) {
        const y = f * alto + 10 + azar() * (alto - 20);
        c.beginPath();
        c.moveTo(x + 8, y);
        c.bezierCurveTo(x + largo * 0.3, y + azar() * 14 - 7, x + largo * 0.6, y + azar() * 14 - 7, x + largo - 8, y);
        c.stroke();
      }
      c.fillStyle = junta;
      c.fillRect(x, f * alto, 2.5, alto);
      x += largo;
    }
    c.fillStyle = junta;
    c.fillRect(0, f * alto, w, 2.5);
  }
};

const cuadricula = (n, tono, junta, grosor = 4) => (c, w, h, azar) => {
  const lado = w / n;
  c.fillStyle = junta;
  c.fillRect(0, 0, w, h);
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      c.fillStyle = tono(x, y, azar);
      c.fillRect(x * lado + grosor / 2, y * lado + grosor / 2, lado - grosor, lado - grosor);
    }
  }
};

const ladrillos = (tonos, junta, columnas, filas) => (c, w, h, azar) => {
  c.fillStyle = junta;
  c.fillRect(0, 0, w, h);
  const ancho = w / columnas;
  const alto = h / filas;
  for (let f = 0; f < filas; f += 1) {
    const colores = Array.from({ length: columnas }, () => tonos[Math.floor(azar() * tonos.length)]);
    for (let i = 0; i <= columnas; i += 1) {
      c.fillStyle = colores[i % columnas];
      c.fillRect((i - (f % 2) / 2) * ancho + 2, f * alto + 2, ancho - 4, alto - 4);
    }
  }
};

const uno = (lista) => (x, y, azar) => lista[Math.floor(azar() * lista.length)];

const moqueta = (color, claro, oscuro) => (c, w, h, azar) => {
  liso(color)(c, w, h);
  moteado(c, w, h, azar, claro, 2600);
  moteado(c, w, h, azar, oscuro, 2600);
};

const ramita = (c, x, y, color) => {
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y + 24);
  c.lineTo(x, y - 14);
  c.stroke();
  [[-9, 8, -0.7], [9, 0, 0.7], [-8, -9, -0.7], [0, -22, 0]].forEach(([dx, dy, giro]) => {
    c.beginPath();
    c.ellipse(x + dx, y + dy, 5, 10, giro, 0, TAU);
    c.fill();
  });
};

// Azulejo hasta media altura y pintura por encima
const azulejo = (tonos, junta, pintura, cenefa) => (c, w, h, azar) => {
  liso(pintura)(c, w, h);
  const alto = h * 0.54;
  const lado = w / 4;
  c.fillStyle = junta;
  c.fillRect(0, h - alto, w, alto);
  for (let y = h; y > h - alto; y -= lado / 2) {
    const f = Math.round((h - y) / (lado / 2));
    for (let i = 0; i <= 4; i += 1) {
      c.fillStyle = tonos[Math.floor(azar() * tonos.length)];
      c.fillRect((i - (f % 2) / 2) * lado + 1.5, Math.max(h - alto, y - lado / 2) + 1.5, lado - 3, lado / 2 - 3);
    }
  }
  c.fillStyle = cenefa;
  c.fillRect(0, h - alto - 14, w, 16);
};

const cieloDeFondo = (c, w, h) => {
  liso('#d5e3dc')(c, w, h);
  c.fillStyle = '#93a883';
  c.fillRect(0, h * 0.86, w, h * 0.14);
};

// `medida` son los metros que ocupa el dibujo; donde no llega, se repite.
export const DIBUJOS = {
  'suelo-roble': { medida: [10, 10], semilla: 7, pintar: tablas(['#d3a878', '#cb9e6d', '#d9b184', '#c89a69', '#d0a374'], 'rgba(95,58,32,.38)') },
  'suelo-nogal': { medida: [10, 10], semilla: 5, pintar: tablas(['#8a5a38', '#7d4f30', '#946341', '#845434'], 'rgba(45,24,10,.5)', 12, 'rgba(45,22,8,.18)') },
  'suelo-espiga': {
    medida: [3, 3],
    pintar: (c, w, h, azar) => {
      const tonos = ['#c99a66', '#d6ab7a', '#bd8d5a', '#cfa06d'];
      liso('#a87a4a')(c, w, h);
      const ancho = w / 8;
      const alto = h / 12;
      for (let i = 0; i < 8; i += 1) {
        for (let j = -2; j < 13; j += 1) {
          c.fillStyle = tonos[Math.floor(azar() * 4)];
          const cae = i % 2 ? ancho : 0;
          c.beginPath();
          c.moveTo(i * ancho + 1, j * alto + cae + 2);
          c.lineTo((i + 1) * ancho - 1, j * alto + ancho - cae + 2);
          c.lineTo((i + 1) * ancho - 1, (j + 1) * alto + ancho - cae);
          c.lineTo(i * ancho + 1, (j + 1) * alto + cae);
          c.fill();
        }
      }
    }
  },
  'suelo-baldosa': { medida: [5, 5], aspereza: 0.68, pintar: cuadricula(8, uno(['#f1efe8', '#f5f3ed', '#eceae2']), '#cfccc0', 5) },
  'suelo-damero': { medida: [2.5, 2.5], aspereza: 0.68, pintar: cuadricula(4, (x, y) => ((x + y) % 2 ? '#8da183' : '#f0e6d4'), '#d0c2a8', 4) },
  'suelo-hidraulico': {
    medida: [2.5, 2.5],
    aspereza: 0.68,
    pintar: (c, w, h) => {
      liso('#efe4d0')(c, w, h);
      const lado = w / 4;
      for (let y = 0; y < 4; y += 1) {
        for (let x = 0; x < 4; x += 1) {
          const cx = (x + 0.5) * lado;
          const cy = (y + 0.5) * lado;
          c.fillStyle = '#7f9ea3';
          [0, 1, 2, 3].forEach((k) => {
            c.beginPath();
            c.ellipse(cx + Math.cos((k * Math.PI) / 2) * lado * 0.22, cy + Math.sin((k * Math.PI) / 2) * lado * 0.22, lado * 0.2, lado * 0.09, (k * Math.PI) / 2, 0, TAU);
            c.fill();
          });
          c.fillStyle = '#c98566';
          c.beginPath();
          c.arc(cx, cy, lado * 0.08, 0, TAU);
          c.fill();
          [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => {
            c.beginPath();
            c.arc((x + a) * lado, (y + b) * lado, lado * 0.17, 0, TAU);
            c.fill();
          });
          c.strokeStyle = '#cfc0a6';
          c.lineWidth = 2;
          c.strokeRect(x * lado, y * lado, lado, lado);
        }
      }
    }
  },
  'suelo-terracota': { medida: [5, 5], pintar: cuadricula(9, uno(['#c07a56', '#b87050', '#c98662', '#b26a4a']), '#a08566', 6) },
  'suelo-marmol': {
    medida: [5, 5],
    aspereza: 0.68,
    pintar: (c, w, h, azar) => {
      cuadricula(3, uno(['#f0ebe2', '#ece6db', '#f3eee6']), '#cfc6b8', 3)(c, w, h, azar);
      for (let i = 0; i < 20; i += 1) {
        c.strokeStyle = i % 3 ? 'rgba(150,140,128,.13)' : 'rgba(190,150,95,.16)';
        c.lineWidth = 1 + azar() * 3;
        let x = azar() * w;
        let y = azar() * h;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 5; k += 1) {
          x += 30 + azar() * 60;
          y += (azar() - 0.4) * 100;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    }
  },
  'suelo-terrazo': {
    medida: [4, 4],
    aspereza: 0.68,
    pintar: (c, w, h, azar) => {
      liso('#ece1cf')(c, w, h);
      for (let i = 0; i < 420; i += 1) {
        c.fillStyle = ['#c98566', '#93a883', '#7f9ea3', '#e0b768', '#b9a78d'][i % 5];
        const x = azar() * w;
        const y = azar() * h;
        const r = 3 + azar() * 8;
        c.beginPath();
        for (let k = 0; k < 5; k += 1) c.lineTo(x + Math.cos(k * 1.26) * r * (0.6 + azar() * 0.5), y + Math.sin(k * 1.26) * r * (0.6 + azar() * 0.5));
        c.fill();
      }
    }
  },
  'suelo-moqueta': { medida: [3, 3], aspereza: 1, pintar: moqueta('#e3d4bb', 'rgba(255,248,232,.45)', 'rgba(170,145,110,.22)') },
  'suelo-moqueta-azul': { medida: [3, 3], aspereza: 1, pintar: moqueta('#6d8792', 'rgba(190,212,214,.28)', 'rgba(40,60,72,.25)') },
  'suelo-moqueta-vino': { medida: [3, 3], aspereza: 1, pintar: moqueta('#8f4f4c', 'rgba(232,190,176,.24)', 'rgba(70,26,26,.25)') },
  'suelo-tablero': { medida: [10, 10], semilla: 9, pintar: tablas(['#dcb3a2', '#d5a896', '#e3bfae', '#d9ad9c'], 'rgba(120,70,58,.35)', 12, 'rgba(140,84,70,.10)') },
  'suelo-goma': {
    medida: [5, 5],
    aspereza: 0.95,
    pintar: (c, w, h, azar) => {
      cuadricula(4, () => '#66645f', '#53514d', 5)(c, w, h, azar);
      moteado(c, w, h, azar, 'rgba(224,172,75,.5)', 500, 3);
      moteado(c, w, h, azar, 'rgba(230,225,215,.3)', 700, 3);
    }
  },
  'suelo-cemento': {
    medida: [10, 10],
    aspereza: 0.68,
    pintar: (c, w, h, azar) => {
      liso('#bdb6aa')(c, w, h);
      for (let i = 0; i < 60; i += 1) {
        c.fillStyle = i % 2 ? 'rgba(255,250,240,.06)' : 'rgba(90,82,72,.05)';
        c.beginPath();
        c.ellipse(azar() * w, azar() * h, 60 + azar() * 180, 40 + azar() * 90, azar() * 3, 0, TAU);
        c.fill();
      }
    }
  },
  'suelo-tarima': { medida: [10, 10], semilla: 3, pintar: tablas(['#b58a62', '#ad8159', '#bd946d', '#a87d56'], 'rgba(60,36,20,.7)', 20) },
  'suelo-cesped': {
    medida: [5, 5],
    aspereza: 1,
    pintar: (c, w, h, azar) => {
      liso('#8fae74')(c, w, h);
      for (let i = 0; i < 5200; i += 1) {
        c.strokeStyle = ['rgba(110,146,86,.6)', 'rgba(168,196,136,.55)', 'rgba(92,128,74,.45)'][i % 3];
        c.lineWidth = 1.6;
        const x = azar() * w;
        const y = azar() * h;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + azar() * 6 - 3, y - 5 - azar() * 7);
        c.stroke();
      }
    }
  },
  'suelo-piedra': {
    medida: [5, 5],
    pintar: (c, w, h, azar) => {
      liso('#93a077')(c, w, h);
      for (let f = 0; f < 6; f += 1) {
        const cortes = [0, 0.3 + azar() * 0.1, 0.62 + azar() * 0.1, 1];
        for (let i = 0; i < 3; i += 1) {
          c.fillStyle = ['#c2b8a6', '#b6ab98', '#cbc1b0', '#aea391'][Math.floor(azar() * 4)];
          redondeado(c, cortes[i] * w + 6, (f * h) / 6 + 6, (cortes[i + 1] - cortes[i]) * w - 12, h / 6 - 12, 16);
          c.fill();
        }
      }
    }
  },
  'suelo-ladrillo': { medida: [4, 4], pintar: ladrillos(['#b9785a', '#ad6c50', '#c38668', '#b27257'], '#9d8a70', 8, 16) },
  'suelo-arena': {
    medida: [5, 5],
    aspereza: 1,
    pintar: (c, w, h, azar) => {
      liso('#e3cda0')(c, w, h);
      moteado(c, w, h, azar, 'rgba(180,145,95,.35)', 2600);
      moteado(c, w, h, azar, 'rgba(255,246,222,.6)', 2200);
    }
  },

  'pared-ramitas': {
    medida: [1, 1],
    friso: '#e9d9bd',
    pintar: (c, w, h) => {
      liso('#f1e4cb')(c, w, h);
      c.fillStyle = 'rgba(214,190,152,.28)';
      c.fillRect(0, 0, w / 2, h);
      ramita(c, w / 4, h / 4, 'rgba(147,168,131,.75)');
      ramita(c, (w * 3) / 4, (h * 3) / 4, 'rgba(147,168,131,.75)');
    }
  },
  'pared-crema': { medida: [1, 1], pintar: liso('#f0e3ca') },
  'pared-salvia': { medida: [1, 1], pintar: liso('#b9c6a6') },
  'pared-azul': { medida: [1, 1], pintar: liso('#b4cdd2') },
  'pared-terracota': { medida: [1, 1], pintar: liso('#d59a7b') },
  'pared-rosa': { medida: [1, 1], pintar: liso('#efd3c8') },
  'pared-rayas': {
    medida: [1, 1],
    friso: '#efe3cc',
    pintar: (c, w, h) => {
      liso('#f1e4cb')(c, w, h);
      c.fillStyle = '#d9c39c';
      [0, 0.5].forEach((x) => c.fillRect(x * w, 0, w * 0.25, h));
      c.fillStyle = '#c98566';
      [0.31, 0.81].forEach((x) => c.fillRect(x * w, 0, w * 0.02, h));
    }
  },
  'pared-lunares': {
    medida: [1, 1],
    pintar: (c, w, h) => {
      liso('#f3e6d2')(c, w, h);
      [[0.25, 0.25, '#dc9f7e'], [0.75, 0.25, '#93a883'], [0, 0.75, '#e0b768'], [1, 0.75, '#e0b768'], [0.5, 0.75, '#8fb0b5']].forEach(([x, y, color]) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x * w, y * h, 15, 0, TAU);
        c.fill();
      });
    }
  },
  'pared-pentagrama': {
    medida: [2.4, 2.4],
    friso: '#e6d3b4',
    pintar: (c, w, h) => {
      liso('#f1e4cb')(c, w, h);
      [[0.2, [[0.12, 2, '#c4694a'], [0.42, 0, '#93a883'], [0.74, 3, '#7ea3b0']]], [0.7, [[0.24, 1, '#e0ac4b'], [0.58, 3, '#94697b'], [0.88, 1, '#c4694a']]]].forEach(([y, notas]) => {
        c.fillStyle = 'rgba(160,120,80,.38)';
        for (let i = 0; i < 5; i += 1) c.fillRect(0, (y + i * 0.03) * h, w, 2);
        notas.forEach(([x, linea, color]) => {
          const cy = (y + linea * 0.03 + 0.015) * h;
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(x * w, cy, w * 0.021, w * 0.016, -0.35, 0, TAU);
          c.fill();
          c.fillRect((x + 0.014) * w, cy - h * 0.1, w * 0.0065, h * 0.1);
          c.beginPath();
          c.ellipse((x + 0.03) * w, cy - h * 0.088, w * 0.018, w * 0.007, 0.7, 0, TAU);
          c.fill();
        });
      });
    }
  },
  'pared-acustica': {
    medida: [2, 2],
    pintar: (c, w, h) => {
      liso('#6b5648')(c, w, h);
      for (let y = 0; y < 2; y += 1) {
        for (let x = 0; x < 2; x += 1) {
          for (let i = 0; i < 6; i += 1) {
            c.fillStyle = (x + y) % 2 ? '#c99a66' : '#bd8d5a';
            const a = (i / 6) * 0.5 + 0.012;
            if ((x + y) % 2) c.fillRect((x * 0.5 + a) * w, (y * 0.5 + 0.01) * h, w * 0.06, h * 0.48);
            else c.fillRect((x * 0.5 + 0.01) * w, (y * 0.5 + a) * h, w * 0.48, h * 0.06);
          }
        }
      }
    }
  },
  'pared-cuadros': {
    medida: [1, 1],
    friso: '#efe3cc',
    pintar: (c, w, h) => {
      liso('#f4e8d3')(c, w, h);
      c.fillStyle = 'rgba(147,168,131,.42)';
      [0, 0.5].forEach((v) => {
        c.fillRect(v * w, 0, w * 0.25, h);
        c.fillRect(0, v * h, w, h * 0.25);
      });
    }
  },
  'pared-nubes': {
    medida: [2.4, 2.4],
    pintar: (c, w, h) => {
      liso('#bcd3d8')(c, w, h);
      c.fillStyle = '#f7f0e2';
      [[0.25, 0.25, 1], [0.75, 0.42, 0.75], [0.3, 0.72, 0.7], [0.78, 0.85, 1]].forEach(([x, y, t]) => {
        [[-0.07, 0, 0.045], [0, -0.025, 0.065], [0.07, 0, 0.05], [0, 0.015, 0.05]].forEach(([dx, dy, r]) => {
          c.beginPath();
          c.ellipse((x + dx * t) * w, (y + dy * t) * h, r * t * w, r * t * h * 0.85, 0, 0, TAU);
          c.fill();
        });
      });
    }
  },
  'pared-flores': {
    medida: [1.2, 1.2],
    friso: '#dfe3cf',
    pintar: (c, w, h) => {
      liso('#f4ead6')(c, w, h);
      [[0.25, 0.27, '#d98f78', 1], [0.75, 0.75, '#d98f78', 1], [0.75, 0.24, '#e0b768', 0.6], [0.25, 0.77, '#8fb0b5', 0.6]].forEach(([x, y, color, s]) => {
        [[-32, 26, 0.7], [32, 26, -0.7]].forEach(([dx, dy, giro]) => {
          c.fillStyle = '#9db08a';
          c.beginPath();
          c.ellipse(x * w + dx * s, y * h + dy * s, 7 * s, 19 * s, giro, 0, TAU);
          c.fill();
        });
        c.fillStyle = color;
        for (let k = 0; k < 6; k += 1) {
          c.beginPath();
          c.ellipse(x * w + Math.cos((k / 6) * TAU) * 15 * s, y * h + Math.sin((k / 6) * TAU) * 15 * s, 13 * s, 9 * s, (k / 6) * TAU, 0, TAU);
          c.fill();
        }
        c.fillStyle = '#f7e3ae';
        c.beginPath();
        c.arc(x * w, y * h, 8 * s, 0, TAU);
        c.fill();
      });
    }
  },
  'pared-selva': {
    medida: [2, 2],
    pintar: (c, w, h, azar) => {
      liso('#55705a')(c, w, h);
      for (let i = 0; i < 26; i += 1) {
        const x = azar() * w;
        const y = azar() * h;
        const giro = azar() * TAU;
        // Se repite por los bordes para que el dibujo case consigo mismo
        [-w, 0, w].forEach((ox) => [-h, 0, h].forEach((oy) => {
          c.save();
          c.translate(x + ox, y + oy);
          c.rotate(giro);
          c.fillStyle = ['#6f8c6a', '#86a07a', '#617f62', '#9ab089'][i % 4];
          c.beginPath();
          c.moveTo(0, -48);
          c.quadraticCurveTo(30, 0, 0, 48);
          c.quadraticCurveTo(-30, 0, 0, -48);
          c.fill();
          c.strokeStyle = 'rgba(40,60,44,.45)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(0, -42);
          c.lineTo(0, 52);
          c.stroke();
          c.restore();
        }));
      }
    }
  },
  'pared-estrellas': {
    medida: [2, 2],
    friso: '#7c8ca6',
    pintar: (c, w, h, azar) => {
      liso('#5d6f8c')(c, w, h);
      for (let i = 0; i < 34; i += 1) {
        const x = 12 + azar() * (w - 24);
        const y = 12 + azar() * (h - 24);
        const r = i % 5 ? 3 + azar() * 2 : 13;
        c.fillStyle = i % 5 ? '#d8cfae' : '#ecd08a';
        c.beginPath();
        for (let k = 0; k < 10; k += 1) c.lineTo(x + Math.sin((k / 10) * TAU) * (k % 2 ? r * 0.45 : r), y - Math.cos((k / 10) * TAU) * (k % 2 ? r * 0.45 : r));
        c.fill();
      }
    }
  },
  'pared-azulejo-blanco': { medida: [1, 3.7], aspereza: 0.68, pintar: azulejo(['#f4f6f4', '#eef2f0', '#f8faf8'], '#cdd6d3', '#c9dcdc', '#8fb0b5') },
  'pared-azulejo-verde': { medida: [1, 3.7], aspereza: 0.68, pintar: azulejo(['#b3c6a4', '#a9bd99', '#becfb0'], '#e6e4d6', '#f1e4cb', '#e9d9bd') },
  'pared-ladrillo': { medida: [2, 2], pintar: ladrillos(['#c08366', '#b57659', '#cb9074', '#ba7c60'], '#d8c8ae', 5, 14) },
  'pared-madera': {
    medida: [2, 3.7],
    pintar: (c, w, h) => {
      liso('#8d5f3d')(c, w, h);
      [0, 1].forEach((i) => {
        const x = (i * w) / 2;
        [[0.04, 0.52], [0.6, 0.34]].forEach(([y, alto]) => {
          c.fillStyle = '#6f4729';
          c.fillRect(x + w * 0.05, y * h, w * 0.4, alto * h);
          c.fillStyle = '#9b6b46';
          c.fillRect(x + w * 0.065, (y + 0.012) * h, w * 0.37, (alto - 0.024) * h);
        });
      });
    }
  },

  // Las vallas son de verdad en la vista 3D; aquí solo está su muestra
  'valla-blanca': {
    pintar: (c, w, h) => {
      cieloDeFondo(c, w, h);
      c.fillStyle = '#f7f0e2';
      [0.5, 0.72].forEach((y) => c.fillRect(0, y * h, w, h * 0.05));
      for (let i = 0; i < 5; i += 1) {
        const x = (i + 0.2) * (w / 5);
        c.beginPath();
        c.moveTo(x, h * 0.9);
        c.lineTo(x, h * 0.38);
        c.lineTo(x + w * 0.06, h * 0.3);
        c.lineTo(x + w * 0.12, h * 0.38);
        c.lineTo(x + w * 0.12, h * 0.9);
        c.fill();
      }
    }
  },
  'valla-barandilla': {
    pintar: (c, w, h) => {
      cieloDeFondo(c, w, h);
      c.fillStyle = '#5a4a3f';
      for (let i = 0; i < 10; i += 1) c.fillRect((i + 0.4) * (w / 10), h * 0.36, w * 0.022, h * 0.52);
      c.fillStyle = '#a8744a';
      c.fillRect(0, h * 0.3, w, h * 0.07);
    }
  },
  'valla-listones': {
    pintar: (c, w, h) => {
      cieloDeFondo(c, w, h);
      for (let i = 0; i < 5; i += 1) {
        c.fillStyle = i % 2 ? '#b98254' : '#c48f61';
        c.fillRect(0, h * (0.3 + i * 0.12), w, h * 0.095);
      }
      c.fillStyle = '#8a5a35';
      [0.12, 0.8].forEach((x) => c.fillRect(x * w, h * 0.26, w * 0.07, h * 0.63));
    }
  },
  'valla-seto': {
    pintar: (c, w, h, azar) => {
      cieloDeFondo(c, w, h);
      for (let i = 0; i < 90; i += 1) {
        c.fillStyle = ['#5f8f5b', '#4c7a4d', '#7aa36a'][i % 3];
        c.beginPath();
        c.arc(azar() * w, h * (0.42 + azar() * 0.46), w * 0.075, 0, TAU);
        c.fill();
      }
    }
  },
  'valla-piedra': {
    medida: [2, 1],
    pintar: (c, w, h, azar) => {
      liso('#a2978a')(c, w, h);
      for (let f = 0; f < 5; f += 1) {
        let x = f % 2 ? -30 : 0;
        while (x < w) {
          const ancho = 50 + azar() * 60;
          c.fillStyle = ['#c2b8a6', '#b5aa98', '#cdc3b2', '#aba090'][Math.floor(azar() * 4)];
          redondeado(c, x + 3, (f * h) / 5 + 3, ancho - 6, h / 5 - 6, 9);
          c.fill();
          x += ancho;
        }
      }
    }
  }
};

export function dibujarEstilo(id, ancho, alto) {
  const { pintar, semilla = 7 } = DIBUJOS[id];
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  pintar(lienzo.getContext('2d'), ancho, alto, crearAzar(semilla));
  return lienzo;
}

const muestras = new Map();

// Foto pequeña del estilo para la tienda y el panel de la habitación
export function muestraDeEstilo(id) {
  if (!muestras.has(id)) {
    const [ancho, alto] = DIBUJOS[id].medida ?? [2, 2];
    // De los dibujos grandes se enseña un trozo; de los altos, la franja donde cambian
    const zoom = Math.min(1, 3 / ancho);
    const entero = dibujarEstilo(id, 512, Math.round((512 * alto) / ancho));
    const foto = document.createElement('canvas');
    foto.width = 200;
    foto.height = 200;
    const lado = 512 * zoom;
    foto.getContext('2d').drawImage(entero, 0, Math.max(0, (entero.height - lado) * 0.45), lado, lado, 0, 0, 200, 200);
    muestras.set(id, foto.toDataURL('image/png'));
  }
  return muestras.get(id);
}
