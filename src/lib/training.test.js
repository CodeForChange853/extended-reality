import { describe, expect, it } from 'vitest'
import { createSeed } from '../data/seed.js'
import { TRAINING_PARTS, TRAINING_STEPS } from '../data/training.js'
import { saveTrainingAttempt } from './records.js'
import { isComplete, newRun, pickPart, runAccuracy } from './training.js'

const order = TRAINING_STEPS.map((step) => step.partId)
const play = (picks, run = newRun()) => picks.reduce((state, id) => pickPart(state, id, 1000), run)

describe('training run', () => {
  it('uses only parts that exist, each once', () => {
    for (const partId of order) expect(TRAINING_PARTS).toHaveProperty(partId)
    expect(new Set(order).size).toBe(order.length)
  })

  it('scores a full run with one wrong click', () => {
    const run = play(['gpu', ...order])
    expect(isComplete(run)).toBe(true)
    expect(run).toMatchObject({ correct: 5, wrong: 1, finishedAt: 1000 })
    expect(runAccuracy(run)).toBeCloseTo(5 / 6)
  })

  it('counts a correct part picked too early as a mistake', () => {
    const run = play(['power'])
    expect(run).toMatchObject({ step: 0, correct: 0, wrong: 1 })
    expect(run.feedback.ok).toBe(false)
  })

  it('ignores finished parts, unknown parts and clicks after the end', () => {
    const afterFirst = play([order[0]])
    expect(play([order[0], 'nothing'], afterFirst)).toBe(afterFirst)
    const full = play(order)
    expect(play(['gpu'], full)).toBe(full)
  })

  it('has no score before the first click', () => {
    expect(runAccuracy(newRun())).toBeNull()
  })
})

describe('saved attempts', () => {
  const seed = createSeed()

  it('stores the score and time', () => {
    const data = saveTrainingAttempt(seed, 'u-tech', { correct: 5, wrong: 1, durationSec: 42.4 })
    expect(data.trainingAttempts.at(-1)).toMatchObject({
      userId: 'u-tech',
      correct: 5,
      wrong: 1,
      durationSec: 42,
    })
  })

  it('rejects impossible scores', () => {
    for (const bad of [{ correct: 0, wrong: 0 }, { correct: -1, wrong: 2 }, { correct: 1.5, wrong: 0 }]) {
      expect(() => saveTrainingAttempt(seed, 'u-tech', { durationSec: 1, ...bad })).toThrow()
    }
  })
})
