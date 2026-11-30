import { describe, expect, it } from 'vitest'
import { ROLES } from '../nav.js'
import { EQUIPMENT } from './equipment.js'
import { createSeed } from './seed.js'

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

  it('returns an independent copy each time', () => {
    const copy = createSeed(now)
    copy.assets[0].name = 'changed'
    expect(createSeed(now).assets[0].name).not.toBe('changed')
  })
})
