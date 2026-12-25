export function GranoCafeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="7.5" ry="9.5" transform="rotate(-24 12 12)" />
      <path
        d="M7.5 5.5 C11.5 9.5, 12.5 14.5, 16.5 18.5"
        fill="none"
        stroke="#F7EFE2"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

// Cada objeto tiene su foto en public/muebles, hecha con el mismo modelo 3D que se ve en la sala
export default function MuebleArte({ id, className = 'w-20 h-20' }) {
  return <img src={`/muebles/${id}.webp`} alt="" loading="lazy" className={`${className} object-contain`} />;
}
