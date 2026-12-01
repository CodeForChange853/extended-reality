/** Pieces used by more than one repair scene. */
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { Block, Glow, Label } from '../primitives.jsx'
import Mover from './Mover.jsx'

const DANGER = '#ff3b1f'

export const range = (count) => Array.from({ length: count }, (_, i) => i)
// Repeatable "random" numbers from 0 to 1, so dirt looks the same on every run
export const spread = (i) => Math.abs((Math.sin(i * 91.7) * 43758.5453) % 1)

/** The colour for whatever sits under a wrong drop, or for the part that was dropped. */
export const glowFor = (flash) => (id) => (flash && (flash.target === id || flash.item === id) ? DANGER : null)

/** One of a job's movable parts, placed and animated according to where it is. */
export function MovingPart({ job, id, at, held, pointer, glow, objectRef, children }) {
  const part = job.parts[id]
  return (
    <Mover
      pose={part.poses[at[id]]}
      held={held === id}
      heldScale={part.heldScale}
      pointer={pointer}
      objectRef={objectRef}
    >
      <Glow color={glow(id)}>{children}</Glow>
    </Mover>
  )
}

/** The work table, with a mat under the equipment. */
export function Table({ mat = true }) {
  return (
    <group>
      <Block size={[13.2, 0.3, 5.4]} position={[-0.2, -0.16, 0.55]} color="#3b2b40" radius={0.06} />
      {[-6.4, 6].flatMap((x) =>
        [-1.7, 2.8].map((z) => <Block key={`${x}${z}`} size={[0.3, 2.6, 0.3]} position={[x, -1.6, z]} color="#241a28" />),
      )}
      {mat && <Block size={[5, 0.04, 3]} position={[0, 0.01, 0.35]} color="#b8326f" radius={0.015} />}
    </group>
  )
}

export function Tray({ glow }) {
  return (
    <Glow color={glow('tray')}>
      <group position={[-4.4, 0.02, 0.65]}>
        <Block size={[3.4, 0.06, 4.5]} color="#1d1522" radius={0.03} />
        {[-1.72, 1.72].map((x) => (
          <Block key={x} size={[0.08, 0.2, 4.5]} position={[x, 0.07, 0]} color="#8a2f62" radius={0.03} />
        ))}
        {[-2.27, 2.27].map((z) => (
          <Block key={z} size={[3.5, 0.2, 0.08]} position={[0, 0.07, z]} color="#8a2f62" radius={0.03} />
        ))}
        <Label text="PARTS TRAY" width={1.9} color="#ff7cba" position={[0, 0.2, 2.34]} />
      </group>
    </Glow>
  )
}

/** The prongs point along +x. */
export function PlugModel() {
  return (
    <group>
      <Block size={[0.34, 0.42, 0.48]} color="#14101a" radius={0.07} />
      <Block size={[0.05, 0.3, 0.36]} position={[-0.16, 0, 0]} color="#ff3d9a" />
      {[-0.1, 0.1].map((z) => (
        <Block key={z} size={[0.24, 0.07, 0.07]} position={[0.26, 0, z]} color="#d9dee2" metalness={0.7} />
      ))}
    </group>
  )
}

/** The power cord from a fixed point to the plug, redrawn as the plug moves. */
export function LiveCable({ from, plug, bend = [-0.35, 0.45] }) {
  const mesh = useRef(null)
  const last = useRef(new Vector3(Infinity, 0, 0))

  useFrame(() => {
    const at = plug.current?.position
    if (!at || last.current.distanceToSquared(at) < 0.0004) return
    last.current.copy(at)
    const start = new Vector3(...from)
    const end = new Vector3(at.x - 0.15, at.y, at.z)
    const sag = start.clone().lerp(end, 0.5)
    sag.x += bend[0]
    sag.y = Math.max(0.12, Math.min(start.y, end.y) + bend[1])
    const old = mesh.current.geometry
    mesh.current.geometry = new TubeGeometry(new CatmullRomCurve3([start, sag, end]), 32, 0.08, 8)
    old.dispose()
  })

  return (
    <mesh ref={mesh} raycast={() => null} frustumCulled={false}>
      <bufferGeometry />
      <meshStandardMaterial color="#14101a" roughness={0.7} />
    </mesh>
  )
}

/** Random spots in a box, for clumps of dirt. */
export const scatter = (count, [x, y, z], [width, height, depth], seed = 0) =>
  range(count).map((i) => [
    x + (spread(i + seed) - 0.5) * width,
    y + (spread(i + seed + 11) - 0.5) * height,
    z + (spread(i + seed + 23) - 0.5) * depth,
  ])

/** Clumps of dirt that fly off when removed. */
export function Dust({ clumps, gone, colors = ['#a5968a', '#7d6f66'], size = 1 }) {
  const group = useRef(null)
  const progress = useRef(gone ? 1 : 0)

  useFrame((_, delta) => {
    progress.current = gone ? Math.min(1, progress.current + delta / 1.5) : 0
    const p = progress.current
    group.current.visible = p < 1
    group.current.children.forEach((clump, i) => {
      const [x, y, z] = clumps[i]
      clump.position.set(
        x - p * (1.2 + spread(i + 3) * 2.2),
        y + p * (spread(i + 5) - 0.35) * 2.6,
        z + p * spread(i + 9) * 1.8,
      )
      clump.scale.setScalar(1 - p)
    })
  })

  return (
    <group ref={group}>
      {clumps.map((home, i) => (
        <mesh key={i} position={home} raycast={() => null}>
          <dodecahedronGeometry args={[(0.07 + spread(i + 31) * 0.1) * size, 0]} />
          <meshStandardMaterial color={colors[i % 3 ? 0 : 1]} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/** Smudges as [x, y, z, radius]. Once cleaned they fade one after another, with the cloth. */
export function Grime({ smudges, clean }) {
  const group = useRef(null)
  const age = useRef(clean ? Infinity : 0)

  useFrame((_, delta) => {
    age.current = clean ? age.current + delta : 0
    group.current.children.forEach((smudge, i) => {
      const faded = Math.min(1, Math.max(0, (age.current - i * 0.25) / 0.4))
      smudge.material.opacity = 0.45 * (1 - faded)
    })
  })

  return (
    <group ref={group}>
      {smudges.map(([x, y, z, radius]) => (
        <mesh key={`${x}${y}`} position={[x, y, z]} raycast={() => null}>
          <circleGeometry args={[radius, 20]} />
          <meshBasicMaterial color="#241407" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

/** Scales its children in with a small bounce. */
export function PopIn({ position, children }) {
  const group = useRef(null)
  const age = useRef(0)
  useFrame((_, delta) => {
    if (age.current >= 1) return
    age.current = Math.min(1, age.current + delta / 0.55)
    const t = age.current - 1
    group.current.scale.setScalar(1 + 2.7 * t ** 3 + 1.7 * t ** 2)
  })
  return (
    <group ref={group} position={position} scale={0}>
      {children}
    </group>
  )
}

/** Twinkling stars at [x, y, z] spots. */
export function Sparkles({ spots }) {
  const group = useRef(null)
  useFrame(({ clock }) => {
    group.current.children.forEach((spark, i) => {
      const beat = Math.max(0, Math.sin(clock.elapsedTime * 3 + i * 1.9))
      spark.scale.setScalar(beat)
      spark.rotation.z = clock.elapsedTime + i
    })
  })
  return (
    <group ref={group}>
      {spots.map((spot) => (
        <group key={spot.join()} position={spot}>
          {[0, Math.PI / 2].map((turn) => (
            <mesh key={turn} rotation={[0, 0, turn]} scale={[1, 0.16, 1]} raycast={() => null}>
              <circleGeometry args={[0.24, 4]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
