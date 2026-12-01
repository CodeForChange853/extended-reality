/** Live figures shown above a practice run. */
import { useEffect, useState } from 'react'
import { formatClock } from '../lib/format.js'

export function RunClock({ startedAt, finishedAt }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!startedAt || finishedAt) return undefined
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [startedAt, finishedAt])

  return formatClock(startedAt ? ((finishedAt ?? now) - startedAt) / 1000 : 0)
}

export function Score({ label, value, tone = 'text-strong' }) {
  return (
    <div className="surface min-w-20 !rounded-xl px-3 py-1.5 text-center">
      <p className="font-cond text-[11px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className={`font-mono text-lg leading-tight ${tone}`}>{value}</p>
    </div>
  )
}
