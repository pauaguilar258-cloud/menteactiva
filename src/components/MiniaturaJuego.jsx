// Una muestra dibujada de cada juego: enseña cómo es antes de abrirlo.
const PAPEL = 'var(--papel)';
const LINEA = 'var(--linea)';
const TINTA = 'var(--tinta)';
const TINTA2 = 'var(--tinta2)';
const OCRE = '#ecca7c';
const SALVIA = '#b3cfa5';
const AZUL = '#a9c9d3';
const ROSA = '#dcb1b5';
const OSCURO = '#2b1d14';

function Letra({ x, y, t, c = TINTA, s = 10 }) {
  return (
    <text x={x} y={y} fill={c} fontSize={s} fontWeight="700" textAnchor="middle" dominantBaseline="central">
      {t}
    </text>
  );
}

function Casilla({ x, y, w = 18, h = w, t, fondo = PAPEL, r = 4, s }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fondo} stroke={fondo === PAPEL ? LINEA : 'none'} />
      {t !== undefined && (
        <Letra x={x + w / 2} y={y + h / 2 + 0.5} t={t} c={fondo === PAPEL ? TINTA : OSCURO} s={s || w * 0.56} />
      )}
    </g>
  );
}

const hexagono = (cx, cy, r) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

const DIBUJOS = {
  'palabra-secreta': () => (
    <>
      {[...'LUNAR'].map((l, i) => (
        <Casilla key={i} x={20 + i * 25} y={17} w={22} t={l} fondo={[PAPEL, SALVIA, PAPEL, OCRE, PAPEL][i]} />
      ))}
      {[...'PUEDA'].map((l, i) => (
        <Casilla key={i} x={20 + i * 25} y={42} w={22} t={i < 3 ? l : ''} />
      ))}
    </>
  ),
  conexiones: () =>
    [OCRE, SALVIA, AZUL, ROSA].flatMap((c, f) =>
      [0, 1, 2, 3].map((k) => (
        <rect key={`${f}${k}`} x={20 + k * 31} y={12 + f * 15} width="28" height="12" rx="3.5" fill={f < 2 || (f + k) % 3 === 0 ? c : PAPEL} stroke={f < 2 || (f + k) % 3 === 0 ? 'none' : LINEA} />
      ))
    ),
  sopa: () => (
    <>
      <rect x="29" y="31" width="69" height="17" rx="8.5" fill={OCRE} />
      {['MESARIOL', 'TCAFEDUN', 'OLINAPER'].map((fila, f) =>
        [...fila].map((l, c) => (
          <Letra key={`${f}${c}`} x={23 + c * 16.3} y={20 + f * 20} t={l} s={11} c={f === 1 && c > 0 && c < 5 ? OSCURO : TINTA2} />
        ))
      )}
    </>
  ),
  autodefinido: () => (
    <>
      {[...'TAZA'].map((l, i) => <Casilla key={l + i} x={43 + i * 19} y={31} w={18} r={2} t={l} />)}
      {[['P', 12], ['N', 50]].map(([l, y]) => <Casilla key={l} x={62} y={y} w={18} r={2} t={l} />)}
      <Casilla x={100} y={12} w={18} r={2} fondo={AZUL} />
      <Casilla x={100} y={50} w={18} r={2} />
    </>
  ),
  panal: () => (
    <>
      {[[80, 40, 'A'], [80, 17, 'L'], [80, 63, 'S'], [100, 28.5, 'M'], [100, 51.5, 'I'], [60, 28.5, 'C'], [60, 51.5, 'R']].map(
        ([x, y, l], i) => (
          <g key={l}>
            <polygon points={hexagono(x, y, 12.4)} fill={i ? PAPEL : OCRE} stroke={i ? LINEA : 'none'} />
            <Letra x={x} y={y + 0.5} t={l} s={11} c={i ? TINTA : OSCURO} />
          </g>
        )
      )}
    </>
  ),
  escalera: () =>
    ['GATO', 'PATO', 'PASO'].map((p, f) =>
      [...p].map((l, i) => (
        <Casilla key={`${f}${i}`} x={31 + f * 10 + i * 20} y={10 + f * 21} w={18} t={l} fondo={(f === 1 && i === 0) || (f === 2 && i === 2) ? SALVIA : PAPEL} />
      ))
    ),
  criptograma: () => (
    <>
      {[...'M_S_V_L_'].map((l, i) => (
        <g key={i}>
          <Letra x={24 + i * 16} y={31} t={l === '_' ? '' : l} s={14} />
          <rect x={18 + i * 16} y="42" width="12" height="1.8" rx="0.9" fill={l === '_' ? 'var(--realce)' : TINTA2} />
          <Letra x={24 + i * 16} y={54} t={'QKBWXRPJ'[i]} s={8.5} c={TINTA2} />
        </g>
      ))}
    </>
  ),
  sudoku: () => (
    <>
      <rect x="51" y="11" width="58" height="58" rx="5" fill={PAPEL} stroke={TINTA2} />
      <rect x="70.3" y="30.3" width="19.3" height="19.3" fill={AZUL} />
      {[70.3, 89.6].map((p) => (
        <g key={p} stroke={LINEA}>
          <line x1={p} y1="11" x2={p} y2="69" />
          <line x1="51" y1={p - 40} x2="109" y2={p - 40} />
        </g>
      ))}
      {['5', '', '8', '', '3', '7', '2', '', ''].map((n, i) => (
        <Letra key={i} x={60.7 + (i % 3) * 19.3} y={21.2 + Math.floor(i / 3) * 19.3} t={n} s={12} c={i === 4 ? OSCURO : TINTA} />
      ))}
    </>
  ),
  nonograma: () => (
    <>
      {['01010', '11111', '11111', '01110', '00100'].map((f, y) =>
        [...f].map((v, x) => (
          <rect key={`${x}${y}`} x={54 + x * 11.4} y={12 + y * 11.4} width="10" height="10" rx="2" fill={v === '1' ? '#c98f86' : PAPEL} stroke={v === '1' ? 'none' : LINEA} />
        ))
      )}
      {['1 1', '5', '5', '3', '1'].map((n, y) => (
        <Letra key={y} x={42} y={17.5 + y * 11.4} t={n} s={8} c={TINTA2} />
      ))}
    </>
  ),
  cifras: () => (
    <>
      <Letra x={80} y={24} t="25 × 4 + 7" s={13} c={TINTA2} />
      <Casilla x={57} y={38} w={46} h={26} r={7} t="107" fondo={OCRE} s={16} />
    </>
  ),
  secuencias: () =>
    ['2', '4', '8', '16', '?'].map((n, i) => (
      <g key={n}>
        <circle cx={26 + i * 27} cy={48 - i * 4} r="11.5" fill={n === '?' ? ROSA : PAPEL} stroke={n === '?' ? 'none' : LINEA} />
        <Letra x={26 + i * 27} y={48.5 - i * 4} t={n} s={11} c={n === '?' ? OSCURO : TINTA} />
      </g>
    )),
  deduccion: () => (
    <>
      {[0, 1, 2].map((f) => (
        <g key={f}>
          <circle cx="42" cy={20 + f * 20} r="7" fill={[AZUL, OCRE, ROSA][f]} />
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <rect x={60 + c * 21} y={12 + f * 20} width="16" height="16" rx="4" fill={(f + 1) % 3 === c ? SALVIA : PAPEL} stroke={(f + 1) % 3 === c ? 'none' : LINEA} />
              {(f + 1) % 3 === c ? (
                <path d={`M${64 + c * 21} ${20 + f * 20}l3 3.2 5-6`} fill="none" stroke={OSCURO} strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d={`M${65 + c * 21} ${17 + f * 20}l6 6m0-6l-6 6`} stroke={TINTA2} strokeWidth="1.2" strokeLinecap="round" />
              )}
            </g>
          ))}
        </g>
      ))}
    </>
  ),
  timeline: () => (
    <>
      <line x1="18" y1="52" x2="142" y2="52" stroke={TINTA2} strokeWidth="1.6" strokeLinecap="round" />
      {[['1492', OCRE, 26], ['1789', SALVIA, 64], ['1969', AZUL, 104]].map(([a, c, x]) => (
        <g key={a}>
          <Casilla x={x} y={18} w={32} h={20} r={5} t={a} fondo={c} s={11} />
          <line x1={x + 16} y1="38" x2={x + 16} y2="52" stroke={TINTA2} />
          <circle cx={x + 16} cy="52" r="3.4" fill="var(--realce)" />
        </g>
      ))}
    </>
  ),
  estimacion: () => (
    <>
      <path d="M22 62l24-42 24 42z" fill={SALVIA} />
      <path d="M46 20l-7.4 13 4.4-1.4 3.4 3 3.4-3 3.6 1.4z" fill={PAPEL} />
      <path d="M98 62l3-34h16l3 34z" fill={ROSA} />
      <path d="M98 28l11-12 11 12z" fill="#c98f86" />
      <Letra x={83} y={42} t="?" s={17} c={TINTA2} />
      <line x1="18" y1="62" x2="142" y2="62" stroke={TINTA2} strokeLinecap="round" />
    </>
  ),
  'codigo-cooperativo': () => (
    <>
      {['4', '7', '1', '9'].map((n, i) => (
        <Casilla key={n} x={30 + i * 26} y={13} w={22} t={n} fondo={i === 0 || i === 2 ? SALVIA : PAPEL} />
      ))}
      <path d="M50 68c0-9 5-14 11-14s11 5 11 14z" fill={AZUL} />
      <circle cx="61" cy="48" r="6.4" fill={AZUL} />
      <path d="M88 68c0-9 5-14 11-14s11 5 11 14z" fill={OCRE} />
      <circle cx="99" cy="48" r="6.4" fill={OCRE} />
    </>
  )
};

export default function MiniaturaJuego({ id, className = '' }) {
  const Dibujo = DIBUJOS[id];
  if (!Dibujo) return null;
  return (
    <svg viewBox="0 0 160 80" className={className} aria-hidden="true" focusable="false">
      <Dibujo />
    </svg>
  );
}
