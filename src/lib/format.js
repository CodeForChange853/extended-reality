const DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const pad = (value) => String(value).padStart(2, '0')

export const formatDate = (iso) => DATE.format(new Date(iso))

export const formatPercent = (ratio) => (ratio == null ? '—' : `${Math.round(ratio * 100)}%`)

export function formatDuration(seconds) {
  if (seconds == null) return '—'
  const total = Math.round(seconds)
  if (total < 60) return `${total}s`
  const minutes = Math.round(total / 60)
  if (minutes < 60) return `${minutes}m`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

/** Running timer, as hh:mm:ss. */
export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds))
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(pad).join(':')
}

/** Local calendar date, as yyyy-mm-dd. */
export const dayKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
