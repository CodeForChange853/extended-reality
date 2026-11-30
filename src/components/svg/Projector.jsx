/** Illustrated projector on a 800x600 (4:3) artboard. Part positions: data/equipment.js */
export default function Projector({ className = '' }) {
  return (
    <svg viewBox="0 0 800 600" className={className} role="img" aria-label="Illustrated classroom projector">
      <ellipse cx="400" cy="448" rx="320" ry="20" fill="#0f2239" opacity="0.1" />
      {/* top shell and body */}
      <path d="M170 160h460l50 90H120z" fill="#f2e8da" stroke="#b9a98f" strokeWidth="3" strokeLinejoin="round" />
      <rect x="120" y="250" width="560" height="170" rx="22" fill="#fffbf6" stroke="#b9a98f" strokeWidth="3" />
      <rect x="160" y="420" width="70" height="20" rx="6" fill="#1b2c44" />
      <rect x="570" y="420" width="70" height="20" rx="6" fill="#1b2c44" />

      {/* power button */}
      <circle cx="232" cy="208" r="20" fill="#fffbf6" stroke="#f86b1d" strokeWidth="4" />
      <path d="M232 197v11M225 201a10 10 0 1 0 14 0" fill="none" stroke="#f86b1d" strokeWidth="3" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={286 + i * 26} cy="208" r="7" fill="#d6c6af" />
      ))}

      {/* lamp cover */}
      <rect x="484" y="180" width="124" height="56" rx="8" fill="#e5d8c5" stroke="#b9a98f" strokeWidth="2" />
      <circle cx="498" cy="192" r="4" fill="#7d8890" />
      <circle cx="594" cy="224" r="4" fill="#7d8890" />
      <text x="546" y="214" textAnchor="middle" fontSize="15" fontFamily="monospace" fill="#5b6168">
        LAMP
      </text>

      {/* lens */}
      <circle cx="272" cy="342" r="76" fill="#1b2c44" />
      <circle cx="272" cy="342" r="58" fill="#0f2239" stroke="#7d93ad" strokeWidth="5" />
      <circle cx="272" cy="342" r="34" fill="#2c5f9e" />
      <circle cx="257" cy="326" r="11" fill="#dcf1ea" opacity="0.8" />

      {/* input ports */}
      <rect x="386" y="354" width="96" height="42" rx="8" fill="#e5d8c5" />
      <rect x="396" y="366" width="34" height="16" rx="4" fill="#1b2c44" />
      <path d="M442 366h30l-5 18h-20z" fill="#2c5f9e" />

      {/* air filter vent */}
      <rect x="556" y="288" width="104" height="106" rx="10" fill="#e5d8c5" stroke="#b9a98f" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M570 ${302 + i * 16}h76`} stroke="#7d8890" strokeWidth="6" strokeLinecap="round" />
      ))}

      <text x="440" y="300" textAnchor="middle" fontSize="22" fontFamily="monospace" fill="#a49a8c">
        PROJECTOR
      </text>
    </svg>
  )
}
