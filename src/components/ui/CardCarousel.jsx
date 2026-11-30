import Icon from './Icon.jsx'

/** items: [{ id, title, subtitle, icon, done }] */
export default function CardCarousel({ title, items, activeId, onSelect }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-1 px-1 text-lg">{title}</h2>
      <div className="flex gap-3 overflow-x-auto px-1 pt-2.5 pb-2">
        {items.map((item) => {
          const active = item.id === activeId
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={active}
              className={`surface relative flex h-[76px] max-w-60 min-w-44 flex-1 items-center gap-2.5 px-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-lift ${
                active ? '!border-2 !border-accent' : 'hover:border-line-strong'
              }`}
            >
              <span
                className={`grid size-12 shrink-0 place-items-center rounded-xl ${
                  active ? 'bg-accent-soft text-accent-deep' : 'bg-bg-deep text-strong-2'
                }`}
              >
                <Icon name={item.icon} className="size-7" />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 font-cond text-[15px] leading-tight font-semibold tracking-wide text-strong uppercase">
                  {item.title}
                </span>
                <span className="block truncate text-[13px] text-muted">{item.subtitle}</span>
              </span>
              <span
                className={`absolute -top-2 right-3 grid size-5.5 place-items-center rounded-full border-[1.5px] ${
                  item.done ? 'border-success bg-success text-bg' : 'border-line-strong bg-card'
                }`}
              >
                {item.done && <Icon name="check" className="size-3.5" strokeWidth={4} />}
                <span className="sr-only">{item.done ? 'Completed' : 'Not completed'}</span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
