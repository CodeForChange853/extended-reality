import { useEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import EquipmentStage from '../components/EquipmentStage.jsx'
import OfflineBadge from '../components/OfflineBadge.jsx'
import StepList from '../components/StepList.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Field, { INPUT } from '../components/ui/Field.jsx'
import { useCamera } from '../hooks/useCamera.js'
import { useStatus } from '../hooks/useStatus.js'
import { activeJobFor, finishGuide, logEvent, startJob } from '../lib/records.js'
import { updateData, useData } from '../lib/store.js'

const SOURCES = [
  { id: 'camera', label: 'Live camera' },
  { id: 'sample', label: 'Sample equipment view' },
]

/** Usage records must never interrupt a repair, so a full store is ignored here. */
function record(change) {
  try {
    updateData(change)
  } catch (error) {
    console.warn(error.message)
  }
}

function SourceStatus({ source, camera }) {
  if (source === 'sample') return 'Sample equipment view'
  if (camera.status === 'live') return 'Live camera'
  if (camera.status === 'error') return 'Camera unavailable · showing sample'
  return 'Starting camera · allow access'
}

function GuideSession({ manual, asset, source, onSource }) {
  const { user } = useOutletContext()
  const data = useData()
  const navigate = useNavigate()
  const camera = useCamera(source === 'camera')
  const [stepIndex, setStepIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const [error, setError] = useState('')
  const startedAt = useRef(new Date())
  const opened = useRef(false)

  const steps = manual.steps
  const index = Math.min(stepIndex, steps.length - 1)
  const step = steps[index]
  const isLast = index === steps.length - 1
  const isTechnician = user.role === 'technician'
  const job = activeJobFor(data, user.id)

  useStatus('Guide progress', finished ? steps.length : index, steps.length)

  useEffect(() => {
    if (opened.current) return
    opened.current = true
    record((current) => logEvent(current, 'guide_opened', user.id, manual.id))
  }, [manual.id, user.id])

  const goTo = (next) => {
    setFinished(false)
    setStepIndex(next)
  }

  const selectPart = (partId) => {
    const match = steps.findIndex((item) => item.partId === partId)
    if (match >= 0) goTo(match)
  }

  const finish = () => {
    if (!isTechnician) {
      record((current) => logEvent(current, 'guide_completed', user.id, manual.id))
      setFinished(true)
      return
    }
    try {
      updateData((current) => finishGuide(current, user.id, manual.id, startedAt.current))
      const running = job && job.assetId !== asset.id
      navigate('/task-log', {
        state: {
          notice: running
            ? 'Guide finished. A job on other equipment is still running: submit or discard it first.'
            : 'Guide finished. Check the details and submit the job log.',
        },
      })
    } catch (problem) {
      setError(problem.message)
    }
  }

  const beginTimer = () => {
    try {
      setError('')
      updateData((current) => startJob(current, user.id, asset.id, startedAt.current))
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <>
      <EquipmentStage
        className="min-h-[40rem] max-lg:!aspect-auto lg:min-h-0"
        visual={asset.visual}
        activeId={finished ? null : step.partId}
        onSelect={selectPart}
        stream={camera.stream}
        reticle
        defaultLabels={false}
        viewClassName="top-14 bottom-40"
        toolbarClassName="top-2"
      >
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-start gap-2">
          <p className="surface flex items-center gap-2 !rounded-full px-3 py-1 text-[13px] font-semibold text-navy">
            <span className={`size-2.5 rounded-full ${camera.stream ? 'animate-pulse bg-danger' : 'bg-faint'}`} />
            <SourceStatus source={source} camera={camera} />
          </p>
          <section aria-live="polite" className="surface pointer-events-auto w-full !bg-card/95 p-4">
            {finished ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="flex-1 font-cond text-xl font-bold tracking-wide text-success uppercase">
                  Guide complete
                </p>
                <Button onClick={() => goTo(0)}>Start again</Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="min-w-60 flex-1">
                  <h2 className="text-lg">
                    <span className="text-accent-deep">
                      Step {index + 1} of {steps.length}
                    </span>{' '}
                    · {step.title}
                  </h2>
                  <p className="mt-1 text-navy">{step.instruction}</p>
                  {!step.partId && <p className="text-sm text-muted">No highlighted part for this step.</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" disabled={index === 0} onClick={() => goTo(index - 1)}>
                    Back
                  </Button>
                  <Button className="min-w-36" onClick={() => (isLast ? finish() : goTo(index + 1))}>
                    {isLast ? 'Finish' : 'Next step'}
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </EquipmentStage>

      <Card title={asset.name} bodyClassName="space-y-4 overflow-auto">
        <div>
          <div role="group" aria-label="View source" className="grid grid-cols-2 gap-1 rounded-xl bg-bg-deep p-1">
            {SOURCES.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={source === option.id}
                onClick={() => onSource(option.id)}
                className={`rounded-lg px-2 py-2 text-sm leading-tight font-semibold ${
                  source === option.id ? 'bg-card text-accent-deep shadow-card' : 'text-navy'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {camera.status === 'error' && (
            <div role="alert" className="mt-2 rounded-lg bg-danger-soft p-3 text-sm text-[#8f2f22]">
              <p>{camera.error}</p>
              <Button variant="ghost" className="mt-2" onClick={camera.retry}>
                Retry camera
              </Button>
            </div>
          )}
        </div>

        <OfflineBadge />

        {isTechnician && (
          <div className="rounded-xl border-[1.5px] border-line p-3 text-sm">
            {job ? (
              <p className="text-navy">
                {job.assetId === asset.id
                  ? 'Job timer is running. Finish the guide to log it.'
                  : 'A job on other equipment is already running.'}
              </p>
            ) : (
              <Button variant="ghost" className="w-full" onClick={beginTimer}>
                Start job timer
              </Button>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <p className="rounded-lg bg-danger-soft p-3 text-sm text-navy">
          <strong>Safety: </strong>
          {manual.safety || 'Follow campus safety rules before starting.'}
        </p>

        <StepList steps={steps} current={finished ? steps.length : index} onSelect={goTo} />
      </Card>
    </>
  )
}

export default function ArGuide() {
  const { manuals, assets } = useData()
  const [params, setParams] = useSearchParams()
  // Kept here so changing guides does not forget the chosen view
  const [source, setSource] = useState('camera')

  const usable = manuals.filter((item) => assets.some((asset) => asset.id === item.assetId))
  const manual = usable.find((item) => item.id === params.get('guide')) ?? usable[0]
  const asset = assets.find((item) => item.id === manual?.assetId)

  if (!manual) {
    return (
      <Card title="No repair guides" className="h-full">
        <p>An administrator needs to add equipment and a manual.</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-2 lg:h-full">
      <Field label={<span className="sr-only">Repair guide</span>} className="max-w-md">
        <select
          value={manual.id}
          onChange={(event) => setParams({ guide: event.target.value }, { replace: true })}
          className={INPUT}
        >
          {usable.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <GuideSession key={manual.id} manual={manual} asset={asset} source={source} onSource={setSource} />
      </div>
    </div>
  )
}
