/**
 * The 3D side of the front page teardown. It draws only when something changes: a scroll,
 * a new caption or a theme switch. It never takes the pointer, so the page scrolls freely.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { CanvasTexture, MathUtils, Spherical, Vector3 } from 'three'
import { EQUIPMENT } from '../../data/equipment.js'
import { useTheme } from '../../lib/theme.js'
import { fitDistance, glowFor, layerOrder, poseAt, shareFor } from '../../lib/teardown.js'
import MotherboardModel from './models/MotherboardModel.jsx'
import { Explode, Spotlight } from './primitives.jsx'

const { radius, floor } = EQUIPMENT.motherboard
// The open, evenly lit pose shown to visitors who ask for less motion
const STILL = 0.85

// WebGL cannot read the CSS colour tokens, so the stage keeps its own per theme
const LOOKS = {
  dark: { ambient: 1.3, key: 1.7, rim: 1.4, pink: '#ff3d9a', pool: 0.4 },
  light: { ambient: 1.8, key: 1.4, rim: 0.6, pink: '#e8177c', pool: 0.2 },
}

/** Reads the scroll position each frame and poses the camera, board and lights. */
function Director({ progress, still, activeId, open, level, lights, look, apiRef }) {
  const invalidate = useThree((state) => state.invalidate)
  const shown = useRef(null)
  const [target] = useMemo(() => [new Vector3(), new Spherical()], [])

  useImperativeHandle(apiRef, () => ({ wake: () => invalidate() }), [invalidate])
  useEffect(() => invalidate(), [activeId, still, look, invalidate])

  // Before the parts move (priority 0), so they follow in the same frame
  useFrame(({ camera, size }, delta) => {
    const goal = still ? STILL : progress.current
    // Ease towards the scroll position. A long gap since the last frame is not a leap.
    const ease = 1 - Math.exp(-Math.min(delta, 1 / 30) * 9)
    if (shown.current == null || still) shown.current = goal
    else shown.current += (goal - shown.current) * ease
    if (Math.abs(goal - shown.current) < 0.0004) shown.current = goal
    else invalidate()

    const pose = poseAt(shown.current)
    open.current = pose.open
    level.current = still ? 0.9 : glowFor(activeId, shown.current) * 0.9

    target.fromArray(pose.look)
    camera.position
      .setFromSphericalCoords(
        fitDistance(size.width, size.height, radius, camera.fov) * pose.zoom,
        MathUtils.degToRad(90 - pose.elevation),
        MathUtils.degToRad(pose.azimuth),
      )
      .add(target)
    camera.lookAt(target)

    lights.ambient.current.intensity = look.ambient * pose.house
    lights.key.current.intensity = look.key * pose.house
  }, -1)

  return null
}

/** A soft pool of light and a ring on the floor under the board. */
function Floor({ look }) {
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
    </group>
  )
}

/**
 * `progress` is a ref holding the scroll position; call apiRef.current.wake() when it
 * changes. `still` shows one open pose instead, with `activeId` lit.
 */
export default function LandingStage({ progress, still = false, activeId, apiRef }) {
  const look = LOOKS[useTheme()]
  const open = useRef(0)
  const level = useRef(0)
  const ambient = useRef(null)
  const key = useRef(null)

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
        activeId={activeId}
        open={open}
        level={level}
        lights={{ ambient, key }}
        look={look}
        apiRef={apiRef}
      />
      <Explode.Provider value={explode}>
        <Spotlight.Provider value={spotlight}>
          <MotherboardModel activeId={activeId} />
        </Spotlight.Provider>
      </Explode.Provider>
      <Floor look={look} />
    </Canvas>
  )
}
