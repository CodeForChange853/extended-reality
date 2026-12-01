import { useState } from 'react'
import { upgradeData } from '../../data/seed.js'
import { createBackupFile, keepPhotos, listSnapshots, parseBackup, saveSnapshot } from '../../lib/backup.js'
import { downloadFile } from '../../lib/download.js'
import { dayKey, formatDate } from '../../lib/format.js'
import { getData, updateData, useData } from '../../lib/store.js'
import Button from '../ui/Button.jsx'
import ConfirmButton from '../ui/ConfirmButton.jsx'

export default function BackupPanel() {
  const data = useData()
  const [snapshots, setSnapshots] = useState(listSnapshots)
  const [pending, setPending] = useState(null)
  const [message, setMessage] = useState(null)

  const run = (success, action) => {
    try {
      action()
      setMessage({ ok: true, text: success })
    } catch (error) {
      setMessage({ ok: false, text: error.message })
    }
  }

  const download = () =>
    run('Backup file downloaded.', () =>
      downloadFile(
        `xr-fieldassist-backup-${dayKey(new Date())}.json`,
        createBackupFile(getData()),
        'application/json',
      ),
    )

  const snapshotNow = () =>
    run('Today’s snapshot saved.', () => {
      if (!saveSnapshot(getData(), { replace: true })) throw new Error('Browser storage is full or blocked.')
      setSnapshots(listSnapshots())
    })

  const chooseFile = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    try {
      setPending({ name: file.name, data: parseBackup(await file.text()) })
      setMessage(null)
    } catch (error) {
      setPending(null)
      setMessage({ ok: false, text: error.message })
    }
    input.value = ''
  }

  const restore = (restored, success) =>
    run(success, () => {
      // An older backup also receives equipment added since it was made
      updateData((current) => upgradeData(keepPhotos(restored, current)))
      setPending(null)
    })

  return (
    <div className="space-y-4">
      {message && (
        <p
          role={message.ok ? 'status' : 'alert'}
          className={`rounded-lg p-3 text-sm ${message.ok ? 'bg-success-soft text-success-ink' : 'bg-danger-soft text-danger-ink'}`}
        >
          {message.text}
        </p>
      )}

      <section className="surface space-y-3 p-4">
        <h3 className="text-base">Backup file</h3>
        <p className="text-sm">
          Download all records, including photos ({data.jobLogs.length} job logs, {data.assets.length}{' '}
          assets, {data.manuals.length} manuals).
        </p>
        <Button onClick={download}>Download backup (JSON)</Button>
        <label className="block text-sm font-semibold text-strong">
          Restore from a backup file
          <input type="file" accept=".json,application/json" onChange={chooseFile} className="mt-1 block w-full font-normal file:mr-3 file:cursor-pointer file:rounded-lg file:border-[1.5px] file:border-line file:bg-card file:px-3 file:py-2 file:font-semibold file:text-strong" />
        </label>
        {pending && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-accent-soft p-3 text-sm text-strong">
            <span className="flex-1">
              <strong>{pending.name}</strong> holds {pending.data.jobLogs.length} job logs. Restoring
              replaces the current records.
            </span>
            <Button variant="danger" onClick={() => restore(pending.data, 'Backup restored.')}>
              Replace data
            </Button>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
          </div>
        )}
      </section>

      <section className="surface space-y-3 p-4">
        <h3 className="text-base">Daily snapshots</h3>
        <p className="text-sm">
          Saved in this browser on the first visit each day. The newest three are kept, without photos.
        </p>
        <ul className="space-y-2">
          {snapshots.map((snapshot) => (
            <li key={snapshot.date} className="flex flex-wrap items-center gap-3 border-b border-line-soft pb-2">
              <span className="flex-1 text-sm text-strong">
                {formatDate(snapshot.createdAt)} · {snapshot.data.jobLogs.length} job logs
              </span>
              <ConfirmButton confirmLabel="Replace current data?" onConfirm={() => restore(snapshot.data, 'Snapshot restored.')}>
                Restore
              </ConfirmButton>
            </li>
          ))}
          {!snapshots.length && <li className="text-sm text-muted">No snapshot yet.</li>}
        </ul>
        <Button variant="ghost" onClick={snapshotNow}>
          Save snapshot now
        </Button>
      </section>
    </div>
  )
}
