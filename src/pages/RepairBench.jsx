import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import Celebration from '../components/bench/Celebration.jsx'
import Markers from '../components/bench/Markers.jsx'
import { RunClock, Score } from '../components/RunStats.jsx'
import StepList from '../components/StepList.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'
import { hasWebGL, Notice, ViewerBoundary } from '../components/viewerSupport.jsx'
import { BENCH_JOBS, BENCH_TOOLS } from '../data/bench.js'
import { useStatus } from '../hooks/useStatus.js'
import { isComplete, doneSteps, locations, newRun, partsFor, starsFor, tryMove, zonesFor } from '../lib/bench.js'
import { formatDate, formatDuration } from '../lib/format.js'
import { saveBenchRun } from '../lib/records.js'
import { playSound } from '../lib/sound.js'
import { updateData, useData } from '../lib/store.js'

const BenchViewer = lazy(() => import('../components/three/BenchViewer.jsx'))
const FLASH_MS = 900
// A pointer that moves less than this is a click, not a drag
const DRAG_PIXELS = 6

/** A wrongly used tool flying back to its place in the rack. */
function FlyBack({ item, from, to, onDone }) {
  const chip = useRef(null)
  useLayoutEffect(() => {
    const at = ({ x, y }, scale) => ({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})` })
    const flight = chip.current.animate([at(from, 1.2), at(to, 0.7)], {
      duration: 450,
      easing: 'cubic-bezier(0.5, -0.4, 0.4, 1)',
      fill: 'forwards',
    })
    flight.onfinish = onDone
    return () => flight.cancel()
  }, [])

  return (
    <span ref={chip} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50 grid size-12 place-items-center rounded-full bg-danger text-bg">
      <Icon name={BENCH_TOOLS[item].icon} className="size-7" />
    </span>
  )
}

export default function RepairBench() {
  const { user } = useOutletContext()
  const { benchRuns = [], users } = useData()
  const [supported] = useState(hasWebGL)
  // The front page can ask for a particular job
  const requested = useLocation().state?.job
  const [jobId, setJobId] = useState(() => (Object.hasOwn(BENCH_JOBS, requested ?? '') ? requested : 'pc'))
  const [attempt, setAttempt] = useState(0)
  const [run, setRun] = useState(() => newRun(jobId))
  const [selected, setSelected] = useState(null)
  const [drag, setDrag] = useState(null)
  const [flash, setFlash] = useState(null)
  const [action, setAction] = useState(null)
  const [bounce, setBounce] = useState(null)
  const [problem, setProblem] = useState('')
  // Moves can arrive faster than React re-renders
  const latest = useRef(run)
  const pointer = useRef({ x: 0, y: 0 })
  const chip = useRef(null)
  const layer = useRef(null)
  const rack = useRef(null)
  const skipClick = useRef(false)
  const stopDrag = useRef(null)

  const job = BENCH_JOBS[jobId]
  const complete = isComplete(run)
  const step = job.steps[run.step]
  const holding = drag?.item ?? selected
  const zones = zonesFor(run)
  const parts = complete ? [] : partsFor(run)
  const anchors = [
    ...parts.map((part) => ({ key: `part:${part.id}`, position: part.position })),
    ...zones.flatMap((zone) => zone.spots.map((position, i) => ({ key: `zone:${zone.id}:${i}`, position }))),
  ]
  useStatus('Repair progress', run.step, job.steps.length)

  useEffect(() => {
    if (!flash) return undefined
    const timer = setTimeout(() => setFlash(null), FLASH_MS)
    return () => clearTimeout(timer)
  }, [flash])

  useEffect(() => () => stopDrag.current?.(), [])

  const restart = (nextJob = jobId) => {
    stopDrag.current?.()
    latest.current = newRun(nextJob)
    setJobId(nextJob)
    setRun(latest.current)
    setAttempt((n) => n + 1)
    setSelected(null)
    setDrag(null)
    setFlash(null)
    setAction(null)
    setBounce(null)
    setProblem('')
  }

  const move = (item, target, point) => {
    const previous = latest.current
    const next = tryMove(previous, item, target)
    if (next === previous) return
    latest.current = next
    setRun(next)

    const isTool = Boolean(BENCH_TOOLS[item])
    if (next.feedback.ok) {
      setFlash(null)
      if (isTool) {
        const { spots, sweep, up } = zonesFor(previous).find((zone) => zone.id === target)
        setAction({ id: next.step, item, spots, sweep, up })
      }
      let sound = 'place'
      if (isTool) sound = item
      else if (item === 'hand') sound = 'click'
      playSound(sound)
    } else {
      playSound('wrong')
      setFlash({ item, target, at: Date.now() })
      const slot = isTool && rack.current.querySelector(`[data-tool="${item}"]`)?.getBoundingClientRect()
      if (slot && point) {
        setBounce({ item, from: point, to: { x: slot.x + slot.width / 2, y: slot.y + slot.height / 2 }, key: Date.now() })
      }
    }

    if (!isComplete(next)) return
    // The equipment comes to life, then the fanfare, then one note per star as it appears
    playSound(BENCH_JOBS[next.jobId].sound, 0.15)
    playSound('success', 0.65)
    for (let star = 1; star <= starsFor(next.wrong); star++) playSound(`star${star}`, 1.38 + star * 0.28)
    try {
      updateData((data) =>
        saveBenchRun(data, user.id, {
          jobId: next.jobId,
          correct: next.correct,
          wrong: next.wrong,
          durationSec: (next.finishedAt - next.startedAt) / 1000,
        }),
      )
    } catch (error) {
      setProblem(`The score was not saved. ${error.message}`)
    }
  }

  /** The drop place nearest to a screen point, if one is close enough. */
  const zoneAt = (x, y) => {
    let best = null
    for (const marker of layer.current?.querySelectorAll('[data-zone]') ?? []) {
      const box = marker.getBoundingClientRect()
      const share = Math.hypot(x - box.x - box.width / 2, y - box.y - box.height / 2) / Number(marker.dataset.radius)
      if (share <= 1 && (!best || share < best.share)) best = { id: marker.dataset.zone, share }
    }
    return best?.id ?? null
  }

  const press = (item) => (event) => {
    if (event.button !== 0 || isComplete(latest.current)) return
    stopDrag.current?.()
    const { pointerId, clientX: startX, clientY: startY } = event
    let dragging = false

    const onMove = (e) => {
      if (e.pointerId !== pointerId) return
      if (!dragging) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_PIXELS) return
        dragging = true
        playSound('pick')
      }
      pointer.current = { x: e.clientX, y: e.clientY }
      if (chip.current) chip.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      const over = zoneAt(e.clientX, e.clientY)
      setDrag((current) => (current?.item === item && current.over === over ? current : { item, over }))
    }
    const onEnd = (e) => {
      if (e.pointerId !== pointerId) return
      stop()
      if (!dragging) return
      // The browser may follow a drag with a click on the same control
      skipClick.current = true
      setTimeout(() => (skipClick.current = false))
      setDrag(null)
      setSelected(null)
      if (e.type === 'pointerup') move(item, zoneAt(e.clientX, e.clientY), { x: e.clientX, y: e.clientY })
    }
    const stop = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      stopDrag.current = null
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    stopDrag.current = stop
  }

  // Without dragging: click a tool or part, then click where it goes
  const toggle = (item) => {
    if (skipClick.current) return
    if (selected !== item) playSound('pick')
    setSelected(selected === item ? null : item)
  }
  const placeOn = (zone) => {
    if (skipClick.current) return
    const item = selected ?? (zone.press ? 'hand' : null)
    if (!item) return
    setSelected(null)
    move(item, zone.id)
  }

  const results = benchRuns
    .filter((item) => user.role !== 'technician' || item.userId === user.id)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)

  return (
    <div
      className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]"
      onKeyDown={(event) => event.key === 'Escape' && setSelected(null)}
    >
      {/* Fixed-height rows above and below keep the 3D view from resizing mid-repair */}
      <div className="panel relative flex min-h-[36rem] flex-col gap-1 overflow-hidden !bg-bg p-3 select-none lg:min-h-0">
        <section aria-live="polite" className="surface flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 max-lg:min-h-44 lg:h-28">
          <div className="min-w-60 flex-1">
            {complete ? (
              <>
                <h2 className="text-xl text-success">Job complete</h2>
                <p className="text-strong">{job.finale}</p>
              </>
            ) : (
              <>
                <h2 className="text-lg">
                  <span className="text-accent-deep">
                    Step {run.step + 1} of {job.steps.length}
                  </span>{' '}
                  · {step.title}
                </h2>
                <p className="leading-snug text-strong">{step.instruction}</p>
                <p className={`min-h-5 text-sm leading-snug font-semibold ${run.feedback?.ok ? 'text-success' : 'text-danger'}`}>
                  {run.feedback?.text}
                  {run.feedback?.hint && <span className="text-accent-deep"> Hint: {run.feedback.hint}</span>}
                </p>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Score label="Correct" value={run.correct} tone="text-success" />
            <Score label="Mistakes" value={run.wrong} tone={run.wrong ? 'text-danger' : 'text-strong'} />
            <Score label="Time" value={<RunClock startedAt={run.startedAt} finishedAt={run.finishedAt} />} />
            <Button variant="ghost" disabled={!run.startedAt || complete} onClick={() => restart()}>
              Restart
            </Button>
          </div>
        </section>

        <div className="relative min-h-0 flex-1">
          {supported ? (
            <ViewerBoundary>
              <Suspense fallback={<Notice>Setting up the repair bench…</Notice>}>
                <BenchViewer
                  jobId={jobId}
                  key={jobId}
                  sceneKey={attempt}
                  anchors={anchors}
                  layer={layer}
                  heldTool={drag && BENCH_TOOLS[drag.item] ? drag.item : null}
                  held={drag && job.parts[drag.item] ? drag.item : null}
                  pointer={pointer}
                  done={doneSteps(run)}
                  at={locations(run)}
                  flash={flash}
                  action={action}
                />
              </Suspense>
              <Markers
                ref={layer}
                parts={parts}
                zones={complete ? [] : zones}
                holding={holding}
                over={drag ? drag.over : undefined}
                flash={flash}
                onPress={press}
                onPart={toggle}
                onZone={placeOn}
              />
            </ViewerBoundary>
          ) : (
            <Notice>This browser cannot show 3D, which the repair bench needs. Try the VR Lab part list.</Notice>
          )}
        </div>

        <div
          ref={rack}
          role="group"
          aria-label="Tools"
          className={`surface mx-auto grid w-full max-w-md shrink-0 grid-cols-4 gap-2 p-2 ${complete ? 'invisible' : ''}`}
        >
          {job.tools.map((id) => (
            <button
              key={id}
              type="button"
              data-tool={id}
              aria-pressed={selected === id}
              disabled={!supported}
              onPointerDown={press(id)}
              onClick={() => toggle(id)}
              className={`flex h-14 min-w-0 touch-none flex-col items-center justify-center gap-0.5 rounded-xl border-[1.5px] font-cond text-xs leading-none font-semibold tracking-wide uppercase transition !cursor-grab ${
                selected === id
                  ? 'border-accent bg-accent-soft text-strong shadow-lift'
                  : 'border-line bg-field text-strong-2 hover:-translate-y-0.5 hover:border-accent'
              } ${drag?.item === id ? 'opacity-40' : ''} ${flash?.item === id ? 'animate-shake !border-danger' : ''}`}
            >
              <Icon name={BENCH_TOOLS[id].icon} className="size-7" />
              {BENCH_TOOLS[id].name}
            </button>
          ))}
        </div>

        {complete && <Celebration key={attempt} title={job.finale} run={run} onRestart={() => restart()} />}
      </div>

      <Card title={job.title} bodyClassName="space-y-4 overflow-auto">
        <p className="text-sm">{job.brief}</p>
        {Object.keys(BENCH_JOBS).length > 1 && (
          <div role="group" aria-label="Repair jobs" className="grid grid-cols-3 gap-2">
            {Object.values(BENCH_JOBS).map((item) => (
              <Button
                key={item.id}
                variant={item.id === jobId ? 'primary' : 'ghost'}
                className="!px-1 !text-sm"
                aria-pressed={item.id === jobId}
                onClick={() => restart(item.id)}
              >
                {item.equipment}
              </Button>
            ))}
          </div>
        )}
        <p className="rounded-lg bg-bg-deep p-3 text-[13px] text-strong">
          Drag a tool or a part onto the equipment. You can also click it, then click where it goes.
          Drag empty space to look around.
        </p>
        {problem && (
          <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger-ink">
            {problem}
          </p>
        )}
        <StepList steps={job.steps} current={run.step} />

        <section>
          <h3 className="mb-1 text-base">{user.role === 'technician' ? 'My recent repairs' : 'Recent repairs'}</h3>
          <ul className="divide-y divide-line-soft text-sm">
            {results.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 py-1.5">
                <span>
                  {formatDate(item.createdAt)}
                  {` · ${BENCH_JOBS[item.jobId]?.equipment ?? 'Removed'}`}
                  {user.role !== 'technician' &&
                    ` · ${users.find((person) => person.id === item.userId)?.name ?? 'Removed'}`}
                  {` · ${formatDuration(item.durationSec)}`}
                </span>
                <span className="font-mono text-accent" aria-label={`${starsFor(item.wrong)} of 3 stars`}>
                  {'★'.repeat(starsFor(item.wrong))}
                  <span className="text-faint">{'★'.repeat(3 - starsFor(item.wrong))}</span>
                </span>
              </li>
            ))}
            {!results.length && <li className="py-1.5 text-muted">No repairs yet.</li>}
          </ul>
        </section>
      </Card>

      {drag && (
        <span
          ref={chip}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-50"
          style={{ transform: `translate(${pointer.current.x}px, ${pointer.current.y}px)` }}
        >
          {/* To the left, clear of the 3D tool above the pointer and the zone name below it */}
          <span className="absolute -translate-x-[calc(100%+2.25rem)] -translate-y-1/2 rounded-lg border border-accent bg-black/90 px-3 py-1 font-cond text-sm font-semibold whitespace-nowrap text-white uppercase">
            {BENCH_TOOLS[drag.item]?.name ?? job.parts[drag.item].name}
          </span>
        </span>
      )}
      {bounce && <FlyBack key={bounce.key} {...bounce} onDone={() => setBounce(null)} />}
    </div>
  )
}
