/** Scoring for one training run. A run is immutable: each pick returns a new one. */
import { TRAINING_PARTS, TRAINING_STEPS } from '../data/training.js'

export const newRun = () => ({
  step: 0,
  correct: 0,
  wrong: 0,
  done: [],
  startedAt: null,
  finishedAt: null,
  feedback: null,
})

export const isComplete = (run) => run.step >= TRAINING_STEPS.length

/** Correct picks as a share of all scored picks, or null before the first one. */
export function runAccuracy({ correct, wrong }) {
  const picks = correct + wrong
  return picks ? correct / picks : null
}

/**
 * Apply a click on a part. Parts already dealt with, and clicks after the last step,
 * do not count.
 */
export function pickPart(run, partId, now = Date.now()) {
  const part = TRAINING_PARTS[partId]
  if (!part || isComplete(run) || run.done.includes(partId)) return run
  const expected = TRAINING_STEPS[run.step]
  const startedAt = run.startedAt ?? now

  if (partId !== expected.partId) {
    return {
      ...run,
      startedAt,
      wrong: run.wrong + 1,
      feedback: { ok: false, partId, text: `Not yet: that is the ${part.name.toLowerCase()}.` },
    }
  }

  const step = run.step + 1
  return {
    ...run,
    startedAt,
    step,
    correct: run.correct + 1,
    done: [...run.done, partId],
    finishedAt: step >= TRAINING_STEPS.length ? now : null,
    feedback: { ok: true, partId, text: expected.done },
  }
}
