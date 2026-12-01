import { BENCH_JOBS } from '../data/bench.js'
import { starsFor } from '../lib/bench.js'
import { formatDate, formatDuration } from '../lib/format.js'

const CELL = 'px-2 py-2 align-top'

export default function BenchTable({ runs, users, emptyText }) {
  if (!runs.length) return <p className="text-muted">{emptyText}</p>

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-xl border-collapse text-left text-sm">
        <thead>
          <tr className="border-b-[1.5px] border-line font-cond tracking-wide text-strong uppercase">
            <th className={CELL}>Date</th>
            <th className={CELL}>Repair job</th>
            <th className={CELL}>Technician</th>
            <th className={CELL}>Time</th>
            <th className={CELL}>Mistakes</th>
            <th className={CELL}>Rating</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className="border-b border-line-soft">
              <td className={`${CELL} whitespace-nowrap`}>{formatDate(run.createdAt)}</td>
              <td className={`${CELL} text-strong`}>{BENCH_JOBS[run.jobId]?.title ?? 'Removed'}</td>
              <td className={CELL}>{users.find((user) => user.id === run.userId)?.name ?? 'Removed'}</td>
              <td className={`${CELL} font-mono`}>{formatDuration(run.durationSec)}</td>
              <td className={`${CELL} font-mono`}>{run.wrong}</td>
              <td className={`${CELL} whitespace-nowrap`}>
                <span className="text-accent" aria-hidden="true">
                  {'★'.repeat(starsFor(run.wrong))}
                </span>{' '}
                {starsFor(run.wrong)} of 3
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
