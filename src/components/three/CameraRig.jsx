import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { MathUtils, MOUSE, Spherical, TOUCH, Vector3 } from 'three'
import { EQUIPMENT } from '../../data/equipment.js'

const MIN_ZOOM = 0.55
const MAX_ZOOM = 1.7

/** Distance at which the model fits the view, leaving room for any label columns. */
function fitDistance({ width, height }, radius, fov, labelColumns) {
  const halfTan = Math.tan(MathUtils.degToRad(fov) / 2)
  const labelWidth = labelColumns ? (width >= 672 ? 200 : 128) : 0
  // Without labels, keep a margin so parts near the edge stay in view
  const usable = labelColumns ? Math.max(0.5, 1 - (2 * labelWidth) / width) : 0.8
  const forHeight = (radius * 0.84) / halfTan
  const forWidth = radius / (halfTan * (width / height) * usable)
  return Math.max(forHeight, forWidth)
}

const spherical = ([azimuth, elevation], distance) =>
  new Spherical(distance, MathUtils.degToRad(90 - elevation), MathUtils.degToRad(azimuth))

/**
 * Orbit camera. With `follow` it flies to the focused part's best angle; without it
 * (aligning over a live camera) the view only moves when the user moves it.
 * apiRef exposes rotate(degrees), zoom(factor) and reset().
 */
export default function CameraRig({
  visual,
  focusId,
  follow,
  moveMode,
  labelColumns,
  autoRotate,
  apiRef,
  spread = 1,
}) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const controls = useRef(null)
  const goal = useRef(null)
  const { radius, view, parts } = EQUIPMENT[visual]
  const fit = fitDistance(size, radius, camera.fov, labelColumns)
  // `spread` backs the camera away, for a model that has been pulled apart
  const distance = fit * spread

  const target = () => controls.current?.target ?? new Vector3()
  const current = () => new Spherical().setFromVector3(camera.position.clone().sub(target()))
  const place = (position) => {
    camera.position.setFromSpherical(position).add(target())
    camera.lookAt(target())
    controls.current?.update()
  }
  const recentre = () => {
    goal.current = null
    controls.current?.target.set(0, 0, 0)
  }

  // New model or view mode: start from the overview angle, centred
  useLayoutEffect(() => {
    recentre()
    place(spherical(view, distance))
  }, [visual, follow])

  // Stage resized: keep the angle and refit the distance
  useLayoutEffect(() => {
    const next = current()
    next.radius = distance
    if (goal.current) goal.current.radius = distance
    place(next)
  }, [fit])

  useEffect(() => {
    if (follow) goal.current = spherical(parts[focusId]?.view ?? view, distance)
  }, [visual, focusId, follow])

  // Glide out or back in. The first render is already at the right distance.
  const spreadBefore = useRef(spread)
  useEffect(() => {
    if (spreadBefore.current === spread) return
    spreadBefore.current = spread
    const next = goal.current ?? current()
    next.radius = distance
    goal.current = next
  }, [spread])

  useImperativeHandle(apiRef, () => ({
    rotate(degrees) {
      const next = goal.current ?? current()
      next.theta += MathUtils.degToRad(degrees)
      goal.current = next
    },
    zoom(factor) {
      const next = goal.current ?? current()
      next.radius = MathUtils.clamp(next.radius * factor, distance * MIN_ZOOM, distance * MAX_ZOOM)
      goal.current = next
    },
    reset() {
      recentre()
      goal.current = spherical(view, distance)
    },
  }))

  useFrame((_, delta) => {
    const wanted = goal.current
    if (!wanted) return
    const next = current()
    const ease = 1 - Math.exp(-delta * 5)
    // Turn the short way round
    const turn = Math.atan2(Math.sin(wanted.theta - next.theta), Math.cos(wanted.theta - next.theta))
    const tilt = wanted.phi - next.phi
    const dolly = wanted.radius - next.radius
    next.theta += turn * ease
    next.phi += tilt * ease
    next.radius += dolly * ease
    place(next)
    if (Math.abs(turn) + Math.abs(tilt) + Math.abs(dolly) < 0.004) goal.current = null
  })

  return (
    <OrbitControls
      ref={controls}
      enablePan={!follow}
      mouseButtons={{
        LEFT: moveMode ? MOUSE.PAN : MOUSE.ROTATE,
        MIDDLE: MOUSE.DOLLY,
        RIGHT: MOUSE.PAN,
      }}
      touches={{ ONE: moveMode ? TOUCH.PAN : TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }}
      autoRotate={autoRotate}
      autoRotateSpeed={1.6}
      minDistance={distance * MIN_ZOOM}
      maxDistance={distance * MAX_ZOOM}
      maxPolarAngle={Math.PI * 0.53}
      onStart={() => {
        goal.current = null
      }}
    />
  )
}
