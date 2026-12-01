import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, useState } from 'react'
import { Euler, Plane, Quaternion, Raycaster, Vector2, Vector3 } from 'three'

const SECONDS = 0.75
// A dragged object slides on an upright plane in front of the equipment, and on a level
// one when that would take it below the table
const DRAG_PLANE = new Plane(new Vector3(0, 0, 1), -2.3)
const LOWEST = 0.65
const FLOOR_PLANE = new Plane(new Vector3(0, 1, 0), -LOWEST)
const UPRIGHT = new Quaternion()
const NO_ROTATION = [0, 0, 0]

// Overshoots a little at the end, so a part appears to click into place
const snap = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2

function targetOf({ position, rotation = NO_ROTATION, scale = 1 }) {
  return {
    position: new Vector3(...position),
    quaternion: new Quaternion().setFromEuler(new Euler(...rotation)),
    scale,
  }
}

/**
 * Holds an object at `pose` and animates it there whenever the pose changes. While
 * `held`, the object follows `pointer.current` ({ x, y } in window coordinates).
 */
export default function Mover({ pose, held = false, heldScale = 1, pointer, objectRef, children }) {
  const gl = useThree((state) => state.gl)
  const own = useRef(null)
  const group = objectRef ?? own
  const motion = useRef(null)
  const [tools] = useState(() => ({ ray: new Raycaster(), ndc: new Vector2(), point: new Vector3() }))

  // Start in place instead of flying in from the origin
  useLayoutEffect(() => {
    const target = targetOf(pose)
    group.current.position.copy(target.position)
    group.current.quaternion.copy(target.quaternion)
    group.current.scale.setScalar(target.scale)
    motion.current = { key: JSON.stringify(pose), t: 1 }
  }, [])

  useFrame(({ camera }, delta) => {
    const object = group.current
    if (held && pointer.current) {
      const box = gl.domElement.getBoundingClientRect()
      tools.ndc.set(
        ((pointer.current.x - box.left) / box.width) * 2 - 1,
        1 - ((pointer.current.y - box.top) / box.height) * 2,
      )
      tools.ray.setFromCamera(tools.ndc, camera)
      let hit = tools.ray.ray.intersectPlane(DRAG_PLANE, tools.point)
      if (!hit || hit.y < LOWEST) hit = tools.ray.ray.intersectPlane(FLOOR_PLANE, tools.point) ?? hit
      if (hit) {
        const follow = 1 - Math.exp(-delta * 24)
        object.position.lerp(tools.point, follow)
        object.quaternion.slerp(UPRIGHT, follow)
        object.scale.setScalar(object.scale.x + (heldScale - object.scale.x) * follow)
      }
      motion.current = { key: 'held', t: 0 }
      return
    }

    const key = JSON.stringify(pose)
    if (motion.current.key !== key) {
      motion.current = {
        key,
        t: 0,
        from: { position: object.position.clone(), quaternion: object.quaternion.clone(), scale: object.scale.x },
      }
    }
    const move = motion.current
    if (move.t >= 1) return
    move.t = Math.min(1, move.t + delta / SECONDS)
    const target = targetOf(pose)
    const eased = snap(move.t)
    const lift = Math.sin(Math.PI * move.t) * Math.min(1.3, move.from.position.distanceTo(target.position) * 0.35)
    object.position.lerpVectors(move.from.position, target.position, eased)
    object.position.y += lift * 0.5
    object.position.z += lift
    object.quaternion.slerpQuaternions(move.from.quaternion, target.quaternion, Math.min(1, eased))
    object.scale.setScalar(move.from.scale + (target.scale - move.from.scale) * eased)
  })

  return <group ref={group}>{children}</group>
}
