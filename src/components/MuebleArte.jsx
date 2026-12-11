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

    case 'tapete-redondo':
      return (
        <svg viewBox="0 0 110 70" className={className}>
          <ellipse cx="55" cy="36" rx="44" ry="20" fill="#EFE2CC" stroke="#9C7A54" strokeWidth="2.5" />
          <ellipse cx="55" cy="36" rx="32" ry="14" fill="none" stroke="#C49A6C" strokeWidth="2" strokeDasharray="4 4" />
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

    case 'bonsai-calma':
      return (
        <svg viewBox="0 0 96 100" className={className}>
          <ellipse cx="48" cy="88" rx="26" ry="6" fill="#2B1D14" opacity="0.2" />
          <rect x="24" y="66" width="48" height="18" rx="4" fill="#9E5A3B" stroke="#592E1B" strokeWidth="2.5" />
          <path d="M48 66 C46 52, 52 44, 48 34" fill="none" stroke="#6E4226" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="34" cy="42" rx="15" ry="9" fill="#5C8D68" stroke="#2F4F37" strokeWidth="2" />
          <ellipse cx="62" cy="38" rx="16" ry="10" fill="#6BA17A" stroke="#2F4F37" strokeWidth="2" />
          <ellipse cx="48" cy="26" rx="18" ry="11" fill="#7AB389" stroke="#2F4F37" strokeWidth="2" />
        </svg>
      );

    case 'cafetera-cozy':
      return (
        <svg viewBox="0 0 100 105" className={className}>
          <ellipse cx="50" cy="94" rx="30" ry="6" fill="#2B1D14" opacity="0.2" />
          {/* Base y cuerpo de cafetera */}
          <rect x="24" y="76" width="52" height="14" rx="4" fill="#5C3A24" stroke="#362012" strokeWidth="2.5" />
          <rect x="28" y="24" width="20" height="52" rx="5" fill="#C96B3B" stroke="#5C2D16" strokeWidth="2.5" />
          <path d="M48 34 L68 34 L68 44 L48 44 Z" fill="#E8D8C3" stroke="#5C2D16" strokeWidth="2" />
          {/* Jarra de cristal con café */}
          <rect x="52" y="48" width="22" height="28" rx="4" fill="#DCECF2" fillOpacity="0.65" stroke="#4D636E" strokeWidth="2" />
          <rect x="54" y="60" width="18" height="14" rx="2" fill="#5C3319" />
          <path d="M74 53 C80 53, 80 68, 74 68" fill="none" stroke="#4D636E" strokeWidth="2.5" />
          {/* Vapor */}
          <path d="M36 17 C34 13, 38 11, 36 7" fill="none" stroke="#D9B99B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'mesita-cafe':
      return (
        <svg viewBox="0 0 110 90" className={className}>
          <ellipse cx="55" cy="78" rx="36" ry="8" fill="#2B1D14" opacity="0.2" />
          <rect x="30" y="48" width="6" height="28" rx="2" fill="#6E4226" />
          <rect x="74" y="48" width="6" height="28" rx="2" fill="#6E4226" />
          <ellipse cx="55" cy="46" rx="36" ry="13" fill="#A86B3E" stroke="#5E351B" strokeWidth="2.5" />
          <rect x="46" y="32" width="16" height="13" rx="3" fill="#F7EFE2" stroke="#6E4226" strokeWidth="2" />
          <path d="M62 35 C67 35, 67 42, 62 42" fill="none" stroke="#6E4226" strokeWidth="2" />
          <path d="M51 27 C49 23, 53 21, 51 17" fill="none" stroke="#D9B99B" strokeWidth="2" strokeLinecap="round" />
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

    case 'pizarra-notas':
      return (
        <svg viewBox="0 0 104 82" className={className}>
          <rect x="10" y="10" width="84" height="62" rx="6" fill="#8C5530" stroke="#4E2C15" strokeWidth="3" />
          <rect x="17" y="17" width="70" height="48" rx="3" fill="#3B4D42" />
          <line x1="25" y1="29" x2="58" y2="29" stroke="#F4EFE6" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="25" y1="39" x2="72" y2="39" stroke="#F5C95A" strokeWidth="2" strokeLinecap="round" />
          <line x1="25" y1="49" x2="50" y2="49" stroke="#F4EFE6" strokeWidth="2" strokeLinecap="round" />
          <rect x="64" y="57" width="12" height="4" rx="1.5" fill="#F7EFE2" />
        </svg>
      );

    case 'reloj-cuco':
      return (
        <svg viewBox="0 0 80 115" className={className}>
          <polygon points="16,42 40,14 64,42" fill="#7E492B" stroke="#4A2814" strokeWidth="2.5" />
          <rect x="22" y="40" width="36" height="42" rx="4" fill="#9E6238" stroke="#4A2814" strokeWidth="2.5" />
          <circle cx="40" cy="58" r="11" fill="#F7EFE2" stroke="#4A2814" strokeWidth="2" />
          <line x1="40" y1="58" x2="40" y2="51" stroke="#2B1D14" strokeWidth="2" strokeLinecap="round" />
          <line x1="40" y1="58" x2="46" y2="58" stroke="#2B1D14" strokeWidth="2" strokeLinecap="round" />
          <line x1="40" y1="82" x2="40" y2="104" stroke="#6E4226" strokeWidth="2.5" />
          <circle cx="40" cy="105" r="5" fill="#D49A4A" stroke="#5E351B" strokeWidth="2" />
        </svg>
      );

    case 'lampara-pie':
      return (
        <svg viewBox="0 0 85 115" className={className}>
          <ellipse cx="42" cy="104" rx="20" ry="5" fill="#6E4226" stroke="#4A2814" strokeWidth="2" />
          <line x1="42" y1="46" x2="42" y2="103" stroke="#6E4226" strokeWidth="4" />
          <polygon points="18,46 66,46 56,16 28,16" fill="#F2C86B" stroke="#8C5A2B" strokeWidth="2.5" />
          <circle cx="42" cy="40" r="6" fill="#FFF4C2" opacity="0.85" />
        </svg>
      );

    case 'guirnalda-luces':
      return (
        <svg viewBox="0 0 130 55" className={className}>
          <path d="M8 14 Q38 36 65 16 T122 14" fill="none" stroke="#5E4634" strokeWidth="2.5" />
          <circle cx="24" cy="25" r="5" fill="#F7C95C" stroke="#B87A14" strokeWidth="1.5" />
          <circle cx="46" cy="27" r="5" fill="#F7C95C" stroke="#B87A14" strokeWidth="1.5" />
          <circle cx="65" cy="17" r="5" fill="#F7C95C" stroke="#B87A14" strokeWidth="1.5" />
          <circle cx="86" cy="26" r="5" fill="#F7C95C" stroke="#B87A14" strokeWidth="1.5" />
          <circle cx="106" cy="23" r="5" fill="#F7C95C" stroke="#B87A14" strokeWidth="1.5" />
        </svg>
      );

    case 'globo-terraqueo':
      return (
        <svg viewBox="0 0 85 105" className={className}>
          <ellipse cx="43" cy="95" rx="22" ry="6" fill="#2B1D14" opacity="0.2" />
          <rect x="28" y="86" width="30" height="7" rx="3" fill="#6E4226" />
          <line x1="43" y1="74" x2="43" y2="86" stroke="#6E4226" strokeWidth="3.5" />
          <path d="M21 42 A23 23 0 0 0 64 56" fill="none" stroke="#9E6238" strokeWidth="3" />
          <circle cx="43" cy="44" r="19" fill="#6BA3B8" stroke="#3B5E6B" strokeWidth="2" />
          <path d="M35 32 C40 30, 44 36, 39 41 C35 44, 32 37, 35 32" fill="#6B9E6E" />
          <path d="M47 45 C52 43, 55 50, 50 54 C46 56, 44 49, 47 45" fill="#6B9E6E" />
        </svg>
      );

    case 'estanteria-libros':
      return (
        <svg viewBox="0 0 110 120" className={className}>
          <rect x="18" y="12" width="74" height="98" rx="5" fill="#8C5530" stroke="#4E2C15" strokeWidth="3" />
          <rect x="24" y="18" width="62" height="26" fill="#63391E" />
          <rect x="24" y="49" width="62" height="26" fill="#63391E" />
          <rect x="24" y="80" width="62" height="24" fill="#63391E" />
          <rect x="27" y="23" width="8" height="21" rx="1" fill="#D97B43" />
          <rect x="36" y="25" width="7" height="19" rx="1" fill="#5E8C6A" />
          <rect x="44" y="22" width="9" height="22" rx="1" fill="#E6C373" />
          <rect x="54" y="26" width="7" height="18" rx="1" fill="#6B859E" />
          <rect x="30" y="54" width="9" height="21" rx="1" fill="#A64B56" />
          <rect x="40" y="56" width="8" height="19" rx="1" fill="#EFE0C9" />
          <rect x="58" y="55" width="8" height="20" rx="1" fill="#4D7C5B" />
          <rect x="67" y="53" width="9" height="22" rx="1" fill="#C47D3B" />
          <rect x="28" y="85" width="18" height="19" rx="2" fill="#D9B382" />
          <circle cx="68" cy="94" r="7" fill="#5E8C6A" />
        </svg>
      );

    case 'maquina-escribir':
      return (
        <svg viewBox="0 0 100 90" className={className}>
          <ellipse cx="50" cy="79" rx="34" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="28" y="14" width="44" height="22" rx="3" fill="#FAF4E8" stroke="#7A6855" strokeWidth="2" />
          <rect x="20" y="34" width="60" height="40" rx="8" fill="#5D7E7A" stroke="#354A47" strokeWidth="2.5" />
          <circle cx="34" cy="54" r="3" fill="#F7EFE2" />
          <circle cx="44" cy="54" r="3" fill="#F7EFE2" />
          <circle cx="54" cy="54" r="3" fill="#F7EFE2" />
          <circle cx="64" cy="54" r="3" fill="#F7EFE2" />
          <rect x="34" y="63" width="32" height="5" rx="2" fill="#E6D8C3" />
        </svg>
      );

    case 'tocadiscos-vinilo':
      return (
        <svg viewBox="0 0 100 105" className={className}>
          <ellipse cx="50" cy="95" rx="30" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="22" y="48" width="56" height="36" rx="4" fill="#9E6238" stroke="#593319" strokeWidth="2.5" />
          <rect x="27" y="84" width="5" height="11" fill="#593319" />
          <rect x="68" y="84" width="5" height="11" fill="#593319" />
          <rect x="26" y="34" width="48" height="15" rx="3" fill="#D9A773" stroke="#593319" strokeWidth="2" />
          <ellipse cx="47" cy="34" rx="16" ry="5" fill="#2B231F" />
          <circle cx="47" cy="34" r="3" fill="#E07A3F" />
          <path d="M66 28 L66 36 L58 35" fill="none" stroke="#593319" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'guitarra-acustica':
      return (
        <svg viewBox="0 0 85 110" className={className}>
          <ellipse cx="44" cy="100" rx="22" ry="6" fill="#2B1D14" opacity="0.2" />
          <rect x="40" y="14" width="7" height="44" rx="3" fill="#6E4226" stroke="#3E2414" strokeWidth="2" />
          <circle cx="43.5" cy="64" r="14" fill="#C97D44" stroke="#6E3B18" strokeWidth="2.5" />
          <circle cx="43.5" cy="82" r="18" fill="#C97D44" stroke="#6E3B18" strokeWidth="2.5" />
          <circle cx="43.5" cy="74" r="6" fill="#4A2812" />
        </svg>
      );

    case 'baul-tesoros':
      return (
        <svg viewBox="0 0 110 85" className={className}>
          <ellipse cx="55" cy="74" rx="40" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="18" y="26" width="74" height="44" rx="8" fill="#9E6238" stroke="#543017" strokeWidth="2.5" />
          <line x1="18" y1="44" x2="92" y2="44" stroke="#543017" strokeWidth="2.5" />
          <rect x="28" y="26" width="6" height="44" fill="#D49A4A" opacity="0.85" />
          <rect x="76" y="26" width="6" height="44" fill="#D49A4A" opacity="0.85" />
          <rect x="49" y="39" width="12" height="12" rx="2" fill="#E6B85C" stroke="#543017" strokeWidth="2" />
        </svg>
      );

    case 'acuario-peces':
      return (
        <svg viewBox="0 0 105 90" className={className}>
          <ellipse cx="52" cy="80" rx="34" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="18" y="24" width="68" height="48" rx="8" fill="#CDE6F0" fillOpacity="0.6" stroke="#4D6E7D" strokeWidth="2.5" />
          <rect x="20" y="63" width="64" height="7" rx="3" fill="#D9B382" />
          <ellipse cx="48" cy="46" rx="9" ry="5.5" fill="#E87A3E" />
          <polygon points="39,46 31,41 31,51" fill="#E87A3E" />
          <circle cx="52" cy="45" r="1.5" fill="#2B1D14" />
        </svg>
      );

    case 'peluche-companero':
      return (
        <svg viewBox="0 0 85 95" className={className}>
          <ellipse cx="42" cy="85" rx="22" ry="6" fill="#2B1D14" opacity="0.2" />
          <ellipse cx="24" cy="36" rx="7" ry="13" fill="#9E6B43" stroke="#59381F" strokeWidth="2" />
          <ellipse cx="60" cy="36" rx="7" ry="13" fill="#9E6B43" stroke="#59381F" strokeWidth="2" />
          <circle cx="42" cy="36" r="17" fill="#C48C5E" stroke="#59381F" strokeWidth="2.5" />
          <ellipse cx="42" cy="64" rx="18" ry="18" fill="#C48C5E" stroke="#59381F" strokeWidth="2.5" />
          <circle cx="36" cy="34" r="2.2" fill="#2B1D14" />
          <circle cx="48" cy="34" r="2.2" fill="#2B1D14" />
          <circle cx="42" cy="40" r="3" fill="#59381F" />
        </svg>
      );

    case 'tele-retro':
      return (
        <svg viewBox="0 0 110 105" className={className}>
          <ellipse cx="55" cy="95" rx="34" ry="7" fill="#2B1D14" opacity="0.2" />
          <rect x="22" y="64" width="66" height="22" rx="4" fill="#8C5530" stroke="#4E2C15" strokeWidth="2.5" />
          <rect x="28" y="86" width="5" height="9" fill="#4E2C15" />
          <rect x="77" y="86" width="5" height="9" fill="#4E2C15" />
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
          <rect x="20" y="18" width="110" height="42" rx="10" fill="#7E492B" stroke="#4A2814" strokeWidth="2.5" />
          <rect x="30" y="30" width="38" height="18" rx="6" fill="#F7EFE2" stroke="#B59F84" strokeWidth="2" />
          <rect x="82" y="30" width="38" height="18" rx="6" fill="#F7EFE2" stroke="#B59F84" strokeWidth="2" />
          <rect x="18" y="46" width="114" height="36" rx="8" fill="#5D8768" stroke="#36543E" strokeWidth="2.5" />
          <rect x="18" y="46" width="114" height="12" rx="5" fill="#EFE0C9" stroke="#8C6B4F" strokeWidth="2" />
          <rect x="24" y="82" width="8" height="11" rx="2" fill="#4A2814" />
          <rect x="118" y="82" width="8" height="11" rx="2" fill="#4A2814" />
        </svg>
      );
  }
}