import { useImperativeHandle, useRef } from 'react'
import Icon from './Icon.jsx'

const ELBOW = 16

/**
 * Callout cards in two side columns, joined by dashed leader lines to points that
 * move. The owner calls ref.update({ [id]: { x, y, facing } }) with pixel positions;
 * the lines are redrawn directly so a moving camera does not re-render React.
 *
 * items: [{ id, title, text, icon, color, side: 'left' | 'right' }]
 */
export default function CalloutLayer({ ref, items, activeId, onSelect }) {
  const cards = useRef({})
  const leaders = useRef({})

  useImperativeHandle(ref, () => ({
    update(points) {
      // Read every card's box first, then write, to avoid repeated layout work
      const moves = items.flatMap(({ id, side }) => {
        const card = cards.current[id]
        const leader = leaders.current[id]
        const point = points[id]
        if (!card || !leader || !point) return []
        const left = side === 'left'
        const x = left ? card.offsetLeft + card.offsetWidth : card.offsetLeft
        const y = card.offsetTop + card.offsetHeight / 2
        return [{ leader, point, x, y, elbow: x + (left ? ELBOW : -ELBOW) }]
      })

      for (const { leader, point, x, y, elbow } of moves) {
        const [line, start, end] = leader.children
        line.setAttribute('d', `M${x} ${y}H${elbow}L${point.x} ${point.y}`)
        start.setAttribute('transform', `translate(${x} ${y})`)
        end.setAttribute('transform', `translate(${point.x} ${point.y})`)
        leader.style.opacity = point.facing ? '1' : '0.28'
      }
    },
  }))

  const column = (side) => (
    <div className="flex flex-col justify-evenly gap-2 p-2">
      {items
        .filter((item) => item.side === side)
        .map(({ id, title, text, icon, color }) => (
          <button
            key={id}
            ref={(node) => {
              cards.current[id] = node
            }}
            type="button"
            onClick={() => onSelect?.(id)}
            aria-pressed={id === activeId}
            style={{ borderColor: id === activeId ? color : undefined }}
            className="surface pointer-events-auto flex w-28 items-start gap-2.5 px-2 py-1.5 text-left transition-shadow hover:shadow-lift @[42rem]:w-44 @[42rem]:px-3 @[42rem]:py-2"
          >
            {icon && (
              <Icon name={icon} className="mt-0.5 hidden size-6 shrink-0 text-strong @[42rem]:block" />
            )}
            <span className="min-w-0">
              <span className="block font-cond text-[13px] leading-tight font-bold tracking-wide text-strong uppercase @[42rem]:text-[15px]">
                {title}
              </span>
              {text && (
                <span className="mt-0.5 hidden text-[13px] leading-snug @[42rem]:block">{text}</span>
              )}
            </span>
          </button>
        ))}
    </div>
  )

  return (
    <div className="pointer-events-none @container absolute inset-0">
      <div className="flex h-full justify-between">
        {column('left')}
        {column('right')}
      </div>

      {/* Drawn after the cards so the dot on each card's edge stays on top */}
      <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {items.map(({ id, color }) => (
          <g
            key={id}
            ref={(node) => {
              leaders.current[id] = node
            }}
            style={{ color, opacity: 0 }}
            className="transition-opacity"
          >
            <path fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5.5 4.5" />
            <circle r="5.5" fill="currentColor" stroke="#fffdf9" strokeWidth="2.5" />
            <g>
              <circle className="halo" r={id === activeId ? 18 : 12} fill="currentColor" fillOpacity="0.35" />
              <circle r="6" fill="currentColor" stroke="#fffdf9" strokeWidth="2.5" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}
