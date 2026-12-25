// La mesa junto a la ventana de la portada. El cielo cambia con la hora.
const CIELOS = {
  manana: { cielo: '#cfe0df', luz: '#f6dc9c', monte: '#a9c1a0', monte2: '#8fae8b' },
  tarde: { cielo: '#f0cfa6', luz: '#f8e3b4', monte: '#c39a78', monte2: '#a67e62' },
  noche: { cielo: '#2f3a4c', luz: '#f1e3c0', monte: '#232c3a', monte2: '#1b222d' }
};

function momentoDelDia(hora = new Date().getHours()) {
  if (hora >= 7 && hora < 16) return 'manana';
  if (hora >= 16 && hora < 20) return 'tarde';
  return 'noche';
}

export default function EscenaMesa({ className = '' }) {
  const momento = momentoDelDia();
  const c = CIELOS[momento];
  const astro = { manana: [128, 62, 15], tarde: [226, 96, 19], noche: [214, 56, 12] }[momento];

  return (
    <svg viewBox="0 0 360 260" className={className} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <clipPath id="cristal">
          <rect x="84" y="24" width="192" height="146" rx="10" />
        </clipPath>
      </defs>

      {/* Ventana */}
      <rect x="74" y="14" width="212" height="166" rx="16" fill="#a9744c" />
      <g clipPath="url(#cristal)">
        <rect x="84" y="24" width="192" height="146" fill={c.cielo} />
        <circle cx={astro[0]} cy={astro[1]} r={astro[2]} fill={c.luz} />
        {momento === 'noche' && (
          <>
            <circle cx="219" cy="52" r="11" fill={c.cielo} />
            {[[110, 48], [140, 76], [164, 42], [250, 88], [122, 100]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="1.5" fill={c.luz} />
            ))}
          </>
        )}
        <path d="M84 138q36-34 74-12t66-14 52 12v46H84z" fill={c.monte} />
        <path d="M84 154q50-22 100-6t92-6v28H84z" fill={c.monte2} />
      </g>
      <path d="M180 24v146M84 92h192" stroke="#a9744c" strokeWidth="7" />
      <rect x="64" y="176" width="232" height="11" rx="5" fill="#8d5c39" />

      {/* Mesa */}
      <rect x="0" y="212" width="360" height="48" fill="#b98559" />
      <rect x="0" y="212" width="360" height="5" fill="#cb9a6c" />

      {/* Planta */}
      <g transform="translate(16 0)">
        <path d="M44 178c-3-26-20-36-32-36 0 20 13 34 32 36zM46 174c-3-34 6-50 18-58 8 22 2 44-18 58zM46 180c10-20 26-24 38-22-6 18-20 25-38 22z" fill="#6f9468" />
        <path d="M45 182c0-20 4-38 14-54" stroke="#557a50" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M24 180h42l-5 36H29z" fill="#c9785a" />
        <rect x="21" y="176" width="48" height="10" rx="3" fill="#d88c6c" />
      </g>

      {/* Libreta con un puzle a medias */}
      <g transform="translate(122 194)">
        <path d="M6 18L24 0h78l12 18z" fill="#f8f1e2" />
        <path d="M6 18h108v5H6z" fill="#dccbad" />
        <path d="M32 4h26M29 8h26M26 12h26" stroke="#c2ae90" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M68 4h8l1 4h-8zM85 4h8l2 4h-9zM78 9h8l1 4h-8z" fill="#ecca7c" />
        <path d="M104 14l24-17" stroke="#c9785a" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Taza */}
      <g fill="none" stroke="#fffaf0" strokeWidth="3.4" strokeLinecap="round">
        <path className="vapor" d="M284 152c-6-8 6-12 0-22" />
        <path className="vapor vapor-2" d="M298 150c-6-9 6-14 0-25" />
        <path className="vapor vapor-3" d="M312 152c-6-8 6-12 0-22" />
      </g>
      <path d="M326 174c18-3 20 24-4 24" fill="none" stroke="#f3e7d2" strokeWidth="7" />
      <path d="M268 164h60v26c0 16-11 25-30 25s-30-9-30-25z" fill="#f3e7d2" />
      <ellipse cx="298" cy="164" rx="30" ry="6.5" fill="#fffaf0" />
      <ellipse cx="298" cy="165" rx="25" ry="4.6" fill="#6b4128" />
      <ellipse cx="298" cy="217" rx="42" ry="5" fill="#e0ceb0" />
    </svg>
  );
}
