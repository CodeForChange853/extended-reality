import { cacheSupported, setSimulatedOffline, useConnection } from '../lib/offline.js'

function describe({ offline, simulated, cacheReady }) {
  if (offline && cacheReady) {
    return {
      tone: 'bg-accent-soft text-accent-ink',
      dot: 'bg-accent',
      title: simulated ? 'Offline (simulated)' : 'Offline',
      text: 'Guides are running from the cache.',
    }
  }
  if (offline) {
    return {
      tone: 'bg-danger-soft text-danger-ink',
      dot: 'bg-danger',
      title: simulated ? 'Offline (simulated)' : 'Offline',
      text: 'The offline cache is not ready. Do not reload.',
    }
  }
  if (cacheReady) {
    return {
      tone: 'bg-success-soft text-success-ink',
      dot: 'bg-success',
      title: 'Cached offline',
      text: 'Ready for weak Wi-Fi.',
    }
  }
  return {
    tone: 'bg-bg-deep text-strong',
    dot: 'bg-faint',
    title: cacheSupported ? 'Saving for offline use…' : 'Offline cache unavailable',
    text: cacheSupported ? 'Keep this page open.' : 'It runs in the built app, not the dev server.',
  }
}

export default function OfflineBadge() {
  const connection = useConnection()
  const { tone, dot, title, text } = describe(connection)

  return (
    <div className={`rounded-xl p-3 ${tone}`}>
      <p role="status" className="flex items-start gap-2.5 text-sm">
        <span className={`mt-1 size-3 shrink-0 rounded-full ${dot}`} />
        <span>
          <span className="block font-cond text-[15px] font-bold tracking-wide uppercase">{title}</span>
          {text}
        </span>
      </p>
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-[13px] font-semibold">
        <input
          type="checkbox"
          checked={connection.simulated}
          onChange={(event) => setSimulatedOffline(event.target.checked)}
          className="size-4 accent-accent"
        />
        Simulate offline mode
      </label>
    </div>
  )
}
