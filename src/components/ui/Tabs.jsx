import { useId, useState } from 'react'

/** tabs: [{ id, label, content }] */
export default function Tabs({ tabs, label, className = '' }) {
  const [activeId, setActiveId] = useState(tabs[0].id)
  const baseId = useId()
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  return (
    <section className={`panel flex min-h-0 flex-col p-2 ${className}`}>
      <div role="tablist" aria-label={label} className="flex gap-7 px-4 pb-2">
        {tabs.map((tab) => {
          const selected = tab.id === active.id
          return (
            <button
              key={tab.id}
              id={`${baseId}-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(tab.id)}
              className={`relative h-9 font-cond text-[17px] tracking-wide uppercase transition-colors hover:text-strong ${
                selected
                  ? 'font-bold text-strong after:absolute after:-inset-x-2 after:-bottom-0.5 after:h-1 after:rounded after:bg-accent'
                  : 'font-medium text-muted'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div
        role="tabpanel"
        aria-labelledby={`${baseId}-${active.id}`}
        className="surface min-h-0 flex-1 overflow-auto p-4"
      >
        {active.content}
      </div>
    </section>
  )
}
