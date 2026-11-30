import { useState } from 'react'
import { formatDate, formatDuration, formatPercent } from '../lib/format.js'
import { accuracy } from '../lib/kpi.js'
import Modal from './ui/Modal.jsx'

const CELL = 'px-2 py-2 align-top'

export default function JobTable({ logs, data, showTechnician = true, emptyText = 'No jobs logged yet.' }) {
  const [photo, setPhoto] = useState(null)
  const nameOf = (list, id) => list.find((item) => item.id === id)?.name ?? 'Removed'

  if (!logs.length) return <p className="text-muted">{emptyText}</p>

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-xl border-collapse text-left text-sm">
        <thead>
          <tr className="border-b-[1.5px] border-line font-cond tracking-wide text-strong uppercase">
            <th className={CELL}>Date</th>
            <th className={CELL}>Equipment</th>
            {showTechnician && <th className={CELL}>Technician</th>}
            <th className={CELL}>Time</th>
            <th className={CELL}>Accuracy</th>
            <th className={CELL}>First visit</th>
            <th className={CELL}>Notes</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b border-line-soft">
              <td className={`${CELL} whitespace-nowrap`}>{formatDate(log.createdAt)}</td>
              <td className={`${CELL} text-strong`}>{nameOf(data.assets, log.assetId)}</td>
              {showTechnician && <td className={CELL}>{nameOf(data.users, log.userId)}</td>}
              <td className={`${CELL} font-mono`}>{formatDuration(log.durationSec)}</td>
              <td className={`${CELL} font-mono`}>{formatPercent(accuracy([log]))}</td>
              <td className={CELL}>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
                    log.firstVisitFix ? 'bg-success-soft text-success-ink' : 'bg-danger-soft text-danger-ink'
                  }`}
                >
                  {log.firstVisitFix ? '✓ Fixed' : '✕ Revisit'}
                </span>
              </td>
              <td className={`${CELL} min-w-48`}>
                {log.notes || '—'}
                {log.photo && (
                  <button
                    type="button"
                    onClick={() => setPhoto(log.photo)}
                    className="ml-2 font-semibold text-accent-deep underline underline-offset-2 print:hidden"
                  >
                    Photo
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {photo && (
        <Modal title="Job photo" onClose={() => setPhoto(null)}>
          <img src={photo} alt="Photo attached to the job" className="mx-auto rounded-lg" />
        </Modal>
      )}
    </div>
  )
}
