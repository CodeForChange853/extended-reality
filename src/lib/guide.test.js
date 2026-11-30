import { describe, expect, it } from 'vitest'
import { createSeed } from '../data/seed.js'
import { activeJobFor, finishGuide, logEvent, startJob } from './records.js'
import { searchManuals } from './search.js'

const seed = createSeed()
const opened = new Date('2026-11-30T08:00:00Z')

describe('manual search', () => {
  const ids = (query) => searchManuals(seed.manuals, seed.assets, query).map((m) => m.id)

  it('matches title, equipment tag and step text', () => {
    expect(ids('boot')).toContain('m-pc')
    expect(ids('ict-net-003')).toEqual(['m-router'])
    expect(ids('LENS cloth')).toEqual(['m-projector'])
  })

  it('needs every word, and shows everything for an empty query', () => {
    expect(ids('router lamp')).toEqual([])
    expect(ids('  ')).toHaveLength(seed.manuals.length)
  })
})

describe('guide records', () => {
  it('logs usage and caps its size', () => {
    let data = logEvent(seed, 'guide_opened', 'u-tech', 'm-pc')
    expect(data.events.at(-1)).toMatchObject({ type: 'guide_opened', manualId: 'm-pc' })
    for (let i = 0; i < 600; i++) data = logEvent(data, 'guide_opened', 'u-tech', 'm-pc')
    expect(data.events).toHaveLength(500)
  })

  it('starts the job timer from when the guide was opened', () => {
    const data = finishGuide(seed, 'u-tech', 'm-router', opened)
    expect(activeJobFor(data, 'u-tech')).toEqual({
      assetId: 'a-router',
      startedAt: opened.toISOString(),
    })
    expect(data.events.at(-1).type).toBe('guide_completed')
  })

  it('keeps a job that is already running', () => {
    const running = startJob(seed, 'u-tech', 'a-pc', opened)
    const data = finishGuide(running, 'u-tech', 'm-router', new Date())
    expect(activeJobFor(data, 'u-tech').assetId).toBe('a-pc')
  })
})
