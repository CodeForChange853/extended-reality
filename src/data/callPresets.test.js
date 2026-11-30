import { describe, expect, it } from 'vitest'
import { CALL_PRESETS } from './callPresets.js'
import { EQUIPMENT, VISUALS } from './equipment.js'

describe('expert call presets', () => {
  it('covers every 3D model with a circle and a box', () => {
    for (const visual of VISUALS) {
      expect(CALL_PRESETS[visual].map((preset) => preset.shape)).toEqual(['circle', 'box'])
    }
  })

  it('points only at parts that exist', () => {
    for (const [visual, presets] of Object.entries(CALL_PRESETS)) {
      for (const preset of presets) {
        expect(EQUIPMENT[visual].parts, `${visual} ${preset.id}`).toHaveProperty(preset.partId)
      }
    }
  })
})
