import Icon from './Icon.jsx'

// Distance from a card's top edge to where its leader line leaves it
const LINE_OFFSET = 6
const ELBOW = 3

/**
 * Callout cards joined to points on a stage by dashed leader lines.
 * All coordinates are percentages of the stage, so they stay aligned at any size.
 *
 * items: [{ id, title, text, icon, color, anchor: {x, y}, box: {x, y, w} }]
 */
export default function CalloutLayer({ items, activeId, onSelect }) {
  return (
    <div className="pointer-events-none @container absolute inset-0">
      {items.map(({ id, title, text, icon, color, box }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect?.(id)}
          aria-pressed={id === activeId}
          style={{
            left: `${box.x}%`,
            top: `${box.y}%`,
            width: `${box.w}%`,
            borderColor: id === activeId ? color : undefined,
          }}
          className="surface pointer-events-auto absolute flex items-start gap-2.5 px-2 py-1.5 text-left @[34rem]:px-3 @[34rem]:py-2 transition-shadow hover:shadow-lift"
        >
          {icon && (
            <Icon name={icon} className="mt-0.5 hidden size-6 shrink-0 text-navy @[34rem]:block" />
          )}
          <span className="min-w-0">
            <span className="block font-cond text-[13px] leading-tight font-bold tracking-wide text-navy uppercase @[34rem]:text-[15px]">
              {title}
            </span>
            {text && <span className="mt-0.5 hidden text-sm leading-snug @[34rem]:block">{text}</span>}
          </span>
        </button>
      ))}

      {/* Drawn after the cards so the dot on each card's edge stays on top */}
      <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {items.map(({ id, color, anchor, box }) => {
          // Leave from whichever side of the card faces the target
          const facesRight = anchor.x > box.x + box.w / 2
          const startX = facesRight ? box.x + box.w : box.x
          const elbowX = startX + (facesRight ? ELBOW : -ELBOW)
          const startY = box.y + LINE_OFFSET
          return (
            <g
              key={id}
              style={{ color }}
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="5.5 4.5"
            >
              <line x1={`${startX}%`} y1={`${startY}%`} x2={`${elbowX}%`} y2={`${startY}%`} />
              <line x1={`${elbowX}%`} y1={`${startY}%`} x2={`${anchor.x}%`} y2={`${anchor.y}%`} />
              <circle
                className="halo"
                cx={`${anchor.x}%`}
                cy={`${anchor.y}%`}
                r={id === activeId ? 17 : 12}
                fill="currentColor"
                fillOpacity="0.35"
                stroke="none"
              />
              {[
                [anchor.x, anchor.y],
                [startX, startY],
              ].map(([x, y]) => (
                <circle
                  key={`${x}-${y}`}
                  cx={`${x}%`}
                  cy={`${y}%`}
                  r="6"
                  fill="currentColor"
                  stroke="#fffdf9"
                  strokeWidth="2.5"
                  strokeDasharray="none"
                />
              ))}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
