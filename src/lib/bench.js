/** Rules for a Repair Bench run. A run is immutable: each move returns a new one. */
import { BENCH_JOBS } from '../data/bench.js'

const HINT_AFTER = 2

export const newRun = (jobId) => ({
  jobId,
  step: 0,
  correct: 0,
  wrong: 0,
  misses: 0,
  startedAt: null,
  finishedAt: null,
  feedback: null,
})

export const isComplete = (run) => run.step >= BENCH_JOBS[run.jobId].steps.length

export const doneSteps = (run) =>
  new Set(BENCH_JOBS[run.jobId].steps.slice(0, run.step).map((step) => step.id))

/** Where every part is now, as { partId: zoneId }. */
export function locations(run) {
  const job = BENCH_JOBS[run.jobId]
  const at = Object.fromEntries(Object.entries(job.parts).map(([id, part]) => [id, part.start]))
  for (const step of job.steps.slice(0, run.step)) {
    if (job.parts[step.item]) at[step.item] = step.target
  }
  return at
}

const resolve = (value, at) => (typeof value === 'function' ? value(at) : value)

/** The places something can be dropped right now. */
export function zonesFor(run) {
  const at = locations(run)
  return Object.entries(BENCH_JOBS[run.jobId].zones)
    .filter(([, zone]) => !zone.when || zone.when(at))
    .map(([id, zone]) => ({
      id,
      name: resolve(zone.name, at),
      spots: resolve(zone.spots, at),
      radius: zone.radius,
      sweep: zone.sweep,
      up: zone.up,
      press: Boolean(zone.press),
      icon: zone.icon ?? 'power',
    }))
}

/** The parts that can be picked up right now, with where each one is. */
export function partsFor(run) {
  const at = locations(run)
  return Object.entries(BENCH_JOBS[run.jobId].parts)
    .filter(([, part]) => !part.hidden?.(at))
    .map(([id, part]) => ({ id, name: part.name, position: part.poses[at[id]].position }))
}

/**
 * Put `item` on `target`. Moves that mean nothing (a part put back where it was, a tool
 * returned to the tray, anything after the job is done) leave the run unchanged.
 */
export function tryMove(run, item, target, now = Date.now()) {
  const job = BENCH_JOBS[run.jobId]
  const zone = job.zones[target]
  const isPart = Object.hasOwn(job.parts, item)
  const isTool = job.tools.includes(item)
  if (isComplete(run) || !zone || !(isPart || isTool || item === 'hand')) return run
  if (isPart && (locations(run)[item] === target || zone.on === item)) return run
  if (isTool && target === 'tray') return run

  const expected = job.steps[run.step]
  const startedAt = run.startedAt ?? now

  if (item !== expected.item || target !== expected.target) {
    let reason = 'Not yet. Read the step again.'
    if (target === expected.target) reason = 'Right place, but not with that.'
    else if (item === expected.item) reason = 'Right choice, wrong place.'
    const misses = run.misses + 1
    return {
      ...run,
      startedAt,
      misses,
      wrong: run.wrong + 1,
      feedback: { ok: false, text: reason, hint: misses >= HINT_AFTER ? expected.hint : null },
    }
  }

  const step = run.step + 1
  return {
    ...run,
    startedAt,
    step,
    misses: 0,
    correct: run.correct + 1,
    finishedAt: step >= job.steps.length ? now : null,
    feedback: { ok: true, text: expected.done, hint: null },
  }
}

/** Three stars for a clean run, two for up to two mistakes, otherwise one. */
export function starsFor(wrong) {
  if (wrong === 0) return 3
  return wrong <= 2 ? 2 : 1
}
