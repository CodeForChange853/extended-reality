const LINE_PROPS = {
  fill: 'none',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const DOT_GRID = [0, 1, 2, 3, 4, 5].flatMap((column) =>
  [0, 1, 2, 3].map((row) => [column * 14, row * 14]),
)

/** Sky line art that fills the gap between the brand and the status card. */
export function SkyScenery({ className = '' }) {
  return (
    <svg viewBox="0 0 520 80" className={className} {...LINE_PROPS} aria-hidden="true">
      <path d="M20 58C60 6 150 4 196 42" className="stroke-(--art-line)" />
      <circle cx="12" cy="30" r="4" className="stroke-strong" />
      <circle cx="28" cy="16" r="5" className="stroke-accent" />
      <g className="fill-(--art-dot)">
        {DOT_GRID.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={232 + x} cy={16 + y} r="2" />
        ))}
      </g>
      <circle cx="372" cy="38" r="17" className="fill-(--art-sun)" />
      <path d="M356 76l46-40 20 16 36-34 28 30 26 16" className="stroke-(--art-peak)" />
      <path d="M426 74V56m-7 6c0 8 14 8 14-2" className="stroke-(--art-pole)" strokeWidth="4" />
    </svg>
  )
}

/** Hills and campus line art behind the bottom of the app. */
export default function Scenery() {
  return (
    <svg
      viewBox="0 0 1600 200"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-40 w-full opacity-70 print:hidden"
      {...LINE_PROPS}
      aria-hidden="true"
    >
      <path d="M0 154c140-60 290-62 430-8s300 44 450-14 310-50 440 8 200 38 280 8" className="stroke-(--art-hill)" />
      <path d="M0 184c180-34 330-30 520 2s360 22 560-12 370-18 520 8" className="stroke-(--art-line)" />
      <path
        d="M1180 178v-70h70v70M1196 124h14M1222 124h14M1196 146h14M1222 146h14M1250 178v-44h48v44M1262 150h24"
        className="stroke-(--art-build)"
      />
      <path d="M46 172v-50m-16 20c0-18 32-18 32 0" className="stroke-(--art-pole)" strokeWidth="5" />
    </svg>
  )
}
