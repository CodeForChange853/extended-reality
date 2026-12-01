import { describe, expect, it } from 'vitest'
import { ROLES } from '../nav.js'
import { EQUIPMENT } from './equipment.js'
import { newId } from '../lib/records.js'
import { createSeed, isSample, upgradeData } from './seed.js'

const now = new Date('2026-11-30T12:00:00Z')
const data = createSeed(now)

describe('seed data', () => {
  it('has a demo account for every role', () => {
    for (const role of Object.keys(ROLES)) {
      expect(data.users.some((user) => user.role === role)).toBe(true)
    }
  })

  it('links every manual step to a part on its equipment drawing', () => {
    for (const manual of data.manuals) {
      const asset = data.assets.find((item) => item.id === manual.assetId)
      for (const step of manual.steps) {
        expect(EQUIPMENT[asset.visual].parts, `${manual.id} ${step.id}`).toHaveProperty(step.partId)
      }
    }
  })

  it('keeps job history consistent and in the past', () => {
    expect(data.jobLogs).toHaveLength(12)
    for (const log of data.jobLogs) {
      expect(data.users.some((user) => user.id === log.userId)).toBe(true)
      expect(data.assets.some((asset) => asset.id === log.assetId)).toBe(true)
      expect(log.mistakes).toBeLessThanOrEqual(log.stepsTotal)
      expect(new Date(log.createdAt).getTime()).toBeLessThan(now.getTime())
    }
  })

  it('tells the demo history apart from records made in the app', () => {
    for (const record of [...data.jobLogs, ...data.benchRuns, ...data.trainingAttempts]) {
      expect(isSample(record), record.id).toBe(true)
    }
    for (const prefix of ['log', 'bench', 'vr']) {
      expect(isSample({ id: newId(prefix) })).toBe(false)
    }
  })

  describe('upgrading saved data', () => {
    const added = ['a-printer', 'a-aircon']
    // What a browser saved before the printer and aircon existed
    const older = () => {
      const { seedRevision, ...saved } = createSeed(now)
      return {
        ...saved,
        assets: saved.assets.filter((asset) => !added.includes(asset.id)),
        manuals: saved.manuals.filter((manual) => !added.includes(manual.assetId)),
      }
    }

    it('adds the new equipment and manuals and keeps everything else', () => {
      const saved = older()
      saved.assets[0].name = 'Renamed by the administrator'
      const upgraded = upgradeData(saved)
      expect(upgraded.assets.map((asset) => asset.id)).toEqual(data.assets.map((asset) => asset.id))
      expect(upgraded.manuals).toHaveLength(data.manuals.length)
      expect(upgraded.assets[0].name).toBe('Renamed by the administrator')
      expect(upgraded.jobLogs).toEqual(saved.jobLogs)
    })

    it('happens once, so later deletions stay deleted', () => {
      expect(upgradeData(data)).toBe(data)
      const upgraded = upgradeData(older())
      const trimmed = { ...upgraded, manuals: upgraded.manuals.filter((manual) => manual.id !== 'm-aircon') }
      expect(upgradeData(trimmed)).toBe(trimmed)
    })

    it('never reuses an asset tag that is already taken', () => {
      const saved = older()
      saved.assets.push({ ...saved.assets[0], id: 'a-own', tag: 'ICT-PRN-002' })
      const upgraded = upgradeData(saved)
      expect(upgraded.assets.filter((asset) => asset.tag === 'ICT-PRN-002')).toHaveLength(1)
      expect(upgraded.manuals.some((manual) => manual.id === 'm-printer')).toBe(false)
      expect(upgraded.manuals.some((manual) => manual.id === 'm-aircon')).toBe(true)
    })
  })

  it('returns an independent copy each time', () => {
    const copy = createSeed(now)
    copy.assets[0].name = 'changed'
    expect(createSeed(now).assets[0].name).not.toBe('changed')
  })
})
