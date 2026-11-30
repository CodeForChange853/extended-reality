/**
 * Illustrated desktop motherboard on a 800x600 (4:3) artboard.
 * MOTHERBOARD_POINTS gives each part's centre as a percentage of that artboard.
 */
export const MOTHERBOARD_POINTS = {
  cpu: { x: 38.75, y: 30 },
  ram: { x: 61.5, y: 31.7 },
  atxPower: { x: 74.4, y: 34.2 },
  sata: { x: 73.8, y: 62.5 },
  cmos: { x: 47.5, y: 65 },
  resetPin: { x: 69.4, y: 79.2 },
}

const range = (count) => Array.from({ length: count }, (_, i) => i)

export default function Motherboard({ className = '' }) {
  return (
    <svg
      viewBox="0 0 800 600"
      className={className}
      role="img"
      aria-label="Illustrated desktop PC motherboard"
    >
      {/* board */}
      <rect x="156" y="52" width="488" height="496" rx="14" fill="#0f2239" opacity="0.12" />
      <rect x="150" y="44" width="488" height="496" rx="14" fill="#2f6f68" stroke="#1f4f4a" strokeWidth="3" />
      <path
        d="M180 330h70l24 24h96M180 350h56l24 24h80M470 120v40l-20 20M520 290l-30 30h-60M560 480h-90l-24-24"
        fill="none"
        stroke="#6fb0a3"
        strokeWidth="2"
        opacity="0.6"
      />
      {[
        [168, 62],
        [620, 62],
        [168, 522],
        [620, 522],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#f2e8da" stroke="#c9a96a" strokeWidth="3" />
      ))}

      {/* rear I/O */}
      {range(4).map((i) => (
        <rect key={i} x="132" y={80 + i * 52} width="52" height="40" rx="4" fill="#b9c2c9" stroke="#7d8890" strokeWidth="2" />
      ))}

      {/* CPU socket */}
      <rect x="240" y="110" width="140" height="140" rx="8" fill="#e5d8c5" stroke="#b9a98f" strokeWidth="3" />
      <rect x="262" y="132" width="96" height="96" rx="4" fill="#9aa5ad" stroke="#6d777f" strokeWidth="2" />
      <text x="310" y="218" textAnchor="middle" fontSize="18" fontFamily="monospace" fill="#0f2239">
        CPU
      </text>

      {/* RAM slots */}
      {range(4).map((i) => (
        <g key={i}>
          <rect x={448 + i * 28} y="90" width="16" height="200" rx="3" fill={i % 2 ? '#1b2c44' : '#f0a53a'} />
          <rect x={448 + i * 28} y="86" width="16" height="10" rx="2" fill="#fffbf6" />
          <rect x={448 + i * 28} y="284" width="16" height="10" rx="2" fill="#fffbf6" />
        </g>
      ))}

      {/* 24-pin ATX power */}
      <rect x="575" y="150" width="40" height="112" rx="5" fill="#fffbf6" stroke="#b9a98f" strokeWidth="2" />
      {range(12).map((i) => (
        <g key={i} fill="#1b2c44">
          <rect x="582" y={156 + i * 8.6} width="10" height="6" />
          <rect x="598" y={156 + i * 8.6} width="10" height="6" />
        </g>
      ))}

      {/* PCIe slots */}
      {[404, 448].map((y) => (
        <g key={y}>
          <rect x="200" y={y} width="236" height="18" rx="4" fill="#1b2c44" />
          <path d={`M212 ${y + 9}h212`} stroke="#c9a96a" strokeWidth="3" strokeDasharray="4 3" />
        </g>
      ))}

      {/* chipset heatsink */}
      <rect x="470" y="340" width="76" height="76" rx="8" fill="#b9c2c9" stroke="#7d8890" strokeWidth="2" />
      <path d="M482 352v52M496 352v52M510 352v52M524 352v52M536 352v52" stroke="#7d8890" strokeWidth="3" />

      {/* SATA ports */}
      {range(4).map((i) => (
        <rect key={i} x="568" y={332 + i * 24} width="46" height="18" rx="3" fill="#cf4532" stroke="#8f2f22" strokeWidth="2" />
      ))}

      {/* CMOS battery */}
      <circle cx="380" cy="390" r="24" fill="#d9dee2" stroke="#7d8890" strokeWidth="3" />
      <text x="380" y="395" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#0f2239">
        3V
      </text>

      {/* front panel header with reset pins */}
      <rect x="524" y="460" width="62" height="30" rx="3" fill="#1b2c44" />
      {range(5).map((i) => (
        <g key={i}>
          <circle cx={533 + i * 11} cy="469" r="3" fill={i === 2 ? '#fdd27f' : '#c9a96a'} />
          <circle cx={533 + i * 11} cy="481" r="3" fill={i === 2 ? '#fdd27f' : '#c9a96a'} />
        </g>
      ))}
      <text x="555" y="508" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#dcf1ea">
        F_PANEL
      </text>

      {/* capacitors */}
      {range(6).map((i) => (
        <circle key={i} cx={224 + i * 26} cy="82" r="9" fill="#d9dee2" stroke="#1b2c44" strokeWidth="2" />
      ))}
    </svg>
  )
}
