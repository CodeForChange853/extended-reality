import { describe, expect, it } from 'vitest'
import { BENCH_JOBS, BENCH_TOOLS } from '../data/bench.js'
import { createSeed } from '../data/seed.js'
import { createBackupFile, parseBackup } from './backup.js'
import { doneSteps, isComplete, locations, newRun, partsFor, starsFor, tryMove, zonesFor } from './bench.js'
import { saveBenchRun } from './records.js'

const play = (run, count = Infinity) => {
  for (const step of BENCH_JOBS[run.jobId].steps.slice(run.step, run.step + count)) {
    run = tryMove(run, step.item, step.target, 1000)
  }
  return run
}

describe.each(Object.values(BENCH_JOBS))('bench job $id', (job) => {
  it('only offers tools that exist, on equipment that exists', () => {
    expect(job.tools.every((id) => BENCH_TOOLS[id])).toBe(true)
    expect(createSeed().assets.map((asset) => asset.id)).toContain(job.assetId)
  })

  it('can always be finished with what is on screen', () => {
    let run = newRun(job.id)
    for (const step of job.steps) {
      const zones = zonesFor(run).map((zone) => zone.id)
      expect(zones, `${step.id} target`).toContain(step.target)
      if (job.parts[step.item]) {
        expect(partsFor(run).map((part) => part.id), `${step.id} part`).toContain(step.item)
        expect(job.parts[step.item].poses[step.target], `${step.id} pose`).toBeDefined()
      } else if (step.item !== 'hand') {
        expect(job.tools, `${step.id} tool`).toContain(step.item)
      }
      run = tryMove(run, step.item, step.target, 1000)
      expect(run.step).toBe(job.steps.indexOf(step) + 1)
    }
    expect(isComplete(run)).toBe(true)
    expect(run).toMatchObject({ correct: job.steps.length, wrong: 0, finishedAt: 1000 })
    expect(doneSteps(run).size).toBe(job.steps.length)
  })
})

describe('bench moves', () => {
  const start = newRun('pc')

  it('moves parts as steps are completed', () => {
    expect(locations(start)).toEqual({ plug: 'socket', panel: 'front', oldram: 'slot', newram: 'tray' })
    expect(locations(play(start, 7))).toEqual({ plug: 'tray', panel: 'tray', oldram: 'tray', newram: 'slot' })
    expect(locations(play(start))).toEqual({ plug: 'socket', panel: 'front', oldram: 'tray', newram: 'slot' })
  })

  it('keeps the inside of the case out of reach until it is open', () => {
    const ids = (run) => [...zonesFor(run), ...partsFor(run)].map((item) => item.id)
    expect(ids(start)).not.toContain('slot')
    expect(ids(start)).not.toContain('oldram')
    expect(ids(play(start, 4))).toEqual(expect.arrayContaining(['slot', 'cooler', 'oldram']))
    expect(ids(play(start, 4))).not.toContain('screws')
  })

  it('counts a wrong tool or place and gives a hint after two misses', () => {
    const once = tryMove(start, 'screwdriver', 'screws', 500)
    expect(once).toMatchObject({ step: 0, wrong: 1, startedAt: 500 })
    expect(once.feedback).toMatchObject({ ok: false, hint: null })
    const twice = tryMove(once, 'plug', 'chassis')
    expect(twice.wrong).toBe(2)
    expect(twice.feedback.text).toBe('Right choice, wrong place.')
    expect(twice.feedback.hint).toBe(BENCH_JOBS.pc.steps[0].hint)
    expect(tryMove(twice, 'cloth', 'tray')).toBe(twice)
    expect(play(twice, 1)).toMatchObject({ step: 1, misses: 0, wrong: 2 })
  })

  it('ignores moves that change nothing', () => {
    expect(tryMove(start, 'plug', 'socket')).toBe(start)
    expect(tryMove(start, 'panel', 'screws')).toBe(start)
    expect(tryMove(start, 'cloth', 'tray')).toBe(start)
    expect(tryMove(start, 'plug', null)).toBe(start)
    expect(tryMove(start, 'hammer', 'screws')).toBe(start)
    const finished = play(start)
    expect(tryMove(finished, 'cloth', 'front')).toBe(finished)
  })

  it('awards stars by mistakes', () => {
    expect([0, 1, 2, 3, 9].map(starsFor)).toEqual([3, 2, 2, 1, 1])
  })
})

describe('bench records', () => {
  const seed = createSeed()
  const score = { jobId: 'pc', correct: 12, wrong: 1, durationSec: 75.6 }

  it('saves a score, including into data saved before the bench existed', () => {
    const { benchRuns, ...older } = seed
    expect(saveBenchRun(seed, 'u-tech', score).benchRuns).toHaveLength(benchRuns.length + 1)
    expect(saveBenchRun(older, 'u-tech', score).benchRuns[0]).toMatchObject({
      userId: 'u-tech',
      jobId: 'pc',
      stars: 2,
      durationSec: 76,
    })
  })

  it('rejects invalid scores', () => {
    for (const bad of [{ jobId: 'toaster' }, { correct: -1 }, { wrong: 0.5 }, { correct: 0, wrong: 0 }]) {
      expect(() => saveBenchRun(seed, 'u-tech', { ...score, ...bad })).toThrow()
    }
  })

  it('restores backups with or without bench scores', () => {
    const { benchRuns, ...older } = seed
    expect(parseBackup(createBackupFile(seed)).benchRuns).toEqual(benchRuns)
    expect(parseBackup(createBackupFile(older)).benchRuns).toBeUndefined()
    expect(() => parseBackup(createBackupFile({ ...seed, benchRuns: [{ id: 'x' }] }))).toThrow()
  })
})
