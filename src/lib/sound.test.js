import { describe, expect, it, vi } from 'vitest'
import { BENCH_JOBS, BENCH_TOOLS } from '../data/bench.js'
import { isMuted, playSound, setMuted, SOUND_NAMES, subscribeMuted } from './sound.js'

describe('sound effects', () => {
  it('has a sound for every tool, every repair finale and every star', () => {
    const needed = [
      ...Object.keys(BENCH_TOOLS),
      ...Object.values(BENCH_JOBS).map((job) => job.sound),
      'star1',
      'star2',
      'star3',
    ]
    expect(SOUND_NAMES).toEqual(expect.arrayContaining(needed))
  })

  it('does nothing where audio is unavailable', () => {
    expect(() => playSound('success')).not.toThrow()
  })

  it('tells listeners when muted or unmuted, even if the choice cannot be stored', () => {
    const listener = vi.fn()
    const stop = subscribeMuted(listener)
    setMuted(true)
    expect(isMuted()).toBe(true)
    setMuted(false)
    expect(isMuted()).toBe(false)
    expect(listener).toHaveBeenCalledTimes(2)
    stop()
    setMuted(true)
    expect(listener).toHaveBeenCalledTimes(2)
    setMuted(false)
  })
})
