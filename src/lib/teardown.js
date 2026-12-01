/**
 * The motion script of the front page teardown: what the camera, the motherboard and the
 * captions do at each scroll position (0 to 1). Plain numbers, so it can be tested
 * without 3D.
 */
import { EQUIPMENT } from '../data/equipment.js'

const { parts } = EQUIPMENT.motherboard

const BEAT_START = 0.22
const BEAT_LENGTH = 0.116

/** The parts visited in turn while the board is open. */
export const BEATS = ['rearIO', 'cmos', 'ram', 'atxPower', 'resetPin'].map((id, i) => ({
  id,
  start: BEAT_START + i * BEAT_LENGTH,
  end: BEAT_START + (i + 1) * BEAT_LENGTH,
}))

const WIDE_START = BEATS.at(-1).end
const FINALE_START = 0.9

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t

const CENTRE = [0, 0, 0]
const RAISED = [0, 0.9, 0]
/** Halfway from the middle of the board to where a part ends up. */
const towards = (id) => parts[id].anchor.map((value, i) => (value + parts[id].explode[i]) * 0.5)

const shot = (azimuth, elevation, zoom, open, look, house) => ({
  azimuth,
  elevation,
  zoom,
  open,
  look,
  house,
})

const ASSEMBLED = shot(-28, 30, 1, 0, CENTRE, 1)
// How far back the camera sits for each part, relative to the whole board
const PART_ZOOM = { rearIO: 0.95, cmos: 0.9, ram: 0.95, atxPower: 0.95, resetPin: 0.85 }

// [scroll position, shot]. A shot held still appears twice.
const KEYS = [
  [0, ASSEMBLED],
  [0.07, ASSEMBLED],
  [0.2, shot(8, 36, 1.3, 1, RAISED, 0.55)],
  ...BEATS.flatMap(({ id, start }) => {
    const [azimuth, elevation] = parts[id].view
    const held = shot(azimuth, elevation, PART_ZOOM[id], 1, towards(id), 0.55)
    return [
      [start + 0.045, held],
      [start + 0.1, held],
    ]
  }),
  [0.84, shot(0, 44, 1.3, 1, RAISED, 1)],
  [0.86, shot(0, 44, 1.3, 1, RAISED, 1)],
  [0.92, shot(-12, 36, 1.05, 0, CENTRE, 1)],
  [1, ASSEMBLED],
]

/** Camera angle and distance, how far the board is open and how bright the room is. */
export function poseAt(progress) {
  const p = clamp(progress)
  const next = Math.max(1, KEYS.findIndex(([at]) => at >= p))
  const [fromAt, from] = KEYS[next - 1]
  const [toAt, to] = KEYS[next]
  const t = clamp((p - fromAt) / (toAt - fromAt))
  const eased = smooth(t)
  // The board snaps shut: slow to start, fast to finish
  const closing = to.open < from.open
  return {
    azimuth: mix(from.azimuth, to.azimuth, eased),
    elevation: mix(from.elevation, to.elevation, eased),
    zoom: mix(from.zoom, to.zoom, eased),
    house: mix(from.house, to.house, eased),
    look: from.look.map((value, i) => mix(value, to.look[i], eased)),
    open: mix(from.open, to.open, closing ? t * t : t),
  }
}

/** Which caption shows: 'hero', 'open', a part id, 'wide' or 'finale'. */
export function panelAt(progress) {
  if (progress < 0.07) return 'hero'
  if (progress < BEAT_START) return 'open'
  if (progress >= FINALE_START) return 'finale'
  if (progress >= WIDE_START) return 'wide'
  return BEATS.findLast((beat) => progress >= beat.start).id
}

/** How brightly a part glows (0 to 1): only inside its own beat. */
export function glowFor(id, progress) {
  const beat = BEATS.find((item) => item.id === id)
  if (!beat) return 0
  const t = progress - beat.start
  return Math.min(smooth(clamp((t - 0.02) / 0.025)), smooth(clamp((beat.end - progress) / 0.016)))
}

/**
 * The moment the board snaps shut: how far the floor ring has spread (0 to 1, resting at
 * 0) and how far the board dips below its place before it settles.
 */
export function snapAt(progress) {
  const spread = clamp((progress - 0.915) / 0.065)
  const dip = clamp((progress - 0.915) / 0.035)
  return {
    ring: spread < 1 ? spread : 0,
    dip: dip > 0 && dip < 1 ? -0.22 * Math.sin(Math.PI * dip) : 0,
  }
}

// How much of the opening the last piece waits through before it moves
const STAGGER = 0.4

/**
 * When a piece starts to lift, from 0 (first) to 1 (last). Named parts follow their
 * beats; the rest go top first.
 */
export function layerOrder(id, offset) {
  const beat = BEATS.findIndex((item) => item.id === id)
  if (beat >= 0) return beat / (BEATS.length - 1)
  return 1 - clamp(offset[1] / 2.4)
}

/** How far one piece has travelled while the whole board is `open` (0 to 1). */
export function shareFor(open, order) {
  return smooth(clamp((open - order * STAGGER) / (1 - STAGGER)))
}

/** Scroll position within a tall section that has a pinned child of `pinHeight`. */
export function sectionProgress(top, height, pinHeight) {
  const travel = height - pinHeight
  return travel > 0 ? clamp(-top / travel) : 0
}

/** Camera distance at which a model of `radius` fits a view of this shape. */
export function fitDistance(width, height, radius, fov) {
  const halfTan = Math.tan((fov * Math.PI) / 360)
  return Math.max((radius * 0.84) / halfTan, radius / (halfTan * (width / height) * 0.9))
}
