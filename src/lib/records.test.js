import { describe, expect, it } from 'vitest'
import { createSeed } from '../data/seed.js'
import {
  activeJobFor,
  completeJob,
  deleteAsset,
  deleteManual,
  saveAsset,
  saveManual,
  startJob,
} from './records.js'

const seed = createSeed()
const start = new Date('2026-11-30T08:00:00Z')
const finish = new Date('2026-11-30T08:12:00Z')
const form = { stepsTotal: '5', mistakes: '1', firstVisitFix: true, notes: ' ok ', consent: true }

describe('jobs', () => {
  const running = startJob(seed, 'u-tech', 'a-pc', start)

  it('logs the time from the saved start and ends the job', () => {
    const done = completeJob(running, 'u-tech', form, finish)
    expect(done.jobLogs).toHaveLength(seed.jobLogs.length + 1)
    expect(done.jobLogs[0]).toMatchObject({
      assetId: 'a-pc',
      manualId: 'm-pc',
      durationSec: 720,
      stepsTotal: 5,
      mistakes: 1,
      notes: 'ok',
    })
    expect(activeJobFor(done, 'u-tech')).toBeNull()
  })

  it('requires consent', () => {
    expect(() => completeJob(running, 'u-tech', { ...form, consent: false }, finish)).toThrow(/consent/i)
  })

  it('rejects impossible step counts', () => {
    for (const bad of [{ stepsTotal: 0 }, { mistakes: 6 }, { mistakes: -1 }, { stepsTotal: 2.5 }]) {
      expect(() => completeJob(running, 'u-tech', { ...form, ...bad }, finish)).toThrow()
    }
  })

  it('needs a running job and allows only one', () => {
    expect(() => completeJob(seed, 'u-tech', form)).toThrow(/timer/i)
    expect(() => startJob(running, 'u-tech', 'a-router')).toThrow(/already/i)
  })

  it('does not change the original data', () => {
    expect(seed.activeJobs).toBeUndefined()
  })
})

describe('assets and manuals', () => {
  const asset = { tag: 'fac-001', name: 'Water pump', location: 'Pump house', visual: 'router' }

  it('adds equipment with an upper-case tag', () => {
    expect(saveAsset(seed, asset).assets.at(-1).tag).toBe('FAC-001')
  })

  it('rejects duplicate tags and missing fields', () => {
    expect(() => saveAsset(seed, { ...asset, tag: 'ict-pc-014' })).toThrow(/already used/)
    expect(() => saveAsset(seed, { ...asset, name: ' ' })).toThrow(/required/)
  })

  it('protects equipment that has history or manuals', () => {
    expect(() => deleteAsset(seed, 'a-pc')).toThrow(/history/)
    const added = saveAsset(seed, asset)
    const { id } = added.assets.at(-1)
    expect(deleteAsset(added, id).assets).toHaveLength(seed.assets.length)
  })

  it('clears highlights that a new 3D model does not have', () => {
    const changed = saveAsset(seed, { ...seed.assets[0], visual: 'router' })
    const manual = changed.manuals.find((item) => item.assetId === 'a-pc')
    expect(manual.steps.every((step) => step.partId === null)).toBe(true)
  })

  it('validates and saves manuals', () => {
    const manual = {
      assetId: 'a-pc',
      title: 'Fan noise',
      tools: 'Brush, , Cloth',
      steps: [{ title: 'Clean', instruction: 'Brush the fan.', partId: 'nope' }],
    }
    const saved = saveManual(seed, manual).manuals.at(-1)
    expect(saved.tools).toEqual(['Brush', 'Cloth'])
    expect(saved.steps[0].partId).toBeNull()
    expect(() => saveManual(seed, { ...manual, steps: [] })).toThrow(/step/)
    expect(deleteManual(seed, 'm-pc').manuals).toHaveLength(seed.manuals.length - 1)
  })
})
