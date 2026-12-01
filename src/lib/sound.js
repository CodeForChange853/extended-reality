/**
 * Sound effects, generated in the browser so there are no audio files to load. The mute
 * choice is remembered on this device.
 */
const KEY = 'xrfa:muted'
const VOLUME = 0.5

const listeners = new Set()
let muted = readMuted()
let context = null
let output = null
let hiss = null

function readMuted() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export const isMuted = () => muted

export function setMuted(value) {
  muted = Boolean(value)
  try {
    localStorage.setItem(KEY, muted ? '1' : '0')
  } catch {
    // The choice still holds until the page is closed
  }
  // Silences anything already playing
  if (muted) context?.suspend()
  else context?.resume()
  listeners.forEach((listener) => listener())
}

export function subscribeMuted(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Fade a source in and out, and connect it to the speakers. */
function shape(source, at, length, level, via) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(level, at + Math.min(0.02, length / 3))
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  ;(via ? source.connect(via) : source).connect(gain)
  gain.connect(output)
  source.start(at)
  source.stop(at + length + 0.05)
}

/** A pitched note, optionally sliding to the frequency `to`. */
function tone(at, frequency, length, { to, type = 'sine', level = 0.3 } = {}) {
  const oscillator = context.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, at)
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, at + length)
  shape(oscillator, at, length, level)
}

/** Filtered noise, for air, cloth and brush sounds. */
function noise(at, length, frequency, { to, type = 'bandpass', level = 0.3 } = {}) {
  if (!hiss) {
    hiss = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const samples = hiss.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  const source = context.createBufferSource()
  source.buffer = hiss
  source.loop = true
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.setValueAtTime(frequency, at)
  if (to) filter.frequency.exponentialRampToValueAtTime(to, at + length)
  shape(source, at, length, level, filter)
}

const repeat = (count, play) => Array.from({ length: count }, (_, i) => play(i))
const notes = (at, pitches, gap, length, options) =>
  pitches.forEach((pitch, i) => tone(at + i * gap, pitch, length, options))

const SOUNDS = {
  pick: (at) => tone(at, 760, 0.06, { to: 980, type: 'triangle', level: 0.18 }),
  click: (at) => tone(at, 320, 0.05, { type: 'square', level: 0.12 }),
  place: (at) => {
    noise(at, 0.06, 2400, { level: 0.35 })
    tone(at, 240, 0.1, { to: 120, type: 'triangle' })
    tone(at + 0.07, 1175, 0.16, { level: 0.16 })
  },
  wrong: (at) => {
    tone(at, 170, 0.16, { to: 130, type: 'sawtooth', level: 0.2 })
    tone(at + 0.18, 130, 0.22, { to: 90, type: 'sawtooth', level: 0.2 })
  },

  // tools, timed to their animations
  screwdriver: (at) =>
    repeat(4, (i) => tone(at + i * 0.3, 150, 0.24, { to: 330, type: 'sawtooth', level: 0.14 })),
  blower: (at) => noise(at, 1.4, 3200, { to: 1500, level: 0.4 }),
  cloth: (at) => repeat(5, (i) => noise(at + i * 0.29, 0.24, i % 2 ? 700 : 1000, { level: 0.35 })),
  brush: (at) => repeat(9, (i) => noise(at + i * 0.165, 0.11, i % 2 ? 2600 : 3400, { level: 0.3 })),
  strap: (at) => {
    tone(at, 520, 0.07, { type: 'square', level: 0.14 })
    tone(at + 0.12, 780, 0.09, { type: 'square', level: 0.14 })
  },

  // each repair's equipment coming back to life
  boot: (at) => tone(at, 988, 0.18, { type: 'square', level: 0.14 }),
  online: (at) => notes(at, [440, 660, 880, 1320], 0.12, 0.14, { level: 0.2 }),
  picture: (at) => {
    noise(at, 0.9, 300, { to: 2600, level: 0.18 })
    tone(at, 110, 0.9, { to: 440, type: 'triangle', level: 0.18 })
  },
  print: (at) =>
    repeat(7, (i) => {
      tone(at + i * 0.26, i % 2 ? 190 : 230, 0.18, { type: 'square', level: 0.09 })
      noise(at + i * 0.26, 0.14, 1800, { level: 0.15 })
    }),
  breeze: (at) => noise(at, 3.2, 500, { to: 1400, type: 'lowpass', level: 0.35 }),

  success: (at) => {
    notes(at, [523, 659, 784], 0.11, 0.3, { type: 'triangle', level: 0.25 })
    tone(at + 0.33, 1047, 0.7, { type: 'triangle', level: 0.28 })
    notes(at + 0.45, [1568, 2093, 2637], 0.08, 0.25, { level: 0.08 })
  },
  star1: (at) => tone(at, 1047, 0.25, { level: 0.2 }),
  star2: (at) => tone(at, 1319, 0.25, { level: 0.2 }),
  star3: (at) => tone(at, 1568, 0.4, { level: 0.22 }),

  explode: (at) => {
    noise(at, 0.55, 300, { to: 2400, level: 0.25 })
    tone(at, 180, 0.5, { to: 520, type: 'triangle', level: 0.12 })
  },
  collapse: (at) => {
    noise(at, 0.4, 2000, { to: 300, level: 0.22 })
    tone(at + 0.35, 200, 0.12, { to: 110, type: 'triangle' })
  },
}

export const SOUND_NAMES = Object.keys(SOUNDS)

/** Play a sound now, or `delay` seconds from now. Call it from a user action. */
export function playSound(name, delay = 0) {
  const Context = globalThis.AudioContext
  if (muted || !Context) return
  try {
    if (!context) {
      context = new Context()
      output = context.createGain()
      output.gain.value = VOLUME
      output.connect(context.destination)
    }
    if (context.state === 'suspended') context.resume()
    SOUNDS[name]?.(context.currentTime + delay)
  } catch (error) {
    // Sound is a nicety: it must never interrupt a repair
    console.warn(error.message)
  }
}
