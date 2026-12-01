/** The 3D hand tools, and the short animations that play when one is used correctly. */
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { Block, Cylinder } from '../primitives.jsx'

const range = (count) => Array.from({ length: count }, (_, i) => i)
const FACE_FRONT = [Math.PI / 2, 0, 0]

/** Tip points down the y axis, with the tip at the origin. */
function Screwdriver() {
  return (
    <group>
      <Cylinder radius={0.045} height={0.9} position={[0, 0.45, 0]} color="#d9dee2" metalness={0.75} />
      <Cylinder radius={0.17} height={0.75} position={[0, 1.25, 0]} color="#ff3d9a" />
      <Cylinder radius={0.19} height={0.12} position={[0, 1.65, 0]} color="#1b1320" />
    </group>
  )
}

function Blower() {
  return (
    <group>
      <Cylinder radius={0.28} height={0.9} color="#5b9df0" metalness={0.35} />
      <Cylinder radius={0.13} height={0.18} position={[0, 0.54, 0]} color="#1b1320" />
      <Cylinder radius={0.04} height={0.7} position={[-0.38, 0.62, 0]} rotation={[0, 0, Math.PI / 2]} color="#ff3d9a" />
    </group>
  )
}

function Cloth() {
  return (
    <group>
      <Block size={[0.9, 0.75, 0.14]} color="#ff9ecb" radius={0.07} roughness={0.95} />
      <Block size={[0.7, 0.04, 0.02]} position={[0, 0.12, 0.08]} color="#ff7cba" />
      <Block size={[0.7, 0.04, 0.02]} position={[0, -0.12, 0.08]} color="#ff7cba" />
    </group>
  )
}

export function StrapBand({ color = '#5b9df0' }) {
  return (
    <group>
      <mesh>
        <torusGeometry args={[0.34, 0.1, 14, 36]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <Block size={[0.24, 0.16, 0.18]} position={[0.38, 0, 0]} color="#fdd27f" />
    </group>
  )
}

export function ToolModel({ id }) {
  if (id === 'screwdriver') return <Screwdriver />
  if (id === 'blower') return <Blower />
  if (id === 'cloth') return <Cloth />
  return <StrapBand />
}

/** Calls `update(secondsSinceMount)` every frame and hides its children when finished. */
function Timed({ seconds, update, children }) {
  const group = useRef(null)
  const age = useRef(0)
  const [over, setOver] = useState(false)

  useFrame((_, delta) => {
    if (over) return
    age.current += Math.min(delta, 0.1)
    if (age.current >= seconds) setOver(true)
    else update(age.current, group.current)
  })

  return over ? null : <group ref={group}>{children}</group>
}

function DriveScrews({ spots }) {
  const step = 0.3
  return (
    <Timed
      seconds={step * spots.length + 0.25}
      update={(t, group) => {
        const [x, y, z] = spots[Math.min(spots.length - 1, Math.floor(t / step))]
        group.position.set(x, y, z + 0.2 + 0.18 * Math.abs(Math.sin((t * Math.PI) / step)))
        group.children[0].rotation.y = t * 26
      }}
    >
      {/* turned so the tip points into the screen */}
      <group rotation={FACE_FRONT}>
        <Screwdriver />
      </group>
    </Timed>
  )
}

function Puffs() {
  const puffs = useRef(null)
  return (
    <Timed
      seconds={1.5}
      update={(t, group) => {
        group.position.set(0.75 + Math.sin(t * 38) * 0.04, 3.85, 1.35)
        puffs.current.children.forEach((puff, i) => {
          const life = (t * 2.4 + i / 10) % 1
          puff.position.set(-0.75 - life * 1.6, 0.62 - life * 0.5 + Math.sin(i * 7) * life * 0.5, -life * 0.9)
          puff.scale.setScalar(0.35 + life * 1.6)
          puff.material.opacity = 0.55 * (1 - life)
        })
      }}
    >
      <group rotation={[0, 0, 0.35]}>
        <Blower />
      </group>
      <group ref={puffs}>
        {range(10).map((i) => (
          <mesh key={i} raycast={() => null}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
    </Timed>
  )
}

function Wipe() {
  return (
    <Timed
      seconds={1.5}
      update={(t, group) => {
        group.position.set(Math.sin(t * 11) * 1.45, 3.9 - t * 2.1, 1.32)
        group.rotation.z = Math.cos(t * 11) * 0.3
      }}
    >
      <group scale={1.35}>
        <Cloth />
      </group>
    </Timed>
  )
}

/** Plays the animation for a tool that has just been used on the right place. */
export function ToolAction({ tool, spots }) {
  if (tool === 'screwdriver') return <DriveScrews spots={spots} />
  if (tool === 'blower') return <Puffs />
  if (tool === 'cloth') return <Wipe />
  // The wrist strap animates itself as it clips on
  return null
}
