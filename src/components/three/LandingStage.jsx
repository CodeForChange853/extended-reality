/**
 * The 3D side of the front page teardown. It draws only when something changes: a scroll,
 * a mouse move over the hero, a new caption or a theme switch. It never takes the
 * pointer, so the page scrolls freely.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { CanvasTexture, MathUtils, Vector3 } from 'three'
import { EQUIPMENT } from '../../data/equipment.js'
import { useTheme } from '../../lib/theme.js'
import { clamp, fitDistance, glowFor, layerOrder, poseAt, shareFor, snapAt } from '../../lib/teardown.js'
import MotherboardModel from './models/MotherboardModel.jsx'
import { Explode, Spotlight } from './primitives.jsx'

const { radius, floor, parts } = EQUIPMENT.motherboard
// The open, evenly lit pose shown to visitors who ask for less motion
const STILL = 0.85
// Degrees the board turns toward the mouse at the top of the page
const LEAN = 9

// WebGL cannot read the CSS colour tokens, so the stage keeps its own per theme
const LOOKS = {
  dark: { ambient: 1.3, key: 1.7, rim: 1.4, pink: '#ff3d9a', pool: 0.4 },
  light: { ambient: 1.8, key: 1.4, rim: 0.6, pink: '#e8177c', pool: 0.2 },
}

/** Where the mouse is across the window, from -1 to 1. */
function usePointerSide(enabled, onMove) {
  const side = useRef(0)
  useEffect(() => {
    if (!enabled) return undefined
    const move = (event) => {
      if (event.pointerType !== 'mouse') return
      side.current = (event.clientX / window.innerWidth) * 2 - 1
      onMove()
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [enabled, onMove])
  return side
}

// Milliseconds: the wait after the gate starts to open, then the time to assemble
const ASSEMBLE_DELAY = 300
const ASSEMBLE_TIME = 1800

/** Reads the scroll position each frame and poses the camera, board, lights and marker. */
function Director({ progress, still, gate, activeId, open, level, scene, look, apiRef }) {
  const invalidate = useThree((state) => state.invalidate)
  const shown = useRef(null)
  const lean = useRef(0)
  // Behind the closed gate the board waits in pieces, and comes together as it opens
  const apart = useRef(gate === 'closed' || gate === 'opening' ? 1 : 0)
  const assemblingSince = useRef(null)
  const point = useMemo(() => new Vector3(), [])
  // Only the assembled board at the top leans, so mouse moves elsewhere draw nothing
  const onMouse = useCallback(() => {
    if (shown.current < 0.07) invalidate()
  }, [invalidate])
  const side = usePointerSide(!still, onMouse)

  useImperativeHandle(apiRef, () => ({ wake: () => invalidate() }), [invalidate])
  useEffect(() => invalidate(), [activeId, still, gate, look, invalidate])

  // Before the parts move (priority 0), so they follow in the same frame
  useFrame(({ camera, size }, delta) => {
    const goal = still ? STILL : progress.current
    // Ease towards the scroll position. A long gap since the last frame is not a leap.
    const ease = 1 - Math.exp(-Math.min(delta, 1 / 30) * 9)
    if (shown.current == null || still) shown.current = goal
    else shown.current += (goal - shown.current) * ease
    if (Math.abs(goal - shown.current) < 0.0004) shown.current = goal
    else invalidate()

    const leanGoal = side.current * clamp(1 - shown.current / 0.07)
    lean.current += (leanGoal - lean.current) * ease
    if (Math.abs(leanGoal - lean.current) < 0.002) lean.current = leanGoal
    else invalidate()

    if (gate === 'closed') {
      apart.current = 1
      assemblingSince.current = null
    } else if (apart.current > 0) {
      assemblingSince.current ??= performance.now()
      const t = clamp((performance.now() - assemblingSince.current - ASSEMBLE_DELAY) / ASSEMBLE_TIME)
      apart.current = 1 - t * t * (3 - 2 * t)
      if (t < 1) invalidate()
    }
    const intro = still ? 0 : apart.current

    const pose = poseAt(shown.current)
    const glow = still ? 1 : glowFor(activeId, shown.current)
    open.current = Math.max(pose.open, intro)
    level.current = glow * 0.9

    point.fromArray(pose.look)
    camera.position
      .setFromSphericalCoords(
        fitDistance(size.width, size.height, radius, camera.fov) * pose.zoom * (1 + intro * 0.35),
        MathUtils.degToRad(90 - pose.elevation),
        MathUtils.degToRad(pose.azimuth + lean.current * LEAN),
      )
      .add(point)
    camera.lookAt(point)
    camera.updateMatrixWorld()

    const { ambient, key, board, ring, marker } = scene
    ambient.current.intensity = look.ambient * pose.house
    key.current.intensity = look.key * pose.house

    const snap = snapAt(shown.current)
    board.current.position.y = snap.dip
    ring.current.scale.setScalar(1 + snap.ring * 0.5)
    ring.current.material.opacity = snap.ring ? 1 - snap.ring : 0

    // The dot and leader line follow the lit part
    const part = parts[activeId]
    marker.current.style.opacity = part ? glow : 0
    if (!part) return
    const share = shareFor(pose.open, layerOrder(activeId, part.explode))
    point.fromArray(part.anchor.map((value, i) => value + part.explode[i] * share)).project(camera)
    marker.current.style.setProperty('--mx', `${((point.x + 1) / 2) * size.width}px`)
    marker.current.style.setProperty('--my', `${((1 - point.y) / 2) * size.height}px`)
  }, -1)

  return null
}

/**
 * A soft pool of light and a ring on the floor under the board. `pulse` is a second ring
 * that spreads out when the board snaps shut.
 */
function Floor({ look, pulse }) {
  const glow = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const context = canvas.getContext('2d')
    const fade = context.createRadialGradient(128, 128, 0, 128, 128, 128)
    fade.addColorStop(0, 'rgba(255,255,255,1)')
    fade.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = fade
    context.fillRect(0, 0, 256, 256)
    return new CanvasTexture(canvas)
  }, [])
  useEffect(() => () => glow.dispose(), [glow])

  return (
    <group position={[0, floor - 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <planeGeometry args={[17, 17]} />
        <meshBasicMaterial map={glow} color={look.pink} opacity={look.pool} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <ringGeometry args={[5.55, 5.62, 96]} />
        <meshBasicMaterial color={look.pink} opacity={0.7} transparent depthWrite={false} />
      </mesh>
      <mesh ref={pulse} position={[0, 0, 0.02]}>
        <ringGeometry args={[5.55, 5.8, 96]} />
        <meshBasicMaterial color={look.pink} opacity={0} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

/**
 * `progress` is a ref holding the scroll position; call apiRef.current.wake() when it
 * changes. `still` shows one open pose instead, with `activeId` lit.
 */
export default function LandingStage({ progress, still = false, gate, activeId, apiRef }) {
  const look = LOOKS[useTheme()]
  const open = useRef(0)
  const level = useRef(0)
  const ambient = useRef(null)
  const key = useRef(null)
  const board = useRef(null)
  const ring = useRef(null)
  const marker = useRef(null)

  const explode = useMemo(
    () => ({
      get current() {
        return open.current
      },
      share: (id, offset) => shareFor(open.current, layerOrder(id, offset)),
    }),
    [],
  )
  const spotlight = useMemo(() => ({ color: look.pink, level }), [look])

  return (
    <>
      <Canvas
        flat
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ powerPreference: 'low-power' }}
        camera={{ fov: 32, position: [-8, 9, 14] }}
        style={{ pointerEvents: 'none' }}
      >
        <ambientLight ref={ambient} />
        <directionalLight ref={key} position={[6, 10, 7]} />
        <directionalLight position={[-8, 4, -6]} intensity={look.rim} color={look.pink} />

        <Director
          progress={progress}
          still={still}
          gate={gate}
          activeId={activeId}
          open={open}
          level={level}
          scene={{ ambient, key, board, ring, marker }}
          look={look}
          apiRef={apiRef}
        />
        <group ref={board}>
          <Explode.Provider value={explode}>
            <Spotlight.Provider value={spotlight}>
              <MotherboardModel activeId={activeId} />
            </Spotlight.Provider>
          </Explode.Provider>
        </group>
        <Floor look={look} pulse={ring} />
      </Canvas>
      <span ref={marker} aria-hidden="true" className="lp-marker" />
    </>
  )
}
