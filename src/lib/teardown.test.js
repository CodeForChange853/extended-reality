import { describe, expect, it } from 'vitest'
import { EQUIPMENT } from '../data/equipment.js'
import {
  BEATS,
  fitDistance,
  glowFor,
  layerOrder,
  panelAt,
  poseAt,
  sectionProgress,
  shareFor,
  snapAt,
} from './teardown.js'

const steps = Array.from({ length: 1001 }, (_, i) => i / 1000)

describe('front page teardown', () => {
  it('visits real motherboard parts', () => {
    for (const beat of BEATS) expect(EQUIPMENT.motherboard.parts[beat.id]).toBeDefined()
  })

  it('starts and ends assembled', () => {
    expect(poseAt(0).open).toBe(0)
    expect(poseAt(1).open).toBe(0)
    expect(poseAt(-1)).toEqual(poseAt(0))
    expect(poseAt(2)).toEqual(poseAt(1))
  })

  it('stays fully open while the parts are visited', () => {
    for (const p of steps.filter((p) => p >= BEATS[0].start && p <= BEATS.at(-1).end)) {
      expect(poseAt(p).open).toBe(1)
    }
  })

  it('moves the camera without jumps', () => {
    for (let i = 1; i < steps.length; i++) {
      const before = poseAt(steps[i - 1])
      const after = poseAt(steps[i])
      expect(Math.abs(after.azimuth - before.azimuth)).toBeLessThan(3)
      expect(Math.abs(after.elevation - before.elevation)).toBeLessThan(1)
      expect(Math.abs(after.zoom - before.zoom)).toBeLessThan(0.02)
      expect(Math.abs(after.open - before.open)).toBeLessThan(0.04)
    }
  })

  it('shows the captions in order', () => {
    const seen = [...new Set(steps.map(panelAt))]
    expect(seen).toEqual(['hero', 'open', ...BEATS.map((beat) => beat.id), 'wide', 'finale'])
  })

  it('glows a part only during its own beat', () => {
    for (const beat of BEATS) {
      expect(glowFor(beat.id, beat.start + 0.07)).toBe(1)
      expect(glowFor(beat.id, beat.start - 0.01)).toBe(0)
      expect(glowFor(beat.id, beat.end + 0.01)).toBe(0)
    }
    expect(glowFor(null, 0.5)).toBe(0)
  })

  it('lifts pieces one after another and gets every one there', () => {
    for (const order of [0, 0.5, 1]) {
      expect(shareFor(0, order)).toBe(0)
      expect(shareFor(1, order)).toBe(1)
      for (let i = 1; i < steps.length; i++) {
        expect(shareFor(steps[i], order)).toBeGreaterThanOrEqual(shareFor(steps[i - 1], order))
      }
    }
    expect(shareFor(0.3, 0)).toBeGreaterThan(shareFor(0.3, 1))
    expect(layerOrder(BEATS[0].id, [0, 0, 0])).toBe(0)
    expect(layerOrder(undefined, [0, 2.4, 0])).toBeLessThan(layerOrder(undefined, [0, 0.6, 0]))
  })

  it('rings and dips only as the board snaps shut', () => {
    for (const p of [0, 0.5, 0.9, 1]) expect(snapAt(p)).toEqual({ ring: 0, dip: 0 })
    expect(snapAt(0.93).ring).toBeGreaterThan(0)
    expect(snapAt(0.93).dip).toBeLessThan(0)
  })

  it('measures the scroll through a pinned section', () => {
    expect(sectionProgress(0, 3000, 500)).toBe(0)
    expect(sectionProgress(-1250, 3000, 500)).toBe(0.5)
    expect(sectionProgress(-9000, 3000, 500)).toBe(1)
    expect(sectionProgress(100, 3000, 500)).toBe(0)
    expect(sectionProgress(-10, 400, 500)).toBe(0)
  })

  it('backs the camera away on a narrow view', () => {
    expect(fitDistance(390, 400, 4.9, 32)).toBeGreaterThan(fitDistance(900, 600, 4.9, 32))
  })
})
