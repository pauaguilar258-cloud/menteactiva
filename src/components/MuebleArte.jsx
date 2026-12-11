export default function MuebleArte({ id, className = 'w-20 h-20' }) {
  switch (id) {
    case 'alfombra-tejida':
      return (
        <svg viewBox="0 0 120 70" className={className}>
          <ellipse cx="60" cy="36" rx="52" ry="24" fill="#B86B43" stroke="#6E3B20" strokeWidth="3" />
          <ellipse cx="60" cy="36" rx="40" ry="17" fill="#D99B66" stroke="#8C4E2B" strokeWidth="2" strokeDasharray="5 3" />
          <ellipse cx="60" cy="36" rx="22" ry="9" fill="#EFE0C9" />
        </svg>
      );

    case 'planta-monstera':
      return (
        <svg viewBox="0 0 90 110" className={className}>
          <ellipse cx="45" cy="96" rx="22" ry="7" fill="#2B1D14" opacity="0.2" />
          <polygon points="30,66 60,66 55,95 35,95" fill="#C46D45" stroke="#6E3720" strokeWidth="2.5" />
          <rect x="27" y="61" width="36" height="7" rx="3" fill="#D68058" stroke="#6E3720" strokeWidth="2" />
          <path d="M45 61 C42 46, 26 42, 20 30 C32 28, 42 38, 45 50" fill="#4D7C5B" stroke="#2D4F37" strokeWidth="2" />
          <path d="M45 61 C48 44, 65 40, 72 28 C58 26, 48 37, 45 50" fill="#5D8F6B" stroke="#2D4F37" strokeWidth="2" />
          <path d="M45 56 C44 38, 40 24, 46 14 C53 24, 49 38, 45 56" fill="#6BA17A" stroke="#2D4F37" strokeWidth="2" />
        </svg>
      );

    case 'mesita-cafe':
      return (
        <svg viewBox="0 0 110 90" className={className}>
          <ellipse cx="55" cy="78" rx="36" ry="8" fill="#2B1D14" opacity="0.2" />
          <rect x="30" y="48" width="6" height="28" rx="2" fill="#6E4226" />
          <rect x="74" y="48" width="6" height="28" rx="2" fill="#6E4226" />
          <ellipse cx="55" cy="46" rx="36" ry="13" fill="#A86B3E" stroke="#5E351B" strokeWidth="2.5" />
          {/* Taza humeante */}
          <rect x="46" y="32" width="16" height="13" rx="3" fill="#F7EFE2" stroke="#6E4226" strokeWidth="2" />
          <path d="M62 35 C67 35, 67 42, 62 42" fill="none" stroke="#6E4226" strokeWidth="2" />
          <path d="M51 27 C49 23, 53 21, 51 17" fill="none" stroke="#D9B99B" strokeWidth="2" strokeLinecap="round" />
          <path d="M57 27 C55 23, 59 21, 57 17" fill="none" stroke="#D9B99B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'silla-lectura':
      return (
        <svg viewBox="0 0 90 105" className={className}>
          <ellipse cx="45" cy="93" rx="24" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="27" y="18" width="36" height="34" rx="8" fill="#9E6238" stroke="#593319" strokeWidth="2.5" />
          <rect x="33" y="24" width="24" height="20" rx="4" fill="#B8784A" />
          <rect x="24" y="50" width="42" height="10" rx="4" fill="#8C522B" stroke="#593319" strokeWidth="2.5" />
          <rect x="28" y="60" width="6" height="30" rx="2" fill="#593319" />
          <rect x="56" y="60" width="6" height="30" rx="2" fill="#593319" />
        </svg>
      );

    case 'cuadro-paisaje':
      return (
        <svg viewBox="0 0 100 80" className={className}>
          <rect x="12" y="10" width="76" height="60" rx="6" fill="#7E492B" stroke="#4A2814" strokeWidth="3" />
          <rect x="19" y="17" width="62" height="46" rx="2" fill="#F2D7A7" />
          <circle cx="64" cy="31" r="7" fill="#E07A3F" />
          <polygon points="19,63 42,35 61,63" fill="#8C5A3C" />
          <polygon points="44,63 63,41 81,63" fill="#5E7A52" />
        </svg>
      );

    case 'estanteria-libros':
      return (
        <svg viewBox="0 0 110 120" className={className}>
          <rect x="18" y="12" width="74" height="98" rx="5" fill="#8C5530" stroke="#4E2C15" strokeWidth="3" />
          <rect x="24" y="18" width="62" height="26" fill="#63391E" />
          <rect x="24" y="49" width="62" height="26" fill="#63391E" />
          <rect x="24" y="80" width="62" height="24" fill="#63391E" />
          {/* Libros fila 1 */}
          <rect x="27" y="23" width="8" height="21" rx="1" fill="#D97B43" />
          <rect x="36" y="25" width="7" height="19" rx="1" fill="#5E8C6A" />
          <rect x="44" y="22" width="9" height="22" rx="1" fill="#E6C373" />
          <rect x="54" y="26" width="7" height="18" rx="1" fill="#6B859E" />
          {/* Libros fila 2 */}
          <rect x="30" y="54" width="9" height="21" rx="1" fill="#A64B56" />
          <rect x="40" y="56" width="8" height="19" rx="1" fill="#EFE0C9" />
          <rect x="58" y="55" width="8" height="20" rx="1" fill="#4D7C5B" />
          <rect x="67" y="53" width="9" height="22" rx="1" fill="#C47D3B" />
          {/* Fila 3 */}
          <rect x="28" y="85" width="18" height="19" rx="2" fill="#D9B382" />
          <circle cx="68" cy="94" r="7" fill="#5E8C6A" />
        </svg>
      );

    case 'tocadiscos-vinilo':
      return (
        <svg viewBox="0 0 100 105" className={className}>
          <ellipse cx="50" cy="95" rx="30" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="22" y="48" width="56" height="36" rx="4" fill="#9E6238" stroke="#593319" strokeWidth="2.5" />
          <rect x="27" y="84" width="5" height="11" fill="#593319" />
          <rect x="68" y="84" width="5" height="11" fill="#593319" />
          {/* Caja tocadiscos */}
          <rect x="26" y="34" width="48" height="15" rx="3" fill="#D9A773" stroke="#593319" strokeWidth="2" />
          <ellipse cx="47" cy="34" rx="16" ry="5" fill="#2B231F" />
          <circle cx="47" cy="34" r="3" fill="#E07A3F" />
          <path d="M66 28 L66 36 L58 35" fill="none" stroke="#593319" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'tele-retro':
      return (
        <svg viewBox="0 0 110 105" className={className}>
          <ellipse cx="55" cy="95" rx="34" ry="7" fill="#2B1D14" opacity="0.2" />
          {/* Mueble bajo */}
          <rect x="22" y="64" width="66" height="22" rx="4" fill="#8C5530" stroke="#4E2C15" strokeWidth="2.5" />
          <rect x="28" y="86" width="5" height="9" fill="#4E2C15" />
          <rect x="77" y="86" width="5" height="9" fill="#4E2C15" />
          {/* Tele */}
          <line x1="45" y1="22" x2="36" y2="10" stroke="#593319" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="63" y1="22" x2="72" y2="10" stroke="#593319" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="28" y="22" width="54" height="42" rx="8" fill="#A6633C" stroke="#4E2C15" strokeWidth="2.5" />
          <rect x="34" y="28" width="34" height="30" rx="5" fill="#587D7B" stroke="#364F4D" strokeWidth="2" />
          <circle cx="74" cy="35" r="3" fill="#F2D7A7" />
          <circle cx="74" cy="45" r="3" fill="#F2D7A7" />
        </svg>
      );

    case 'sofa-mullido':
      return (
        <svg viewBox="0 0 140 95" className={className}>
          <ellipse cx="70" cy="83" rx="56" ry="9" fill="#2B1D14" opacity="0.2" />
          <rect x="22" y="24" width="96" height="36" rx="12" fill="#B86B43" stroke="#63331B" strokeWidth="2.5" />
          <rect x="14" y="40" width="18" height="34" rx="8" fill="#9E5632" stroke="#63331B" strokeWidth="2.5" />
          <rect x="108" y="40" width="18" height="34" rx="8" fill="#9E5632" stroke="#63331B" strokeWidth="2.5" />
          <rect x="28" y="52" width="84" height="22" rx="7" fill="#CC7D54" stroke="#63331B" strokeWidth="2.5" />
          {/* Cojín */}
          <rect x="35" y="34" width="20" height="18" rx="5" fill="#F2DEC0" stroke="#8C5E3C" strokeWidth="1.5" />
          <rect x="28" y="74" width="7" height="9" rx="2" fill="#593319" />
          <rect x="105" y="74" width="7" height="9" rx="2" fill="#593319" />
        </svg>
      );

    case 'cama-acogedora':
    default:
      return (
        <svg viewBox="0 0 150 105" className={className}>
          <ellipse cx="75" cy="93" rx="62" ry="9" fill="#2B1D14" opacity="0.2" />
          {/* Cabecero */}
          <rect x="20" y="18" width="110" height="42" rx="10" fill="#7E492B" stroke="#4A2814" strokeWidth="2.5" />
          {/* Almohadas */}
          <rect x="30" y="30" width="38" height="18" rx="6" fill="#F7EFE2" stroke="#B59F84" strokeWidth="2" />
          <rect x="82" y="30" width="38" height="18" rx="6" fill="#F7EFE2" stroke="#B59F84" strokeWidth="2" />
          {/* Colchón y edredón */}
          <rect x="18" y="46" width="114" height="36" rx="8" fill="#5D8768" stroke="#36543E" strokeWidth="2.5" />
          <rect x="18" y="46" width="114" height="12" rx="5" fill="#EFE0C9" stroke="#8C6B4F" strokeWidth="2" />
          {/* Patas */}
          <rect x="24" y="82" width="8" height="11" rx="2" fill="#4A2814" />
          <rect x="118" y="82" width="8" height="11" rx="2" fill="#4A2814" />
        </svg>
      );
  }
}