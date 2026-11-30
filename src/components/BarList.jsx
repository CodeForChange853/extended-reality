/**
 * One-series horizontal bar chart. Each value is labelled at the end of its bar and
 * extra detail appears on hover or keyboard focus.
 *
 * items: [{ id, label, value, display, detail }]; `max` fixes the scale (e.g. 1 for ratios).
 */
export default function BarList({ items, max, emptyText = 'No jobs logged yet.' }) {
  const scale = max ?? Math.max(0, ...items.map((item) => item.value))

  if (!items.length) return <p className="text-muted">{emptyText}</p>

  return (
    <ul className="space-y-1">
      {items.map(({ id, label, value, display, detail }) => (
        <li
          key={id}
          tabIndex={0}
          aria-label={`${label}: ${display}. ${detail}`}
          className="group relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-bg-deep/60"
        >
          <span className="truncate text-sm text-strong">{label}</span>
          <span className="flex items-center gap-2">
            {/* The longest bar stops 4.5rem short to leave room for its value */}
            <span
              data-bar
              className="h-3.5 shrink-0 rounded-r bg-accent"
              style={{
                width: `calc((100% - 4.5rem) * ${scale ? value / scale : 0})`,
                minWidth: value ? 4 : 0,
              }}
            />
            <span className="font-mono text-xs whitespace-nowrap text-strong">{display}</span>
          </span>
          <span
            role="tooltip"
            className="pointer-events-none absolute right-1 bottom-full z-10 hidden rounded-lg border border-line-strong bg-black px-3 py-1.5 text-[13px] whitespace-nowrap text-white shadow-lift group-hover:block group-focus:block"
          >
            {label}: {detail}
          </span>
        </li>
      ))}
    </ul>
  )
}
