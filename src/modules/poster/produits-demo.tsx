/**
 * Visuels de substitution pour la démo du template — UNIQUEMENT pour la page
 * /demo, tant que le module background/ (détourage de vraies photos) n'existe
 * pas. Trois produits stylisés, un par catégorie prioritaire (CEO).
 */

export function TelephoneDemo() {
  return (
    <svg width="330" height="600" viewBox="0 0 330 600" aria-hidden="true">
      <rect x="10" y="10" width="310" height="580" rx="44" fill="#15161C" stroke="#3A3F52" strokeWidth="5" />
      <rect x="26" y="52" width="278" height="496" rx="14" fill="#4A6FC4" />
      <rect x="26" y="52" width="278" height="496" rx="14" fill="url(#ecran)" />
      <defs>
        <linearGradient id="ecran" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5B82D8" />
          <stop offset="1" stopColor="#2E4A9E" />
        </linearGradient>
      </defs>
      <circle cx="165" cy="32" r="8" fill="#000000" />
      <rect x="120" y="560" width="90" height="10" rx="5" fill="#3A3F52" />
    </svg>
  );
}

export function ParfumDemo() {
  return (
    <svg width="360" height="560" viewBox="0 0 360 560" aria-hidden="true">
      <rect x="140" y="10" width="80" height="70" rx="10" fill="#C9A44A" />
      <rect x="150" y="80" width="60" height="30" fill="#8A6D2B" />
      <path d="M70 180 Q70 120 130 112 L230 112 Q290 120 290 180 L290 500 Q290 545 245 545 L115 545 Q70 545 70 500 Z" fill="#7FB2E5" opacity="0.92" />
      <path d="M70 180 Q70 120 130 112 L160 112 L120 545 L115 545 Q70 545 70 500 Z" fill="#FFFFFF" opacity="0.25" />
      <rect x="115" y="270" width="130" height="150" rx="8" fill="#F7F3EA" />
      <rect x="130" y="300" width="100" height="14" rx="7" fill="#15161C" />
      <rect x="145" y="330" width="70" height="10" rx="5" fill="#8A8A8A" />
      <rect x="152" y="360" width="56" height="8" rx="4" fill="#B9B9B9" />
    </svg>
  );
}

export function PerceuseDemo() {
  return (
    <svg width="560" height="440" viewBox="0 0 560 440" aria-hidden="true">
      <rect x="120" y="60" width="330" height="130" rx="40" fill="#E8B93B" />
      <rect x="120" y="60" width="330" height="60" rx="30" fill="#F2CE66" />
      <rect x="440" y="85" width="70" height="80" rx="10" fill="#3A3F52" />
      <rect x="505" y="105" width="45" height="40" rx="6" fill="#15161C" />
      <rect x="185" y="185" width="95" height="180" rx="24" fill="#E8B93B" />
      <rect x="200" y="190" width="55" height="55" rx="12" fill="#C6972B" />
      <rect x="175" y="350" width="115" height="70" rx="16" fill="#15161C" />
      <circle cx="150" cy="125" r="34" fill="#3A3F52" />
      <circle cx="150" cy="125" r="16" fill="#15161C" />
    </svg>
  );
}
