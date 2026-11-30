import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import StepList from '../components/StepList.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import { hasWebGL, Notice, ViewerBoundary } from '../components/viewerSupport.jsx'
import { TRAINING_PARTS, TRAINING_STEPS } from '../data/training.js'
import { useStatus } from '../hooks/useStatus.js'
import { useVrSupport } from '../hooks/useVrSupport.js'
import { formatClock, formatDate, formatDuration, formatPercent } from '../lib/format.js'
import { saveTrainingAttempt } from '../lib/records.js'
import { updateData, useData } from '../lib/store.js'
import { isComplete, newRun, pickPart, runAccuracy } from '../lib/training.js'

const WorkbenchViewer = lazy(() => import('../components/three/WorkbenchViewer.jsx'))
const FLASH_MS = 900

function RunClock({ startedAt, finishedAt }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!startedAt || finishedAt) return undefined
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [startedAt, finishedAt])

  return formatClock(startedAt ? ((finishedAt ?? now) - startedAt) / 1000 : 0)
}

function Score({ label, value, tone = 'text-strong' }) {
  return (
    <div className="surface min-w-20 !rounded-xl px-3 py-1.5 text-center">
      <p className="font-cond text-[11px] font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className={`font-mono text-lg leading-tight ${tone}`}>{value}</p>
    </div>
  )
}

function boardFor(run) {
  const score = `Accuracy ${formatPercent(runAccuracy(run))}  Mistakes ${run.wrong}`
  if (isComplete(run)) {
    return { heading: 'Training complete', body: 'The computer boots.', footer: score, tone: 'good' }
  }
  const step = TRAINING_STEPS[run.step]
  const wrong = run.feedback && !run.feedback.ok
  return {
    heading: `Step ${run.step + 1} of ${TRAINING_STEPS.length}: ${step.title}`,
    body: wrong ? run.feedback.text : step.instruction,
    footer: score,
    tone: wrong ? 'bad' : 'normal',
  }
}

export default function VrTraining() {
  const { user } = useOutletContext()
  const { trainingAttempts, users } = useData()
  const [supported] = useState(hasWebGL)
  const vrSupport = useVrSupport()
  const [run, setRun] = useState(newRun)
  const [stereo, setStereo] = useState(false)
  const [flash, setFlash] = useState(null)
  const [problem, setProblem] = useState('')
  const viewer = useRef(null)
  const stage = useRef(null)
  // Picks can arrive from the 3D scene faster than React re-renders
  const latest = useRef(run)

  const complete = isComplete(run)
  const step = TRAINING_STEPS[run.step]
  useStatus('Training progress', run.step, TRAINING_STEPS.length)

  useEffect(() => {
    if (!flash) return undefined
    const timer = setTimeout(() => setFlash(null), FLASH_MS)
    return () => clearTimeout(timer)
  }, [flash])

  const pick = (partId) => {
    const previous = latest.current
    const next = pickPart(previous, partId)
    if (next === previous) return
    latest.current = next
    setRun(next)
    setFlash(next.feedback.ok ? null : { partId, at: Date.now() })
    if (!isComplete(next)) return
    try {
      updateData((data) =>
        saveTrainingAttempt(data, user.id, {
          correct: next.correct,
          wrong: next.wrong,
          durationSec: (next.finishedAt - next.startedAt) / 1000,
        }),
      )
    } catch (error) {
      setProblem(`The score was not saved. ${error.message}`)
    }
  }

  const restart = () => {
    latest.current = newRun()
    setRun(latest.current)
    setFlash(null)
    setProblem('')
  }

  const enterVR = async () => {
    setProblem('')
    try {
      await viewer.current.enterVR()
    } catch (error) {
      setProblem(`VR could not start. ${error.message}`)
    }
  }

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else stage.current.requestFullscreen?.().catch(() => setProblem('Fullscreen is not available.'))
  }

  const attempts = trainingAttempts
    .filter((attempt) => user.role !== 'technician' || attempt.userId === user.id)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <div ref={stage} className="panel relative min-h-[34rem] overflow-hidden !bg-bg lg:min-h-0">
        <div className={`absolute inset-x-0 ${stereo ? 'inset-y-0' : 'top-16 bottom-36'}`}>
          {supported ? (
            <ViewerBoundary>
              <Suspense fallback={<Notice>Setting up the workbench…</Notice>}>
                <WorkbenchViewer
                  apiRef={viewer}
                  done={run.done}
                  wrongPart={flash?.partId ?? null}
                  onPick={pick}
                  board={boardFor(run)}
                  stereo={stereo}
                />
              </Suspense>
            </ViewerBoundary>
          ) : (
            <Notice>This browser cannot show 3D. Use the part list to practise.</Notice>
          )}
        </div>

        {stereo && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-black"
          />
        )}

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          {!stereo && (
            <div className="flex gap-2">
              <Score label="Accuracy" value={formatPercent(runAccuracy(run))} tone="text-accent-deep" />
              <Score label="Correct" value={run.correct} tone="text-success" />
              <Score label="Mistakes" value={run.wrong} tone={run.wrong ? 'text-danger' : 'text-strong'} />
              <Score label="Time" value={<RunClock startedAt={run.startedAt} finishedAt={run.finishedAt} />} />
            </div>
          )}
          <div className="pointer-events-auto ml-auto flex flex-wrap justify-end gap-2">
            <Button variant={stereo ? 'primary' : 'ghost'} aria-pressed={stereo} onClick={() => setStereo((v) => !v)}>
              {stereo ? 'Exit split-screen' : 'Split-screen VR'}
            </Button>
            <Button variant="ghost" onClick={fullscreen}>
              Fullscreen
            </Button>
            <Button
              disabled={vrSupport !== 'supported' || !supported}
              onClick={enterVR}
              title={vrSupport === 'supported' ? 'Start on your headset' : 'No VR headset detected'}
            >
              Enter VR
            </Button>
          </div>
        </div>

        {!stereo && (
          <section aria-live="polite" className="surface absolute inset-x-3 bottom-3 min-h-30 p-4">
            {complete ? (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1">
                  <h2 className="text-xl text-success">Training complete</h2>
                  <p className="text-strong">
                    Accuracy {formatPercent(runAccuracy(run))}: {run.correct} correct, {run.wrong}{' '}
                    {run.wrong === 1 ? 'mistake' : 'mistakes'}. Score saved.
                  </p>
                </div>
                <Button onClick={restart}>Try again</Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-60 flex-1">
                  <h2 className="text-lg">
                    <span className="text-accent-deep">
                      Step {run.step + 1} of {TRAINING_STEPS.length}
                    </span>{' '}
                    · {step.title}
                  </h2>
                  <p className="text-strong">{step.instruction}</p>
                  <p className={`min-h-5 text-sm font-semibold ${run.feedback?.ok ? 'text-success' : 'text-danger'}`}>
                    {run.feedback?.text}
                  </p>
                </div>
                <Button variant="ghost" disabled={!run.startedAt} onClick={restart}>
                  Restart
                </Button>
              </div>
            )}
          </section>
        )}
      </div>

      <Card title="PC will not boot" bodyClassName="space-y-4 overflow-auto">
        <p className="text-sm">
          Click the glowing marker on the part that each step calls for. Point at a marker to see its
          name.
        </p>
        {problem && (
          <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger-ink">
            {problem}
          </p>
        )}
        <StepList steps={TRAINING_STEPS.map((item) => ({ id: item.partId, title: item.title }))} current={run.step} />

        <p className="rounded-lg bg-bg-deep p-3 text-[13px] text-strong">
          {vrSupport === 'supported'
            ? 'VR headset support detected. Press Enter VR and point with a controller.'
            : 'No VR headset detected. Split-screen VR previews the two-eye view on this screen.'}
        </p>

        <details>
          <summary className="cursor-pointer font-semibold text-strong">Part list (keyboard)</summary>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {Object.entries(TRAINING_PARTS).map(([id, part]) => (
              <Button
                key={id}
                variant="ghost"
                className="!text-[13px] leading-tight"
                disabled={complete || run.done.includes(id)}
                onClick={() => pick(id)}
              >
                {part.name}
              </Button>
            ))}
          </div>
        </details>

        <section>
          <h3 className="mb-1 text-base">
            {user.role === 'technician' ? 'My recent attempts' : 'Recent attempts'}
          </h3>
          <ul className="divide-y divide-line-soft text-sm">
            {attempts.map((attempt) => (
              <li key={attempt.id} className="flex items-center justify-between gap-2 py-1.5">
                <span>
                  {formatDate(attempt.createdAt)}
                  {user.role !== 'technician' &&
                    ` · ${users.find((item) => item.id === attempt.userId)?.name ?? 'Removed'}`}
                  {attempt.durationSec != null && ` · ${formatDuration(attempt.durationSec)}`}
                </span>
                <span className="font-mono font-medium text-strong">{formatPercent(runAccuracy(attempt))}</span>
              </li>
            ))}
            {!attempts.length && <li className="py-1.5 text-muted">No attempts yet.</li>}
          </ul>
        </section>
      </Card>
    </div>
  )
}
