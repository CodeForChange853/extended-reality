import { useEffect, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import JobTable from '../components/JobTable.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import ConfirmButton from '../components/ui/ConfirmButton.jsx'
import Field, { INPUT } from '../components/ui/Field.jsx'
import { formatClock } from '../lib/format.js'
import { resizeImage } from '../lib/image.js'
import { activeJobFor, cancelJob, completeJob, startJob } from '../lib/records.js'
import { updateData, useData } from '../lib/store.js'

function useElapsed(startedAt) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [startedAt])

  return (now - new Date(startedAt).getTime()) / 1000
}

function Timer({ startedAt }) {
  const seconds = useElapsed(startedAt)
  return (
    <p role="timer" className="text-center font-mono text-4xl tracking-wider text-strong">
      {formatClock(seconds)}
    </p>
  )
}

function StartForm({ userId, onError }) {
  const { assets } = useData()
  const [assetId, setAssetId] = useState('')

  const start = (event) => {
    event.preventDefault()
    onError(() => updateData((data) => startJob(data, userId, assetId)))
  }

  return (
    <form onSubmit={start} className="space-y-4">
      <Field label="Equipment">
        <select required value={assetId} onChange={(e) => setAssetId(e.target.value)} className={INPUT}>
          <option value="">Choose equipment…</option>
          {assets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.name} ({asset.tag})
            </option>
          ))}
        </select>
      </Field>
      <Button type="submit" className="w-full">
        Start job timer
      </Button>
    </form>
  )
}

function JobForm({ userId, job, onError, onSaved }) {
  const { assets, manuals } = useData()
  const asset = assets.find((item) => item.id === job.assetId)
  const manual = manuals.find((item) => item.assetId === job.assetId)
  const [form, setForm] = useState({
    stepsTotal: manual?.steps.length ?? 1,
    mistakes: 0,
    firstVisitFix: true,
    notes: '',
    photo: null,
    consent: false,
  })
  const [processing, setProcessing] = useState(false)
  const set = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const addPhoto = async (event) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    setProcessing(true)
    onError(null)
    try {
      set('photo', await resizeImage(file))
    } catch (error) {
      onError(error.message)
    }
    setProcessing(false)
    input.value = ''
  }

  const submit = (event) => {
    event.preventDefault()
    onError(() => {
      updateData((data) => completeJob(data, userId, form))
      onSaved()
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="rounded-xl bg-accent-soft p-3">
        <p className="text-center font-cond font-semibold tracking-wide text-strong uppercase">
          {asset?.name ?? 'Removed equipment'}
        </p>
        <Timer startedAt={job.startedAt} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Checklist steps">
          <input type="number" min="1" max="100" required value={form.stepsTotal} onChange={(e) => set('stepsTotal', e.target.value)} className={INPUT} />
        </Field>
        <Field label="Mistakes or rework">
          <input type="number" min="0" max={form.stepsTotal} required value={form.mistakes} onChange={(e) => set('mistakes', e.target.value)} className={INPUT} />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-strong">
        <input type="checkbox" checked={form.firstVisitFix} onChange={(e) => set('firstVisitFix', e.target.checked)} className="size-4 accent-accent" />
        Fixed on the first visit
      </label>

      <Field label="Notes">
        <textarea rows="2" maxLength="1000" value={form.notes} onChange={(e) => set('notes', e.target.value)} className={INPUT} placeholder="What did you find and do?" />
      </Field>

      <Field label="Photo (optional)">
        <input type="file" accept="image/*" capture="environment" onChange={addPhoto} className="w-full text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-[1.5px] file:border-line file:bg-card file:px-3 file:py-2 file:font-semibold file:text-strong" />
      </Field>
      {processing && <p className="text-sm text-muted">Preparing photo…</p>}
      {form.photo && (
        <div className="flex items-end gap-3">
          <img src={form.photo} alt="Selected job photo" className="h-24 rounded-lg border-[1.5px] border-line" />
          <Button variant="ghost" onClick={() => set('photo', null)}>
            Remove photo
          </Button>
        </div>
      )}

      {/* Stays at the foot of the card, so consent and submit are never scrolled away */}
      <div className="sticky -bottom-4 -mb-4 space-y-2 border-t border-line-soft bg-card py-3">
        <label className="flex gap-2 rounded-xl border-[1.5px] border-line p-2.5 text-[13px] leading-snug text-strong">
          <input type="checkbox" required checked={form.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-accent" />
          <span>
            <strong>Privacy consent for photos.</strong> I confirm that people shown in any photo
            agreed to it, and that no personal or confidential information is visible.
          </span>
        </label>

        <div className="flex gap-2">
          <ConfirmButton confirmLabel="Discard job?" onConfirm={() => onError(() => updateData((data) => cancelJob(data, userId)))}>
            Discard
          </ConfirmButton>
          <Button type="submit" className="flex-1" disabled={!form.consent || processing}>
            Submit job log
          </Button>
        </div>
      </div>
    </form>
  )
}

export default function TaskLog() {
  const { user } = useOutletContext()
  const data = useData()
  const notice = useLocation().state?.notice
  const [message, setMessage] = useState(notice ? { type: 'success', text: notice } : null)
  const isTechnician = user.role === 'technician'
  const job = activeJobFor(data, user.id)
  const logs = data.jobLogs
    .filter((log) => !isTechnician || log.userId === user.id)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))

  /** Pass a message to show it, null to clear, or a function to run and report its failure. */
  const report = (input) => {
    if (typeof input !== 'function') return setMessage(input && { type: 'error', text: input })
    try {
      setMessage(null)
      input()
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full ${isTechnician ? 'lg:grid-cols-[400px_minmax(0,1fr)]' : ''}`}>
      {isTechnician && (
        <Card title={job ? 'Job in progress' : 'New job'} bodyClassName="overflow-auto">
          {message && (
            <p
              role={message.type === 'error' ? 'alert' : 'status'}
              className={`mb-3 rounded-lg p-3 text-sm ${
                message.type === 'error' ? 'bg-danger-soft text-danger-ink' : 'bg-success-soft text-success-ink'
              }`}
            >
              {message.text}
            </p>
          )}
          {job ? (
            <JobForm
              key={job.startedAt}
              userId={user.id}
              job={job}
              onError={report}
              onSaved={() => setMessage({ type: 'success', text: 'Job saved. The dashboard is updated.' })}
            />
          ) : (
            <StartForm userId={user.id} onError={report} />
          )}
        </Card>
      )}
      <Card title={isTechnician ? 'My job history' : 'All job history'} bodyClassName="overflow-auto">
        <JobTable logs={logs} data={data} showTechnician={!isTechnician} />
      </Card>
    </div>
  )
}
