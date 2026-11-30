/** Illustrated router, rear panel, on a 800x600 (4:3) artboard. Part positions: data/equipment.js */
export default function Router({ className = '' }) {
  return (
    <svg viewBox="0 0 800 600" className={className} role="img" aria-label="Illustrated network router">
      <ellipse cx="400" cy="432" rx="330" ry="20" fill="#0f2239" opacity="0.1" />
      {/* lid and front face */}
      <path d="M140 150h520l50 70H90z" fill="#4c6079" stroke="#1b2c44" strokeWidth="3" strokeLinejoin="round" />
      <path d="M230 172h340M214 190h372" stroke="#7d93ad" strokeWidth="3" strokeLinecap="round" />
      <rect x="90" y="220" width="620" height="190" rx="12" fill="#2b4058" stroke="#1b2c44" strokeWidth="3" />
      <rect x="110" y="410" width="60" height="16" rx="4" fill="#1b2c44" />
      <rect x="630" y="410" width="60" height="16" rx="4" fill="#1b2c44" />

      {/* status lights */}
      <text x="118" y="250" fontSize="16" fontFamily="monospace" fill="#bcd6cd">
        NETWORK ROUTER
      </text>
      {['#3ddc97', '#3ddc97', '#f0a53a', '#3ddc97', '#6b7f96'].map((color, i) => (
        <circle key={i} cx={548 + i * 22} cy="245" r="6" fill={color} />
      ))}

      {/* power inlet and switch */}
      <rect x="122" y="302" width="56" height="56" rx="8" fill="#111c2b" stroke="#7d93ad" strokeWidth="2" />
      <path d="M138 318v14M162 318v14M150 336v12" stroke="#d9dee2" strokeWidth="5" strokeLinecap="round" />
      <rect x="198" y="308" width="30" height="44" rx="6" fill="#cf4532" stroke="#8f2f22" strokeWidth="2" />
      <path d="M213 316v10" stroke="#fffbf6" strokeWidth="3" strokeLinecap="round" />

      {/* reset pinhole */}
      <circle cx="270" cy="351" r="12" fill="#111c2b" stroke="#fdd27f" strokeWidth="3" />
      <circle cx="270" cy="351" r="4" fill="#cf4532" />
      <text x="270" y="388" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#bcd6cd">
        RESET
      </text>

      {/* console port */}
      <rect x="320" y="308" width="50" height="44" rx="5" fill="#8fd0dd" stroke="#4a8c99" strokeWidth="2" />
      <rect x="330" y="320" width="30" height="22" rx="2" fill="#111c2b" />
      <text x="345" y="388" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#bcd6cd">
        CONSOLE
      </text>

      {/* WAN */}
      <rect x="402" y="302" width="56" height="54" rx="5" fill="#f0a53a" stroke="#b9771c" strokeWidth="2" />
      <path d="M412 346v-30h36v30h-10v8h-16v-8z" fill="#111c2b" />
      <text x="430" y="388" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#bcd6cd">
        WAN
      </text>

      {/* LAN */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${492 + i * 46} 304)`}>
          <rect width="40" height="50" rx="4" fill="#b9c2c9" stroke="#7d8890" strokeWidth="2" />
          <path d="M7 42V14h26v28h-7v5H14v-5z" fill="#111c2b" />
        </g>
      ))}
      <text x="581" y="388" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#bcd6cd">
        LAN 1-4
      </text>
    </svg>
  )
}
