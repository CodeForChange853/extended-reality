import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { MathUtils, Spherical, Vector3 } from 'three'
import { EQUIPMENT } from '../../data/equipment.js'

const ORIGIN = new Vector3()
const MIN_ZOOM = 0.55
const MAX_ZOOM = 1.7

/** Distance at which the model fits between the two columns of labels. */
function fitDistance({ width, height }, radius, fov) {
  const halfTan = Math.tan(MathUtils.degToRad(fov) / 2)
  const labelWidth = width >= 672 ? 200 : 128
  const usable = Math.max(0.5, 1 - (2 * labelWidth) / width)
  const forHeight = (radius * 0.84) / halfTan
  const forWidth = radius / (halfTan * (width / height) * usable)
  return Math.max(forHeight, forWidth)
}

const spherical = ([azimuth, elevation], distance) =>
  new Spherical(distance, MathUtils.degToRad(90 - elevation), MathUtils.degToRad(azimuth))

/**
 * Orbit camera that also flies to a part's best viewing angle.
 * apiRef exposes rotate(degrees), zoom(factor) and reset().
 */
export default function CameraRig({ visual, focusId, autoRotate, apiRef }) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const controls = useRef(null)
  const goal = useRef(null)
  const { radius, view, parts } = EQUIPMENT[visual]
  const distance = fitDistance(size, radius, camera.fov)

  const current = () => new Spherical().setFromVector3(camera.position)
  const place = (target) => {
    camera.position.setFromSpherical(target)
    camera.lookAt(ORIGIN)
    controls.current?.update()
  }

  // New model: start from its overview angle
  useLayoutEffect(() => {
    goal.current = null
    place(spherical(view, distance))
  }, [visual])

  // Stage resized: keep the angle and refit the distance
  useLayoutEffect(() => {
    const target = current()
    target.radius = distance
    if (goal.current) goal.current.radius = distance
    place(target)
  }, [distance])

  useEffect(() => {
    goal.current = spherical(parts[focusId]?.view ?? view, distance)
  }, [visual, focusId])

  useImperativeHandle(apiRef, () => ({
    rotate(degrees) {
      const target = goal.current ?? current()
      target.theta += MathUtils.degToRad(degrees)
      goal.current = target
    },
    zoom(factor) {
      const target = goal.current ?? current()
      target.radius = MathUtils.clamp(target.radius * factor, distance * MIN_ZOOM, distance * MAX_ZOOM)
      goal.current = target
    },
    reset() {
      goal.current = spherical(view, distance)
    },
  }))

  useFrame((_, delta) => {
    const target = goal.current
    if (!target) return
    const next = current()
    const ease = 1 - Math.exp(-delta * 5)
    // Turn the short way round
    const turn = Math.atan2(Math.sin(target.theta - next.theta), Math.cos(target.theta - next.theta))
    const tilt = target.phi - next.phi
    const dolly = target.radius - next.radius
    next.theta += turn * ease
    next.phi += tilt * ease
    next.radius += dolly * ease
    place(next)
    if (Math.abs(turn) + Math.abs(tilt) + Math.abs(dolly) < 0.004) goal.current = null
  })

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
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
