export function InventoryHeroArt() {
  return (
    <svg viewBox="0 0 150 100" className="h-[88px] w-[132px] select-none" aria-hidden="true">
      <path d="M24 88 C10 68 12 44 28 36 C32 54 34 72 24 88 Z" fill="#46b963" opacity="0.7" />
      <path d="M16 90 C2 78 2 62 14 54 C20 68 22 78 16 90 Z" fill="#67d182" opacity="0.55" />
      <path d="M126 88 C138 66 138 42 122 34 C118 52 118 70 126 88 Z" fill="#46b963" opacity="0.65" />
      <ellipse cx="76" cy="88" rx="54" ry="8" fill="#064e20" opacity="0.32" />
      <rect x="26" y="48" width="46" height="38" rx="5" fill="#eab97c" />
      <rect x="26" y="48" width="46" height="10" rx="3" fill="#f3c995" />
      <rect x="44" y="48" width="10" height="20" fill="#d99f5e" opacity="0.8" />
      <rect x="33" y="69" width="16" height="11" rx="2" fill="#fffaf0" />
      <path d="M36 72h1v5h-1zm2 0h2v5h-2zm3 0h1v5h-1zm2 0h1v5h-1zm2 0h2v5h-2z" fill="#334155" />
      <rect x="42" y="14" width="48" height="38" rx="5" fill="#e5b06e" />
      <rect x="42" y="14" width="48" height="10" rx="3" fill="#f2c68f" />
      <rect x="61" y="14" width="10" height="22" fill="#cf9350" opacity="0.85" />
      <rect x="50" y="34" width="16" height="11" rx="2" fill="#fffaf0" />
      <path d="M53 37h1v5h-1zm2 0h2v5h-2zm3 0h1v5h-1zm2 0h1v5h-1zm2 0h2v5h-2z" fill="#334155" />
      <g transform="translate(88, 22) rotate(6)">
        <rect x="0" y="6" width="44" height="58" rx="7" fill="#3b82f6" />
        <rect x="4" y="11" width="36" height="48" rx="4" fill="#ffffff" />
        <rect x="13" y="2" width="18" height="10" rx="4" fill="#1e3a8a" />
        <circle cx="22" cy="7" r="2" fill="#93c5fd" />
        {[20, 32, 44].map((y) => (
          <g key={y}>
            <rect x="8" y={y - 3} width="7" height="7" rx="1.5" fill="#dcfce7" />
            <path
              d={`M9.5 ${y + 0.5} l1.5 1.5 l3 -3`}
              fill="none"
              stroke="#15803d"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="18" y={y - 1.5} width="17" height="3.5" rx="1.75" fill="#cbd5e1" />
          </g>
        ))}
      </g>
    </svg>
  )
}

export function AddItemHeroArt() {
  return (
    <svg viewBox="0 0 130 96" className="h-[82px] w-[112px] select-none" aria-hidden="true">
      <path d="M22 30 L15 23 M18 42 L10 42 M28 20 L25 12" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="66" cy="84" rx="42" ry="7" fill="#064e20" opacity="0.28" />
      <path d="M28 32 L64 16 L102 30 L66 46 Z" fill="#f7d39c" />
      <path d="M28 32 L66 46 L66 80 L28 66 Z" fill="#eab56e" />
      <path d="M66 46 L102 30 L102 64 L66 80 Z" fill="#d89d55" />
      <path d="M46 24 L84 38 L76 42 L38 28 Z" fill="#c98b44" opacity="0.7" />
      <g transform="translate(36, 48) skewY(19)">
        <rect x="0" y="0" width="22" height="15" rx="2" fill="#ffffff" />
        <path d="M3 3h1.5v9H3zm3 0h1v9H6zm2.5 0h2v9h-2zm3.5 0h1v9h-1zm2.5 0h1.5v9h-1.5zm3 0h1.5v9H17.5z" fill="#1e293b" />
      </g>
      <circle cx="96" cy="64" r="17" fill="#16a34a" stroke="#ffffff" strokeWidth="3" />
      <path d="M96 56 V72 M88 64 H104" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function StockEntryHeroArt() {
  return (
    <svg viewBox="0 0 132 100" className="h-[84px] w-[112px] select-none" aria-hidden="true">
      <path d="M18 32 L11 26 M24 22 L20 14 M15 44 L8 45" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="64" cy="90" rx="46" ry="6" fill="#0f5132" opacity="0.14" />
      <path d="M74 16 L88 12 L94 74 L30 82" fill="none" stroke="#64748b" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="90" cy="78" r="8" fill="#1e293b" />
      <circle cx="90" cy="78" r="3" fill="#94a3b8" />
      <circle cx="42" cy="84" r="6" fill="#334155" />
      <rect x="34" y="18" width="44" height="32" rx="4" fill="#f0c182" transform="rotate(-4 56 34)" />
      <rect x="52" y="17" width="8" height="16" fill="#d39650" transform="rotate(-4 56 34)" />
      <rect x="28" y="44" width="52" height="36" rx="5" fill="#e2a85f" transform="rotate(-4 54 62)" />
      <rect x="36" y="60" width="16" height="11" rx="2" fill="#fffaf0" transform="rotate(-4 54 62)" />
      <path d="M39 63h1v5h-1zm2.5 0h2v5h-2zm3.5 0h1v5h-1zm2.5 0h1.5v5h-1.5z" fill="#334155" transform="rotate(-4 54 62)" />
      <g transform="translate(76, 36) rotate(8)">
        <rect x="0" y="5" width="38" height="48" rx="6" fill="#16a34a" />
        <rect x="4" y="9" width="30" height="40" rx="3.5" fill="#ffffff" />
        <rect x="12" y="1" width="14" height="8" rx="3" fill="#0d6e26" />
        {[17, 27, 37].map((y) => (
          <g key={y}>
            <path
              d={`M8 ${y} l2 2 l3.5 -3.5`}
              fill="none"
              stroke="#15803d"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="16" y={y - 1.5} width="14" height="3" rx="1.5" fill="#cbd5e1" />
          </g>
        ))}
      </g>
    </svg>
  )
}
