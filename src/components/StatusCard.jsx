import { useEffect, useState } from 'react'
import Icon from './ui/Icon.jsx'

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
})
const TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <time
      dateTime={now.toISOString()}
      className="flex flex-col px-5 font-mono text-sm leading-6 tracking-wider text-muted"
    >
      <span className="uppercase">{DATE_FORMAT.format(now)}</span>
      <span>{TIME_FORMAT.format(now)}</span>
    </time>
  )
}

export default function StatusCard({ label, value, total }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0

  return (
    <section aria-label="Progress" className="surface flex h-[72px] items-center">
      <div className="flex h-full min-w-0 flex-1 items-center gap-4 border-r-[1.5px] border-line px-4">
        <Icon name="clipboard" className="hidden size-9 shrink-0 text-strong xl:block" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="truncate font-cond text-sm font-semibold tracking-wider text-strong uppercase">
            {total > 0 ? label : 'No active guide'}
          </span>
          <div className="flex items-center gap-3">
            <span
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={value}
              className="h-3 flex-1 overflow-hidden rounded-md bg-track"
            >
              <span
                className="block h-full rounded-md bg-linear-to-b from-accent-top to-accent-bottom transition-[width] duration-500"
                style={{ width: `${percent}%` }}
              />
            </span>
            <span className="font-mono text-sm text-strong">
              {total > 0 ? `${value}/${total}` : '—'}
            </span>
          </div>
        </div>
      </div>
      <Clock />
    </section>
  )
}
