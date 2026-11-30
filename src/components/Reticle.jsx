import { useImperativeHandle, useRef } from 'react'
import Icon from './ui/Icon.jsx'

const MARGIN = 44
// Closer than this to the top edge, the arrow above the target would be cut off
const ARROW_REACH = 108

const clamp = (value, max) => Math.min(Math.max(value, MARGIN), Math.max(MARGIN, max - MARGIN))

/**
 * Pulsing target on the active part, with an arrow that points at it. When the part
 * is outside the view, an edge arrow points the way. Positioned through
 * ref.update(points, size), so camera movement does not re-render React.
 */
export default function Reticle({ ref, partId, title, color }) {
  const root = useRef(null)
  const target = useRef(null)
  const edge = useRef(null)
  const note = useRef(null)
  const arrow = useRef(null)

  useImperativeHandle(ref, () => ({
    update(points, size) {
      const point = points[partId]
      if (!root.current) return
      root.current.style.visibility = point ? 'visible' : 'hidden'
      if (!point) return

      const x = clamp(point.x, size.width)
      const y = clamp(point.y, size.height)
      const offScreen = Math.abs(x - point.x) > 1 || Math.abs(y - point.y) > 1

      root.current.style.transform = `translate(${x}px, ${y}px)`
      target.current.style.display = offScreen ? 'none' : ''
      edge.current.style.display = offScreen ? '' : 'none'
      arrow.current.style.display = y < ARROW_REACH ? 'none' : ''
      // The arrow glyph points right at 0 degrees
      edge.current.style.rotate = `${Math.atan2(point.y - y, point.x - x)}rad`
      target.current.dataset.facing = String(point.facing)
      note.current.textContent = offScreen
        ? 'Off screen: follow the arrow'
        : point.facing
          ? ''
          : 'Rotate to see this side'
    },
  }))

  return (
    <div
      ref={root}
      className="pointer-events-none absolute top-0 left-0"
      style={{ color, visibility: 'hidden' }}
      aria-hidden="true"
      data-testid="reticle"
    >
      <div ref={target} className="group">
        <svg viewBox="-50 -50 100 100" className="absolute -top-14 -left-14 size-28 overflow-visible drop-shadow-[0_0_3px_#fffbf6]">
          <circle className="halo" r="26" fill="currentColor" fillOpacity="0.3" />
          <circle
            r="34"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeDasharray="20 15.6"
            // SVG shapes rotate about (0, 0), which is the centre of this viewBox
            className="animate-[spin_7s_linear_infinite] group-data-[facing=false]:opacity-40"
          />
          <path
            d="M-46 0h16M30 0h16M0 -46v16M0 30v16"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle r="5" fill="currentColor" stroke="#fffbf6" strokeWidth="2.5" />
        </svg>
        <svg ref={arrow} viewBox="0 0 32 40" className="absolute -top-28 -left-4 h-10 w-8 animate-bounce drop-shadow-[0_0_3px_#fffbf6]">
          <path d="M11 2h10v18h9L16 38 2 20h9z" fill="currentColor" stroke="#fffbf6" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
      <div ref={edge} className="absolute -top-5 -left-5 grid size-10 place-items-center rounded-full bg-card shadow-lift">
        <Icon name="right" className="size-7" strokeWidth={4} />
      </div>
      <div className="absolute top-14 left-0 flex w-max -translate-x-1/2 flex-col items-center gap-1">
        <span
          className="rounded-lg border-[1.5px] bg-card px-2.5 py-1 font-cond text-sm font-bold tracking-wide text-strong uppercase shadow-card"
          style={{ borderColor: color }}
        >
          {title}
        </span>
        <span ref={note} className="rounded bg-black/90 px-2 text-xs text-white empty:hidden" />
      </div>
    </div>
  )
}
