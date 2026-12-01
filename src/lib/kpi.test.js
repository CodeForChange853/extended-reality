import { describe, expect, it } from 'vitest'
import { formatClock, formatDuration, formatPercent } from './format.js'
import { summarize, usageCounts } from './kpi.js'

const log = (stepsTotal, mistakes, durationSec, firstVisitFix) => ({
  stepsTotal,
  mistakes,
  durationSec,
  firstVisitFix,
})

describe('key figures', () => {
  it('computes accuracy, average time and first-visit fix rate', () => {
    const result = summarize([log(5, 0, 600, true), log(5, 2, 1200, false)])
    expect(result).toEqual({ count: 2, accuracy: 0.8, avgDurationSec: 900, fixRate: 0.5 })
  })

  it('weights accuracy by the number of steps', () => {
    expect(summarize([log(1, 1, 60, true), log(9, 0, 60, true)]).accuracy).toBe(0.9)
  })

  it('never counts more mistakes than steps', () => {
    expect(summarize([log(4, 99, 60, false)]).accuracy).toBe(0)
  })

  it('reports nothing to measure as null', () => {
    expect(summarize([])).toEqual({ count: 0, accuracy: null, avgDurationSec: null, fixRate: null })
  })

  it('counts usage', () => {
    const usage = usageCounts({
      events: [{ type: 'guide_opened' }, { type: 'guide_opened' }, { type: 'call_started' }],
      trainingAttempts: [{ correct: 3, wrong: 1 }],
      benchRuns: [{ correct: 12, wrong: 3 }],
    })
    expect(usage).toEqual({
      guidesOpened: 2,
      guidesCompleted: 0,
      expertCalls: 1,
      vrAttempts: 1,
      vrAccuracy: 0.75,
      benchRuns: 1,
      benchAccuracy: 0.8,
    })
  })

  it('counts no bench runs for data saved before the bench existed', () => {
    const usage = usageCounts({ events: [], trainingAttempts: [] })
    expect(usage).toMatchObject({ benchRuns: 0, benchAccuracy: null })
  })
})

describe('formatting', () => {
  it('formats durations, timers and percentages', () => {
    expect(formatDuration(45)).toBe('45s')
    expect(formatDuration(2175)).toBe('36m')
    expect(formatDuration(3900)).toBe('1h 5m')
    expect(formatDuration(null)).toBe('—')
    expect(formatClock(3725)).toBe('01:02:05')
    expect(formatPercent(0.666)).toBe('67%')
    expect(formatPercent(null)).toBe('—')
  })
})
