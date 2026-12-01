import { describe, expect, it } from 'vitest'
import { EQUIPMENT, VISUALS } from './equipment.js'

describe('equipment models', () => {
  it('says how far every part moves in the exploded view', () => {
    for (const visual of VISUALS) {
      for (const [id, part] of Object.entries(EQUIPMENT[visual].parts)) {
        expect(part.explode, `${visual}.${id}`).toHaveLength(3)
        expect(part.explode.every(Number.isFinite), `${visual}.${id}`).toBe(true)
        expect(Math.hypot(...part.explode), `${visual}.${id} should move`).toBeGreaterThan(0.5)
      }
    }
  })

  it('never pushes a part through the floor', () => {
    for (const visual of VISUALS) {
      const { floor, parts } = EQUIPMENT[visual]
      for (const [id, part] of Object.entries(parts)) {
        expect(part.anchor[1] + part.explode[1], `${visual}.${id}`).toBeGreaterThan(floor)
      }
    }
  })
})
