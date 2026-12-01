/** The air conditioner repair job in 3D. What it shows follows entirely from the props. */
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BENCH_JOBS } from '../../../data/bench.js'
import { Block, Cylinder, Glow, Label } from '../primitives.jsx'
import {
  Dust,
  glowFor,
  Grime,
  LiveCable,
  MovingPart,
  PlugModel,
  range,
  scatter,
  Sparkles,
  spread,
  Table,
  Tray,
} from './shared.jsx'
import { ToolAction } from './tools.jsx'

const BODY = '#e6dfea'
// Where the power cord leaves the unit
const CORD = [-2.35, 2.5, -0.75]
const FILTER_DUST = scatter(44, [0, 0, 0.1], [4, 0.85, 0.08])
const COIL_DUST = [...scatter(22, [-1.4, 3.5, -0.4], [1.5, 0.95, 0.12], 7), ...scatter(22, [1.4, 3.5, -0.4], [1.5, 0.95, 0.12], 60)]
const SMUDGES = [
  [-1.7, 0.25, 0.09, 0.24],
  [-0.6, -0.2, 0.09, 0.3],
  [0.45, 0.15, 0.09, 0.2],
  [1.35, -0.25, 0.09, 0.28],
  [2, 0.3, 0.09, 0.17],
]

function Wall({ glow }) {
  return (
    <group>
      <Block size={[6.9, 5.3, 0.16]} position={[0, 2.65, -1.45]} color="#2b2033" radius={0.05} />
      <Block size={[6.9, 0.1, 0.2]} position={[0, 1, -1.38]} color="#4a3550" />
      {/* wall socket */}
      <Glow color={glow('socket')}>
        <Block size={[0.62, 0.72, 0.12]} position={[-3, 1.5, -1.32]} color="#fff2f8" radius={0.06} />
        {[-0.1, 0.1].map((x) => (
          <Block key={x} size={[0.07, 0.22, 0.03]} position={[-3 + x, 1.5, -1.24]} color="#26313d" />
        ))}
      </Glow>
    </group>
  )
}

function Unit({ glow }) {
  return (
    <group>
      <Block size={[5.2, 1.9, 0.18]} position={[0, 3.45, -1.1]} color={BODY} />
      <Block size={[5.2, 0.3, 1.35]} position={[0, 4.28, -0.45]} color={BODY} radius={0.12} />
      <Block size={[5.2, 0.42, 1.35]} position={[0, 2.66, -0.45]} color={BODY} radius={0.12} />
      {[-2.45, 2.45].map((x) => (
        <Block key={x} size={[0.32, 1.5, 1.35]} position={[x, 3.5, -0.45]} color={BODY} radius={0.1} />
      ))}
      {range(14).map((i) => (
        <Block key={i} size={[0.2, 0.05, 1]} position={[-2.1 + i * 0.32, 4.45, -0.5]} color="#8d8398" />
      ))}
      <Block size={[5.22, 0.07, 1.37]} position={[0, 2.82, -0.45]} color="#ff3d9a" radius={0.02} />
      {/* cooling fins */}
      <Glow color={glow('coil')}>
        <Block size={[4.5, 1.25, 0.1]} position={[0, 3.52, -0.75]} color="#41607a" />
        {range(34).map((i) => (
          <Block key={i} size={[0.05, 1.2, 0.2]} position={[-2.18 + i * 0.132, 3.52, -0.6]} color="#a8cbe0" metalness={0.6} roughness={0.35} />
        ))}
      </Glow>
      <Glow color={glow('slot')}>
        {[4.12, 2.92].map((y) => (
          <Block key={y} size={[4.6, 0.08, 0.12]} position={[0, y, 0]} color="#2a2230" />
        ))}
      </Glow>
    </group>
  )
}

function CoverModel({ clean }) {
  return (
    <group>
      <Block size={[4.85, 1.5, 0.14]} color="#cfc6d6" radius={0.07} />
      <Block size={[4.4, 0.05, 0.03]} position={[0, -0.55, 0.08]} color="#ff3d9a" />
      <Label text="CARRIER" width={1.5} color="#4a4054" position={[0, 0.42, 0.09]} />
      <Grime smudges={SMUDGES} clean={clean} />
    </group>
  )
}

function FilterModel({ clean }) {
  return (
    <group>
      <Block size={[4.4, 0.09, 0.09]} position={[0, 0.53, 0]} color="#2fc59f" />
      <Block size={[4.4, 0.09, 0.09]} position={[0, -0.53, 0]} color="#2fc59f" />
      {range(12).map((i) => (
        <Block key={i} size={[0.06, 1.1, 0.05]} position={[-2.17 + i * 0.395, 0, 0]} color="#2fc59f" />
      ))}
      {[-0.26, 0, 0.26].map((y) => (
        <Block key={y} size={[4.35, 0.04, 0.04]} position={[0, y, 0]} color="#8ff0d3" />
      ))}
      <Dust clumps={FILTER_DUST} gone={clean} size={1.15} />
    </group>
  )
}

/** The louver swings open while the unit runs. */
function Louver({ running }) {
  const group = useRef(null)
  useFrame(({ clock }, delta) => {
    const open = running ? 0.75 + Math.sin(clock.elapsedTime * 1.4) * 0.22 : 0
    group.current.rotation.x += (open - group.current.rotation.x) * Math.min(1, delta * 4)
  })
  return (
    <group ref={group} position={[0, 2.5, 0.2]}>
      <Block size={[4.5, 0.12, 0.42]} position={[0, -0.04, 0.18]} color="#a79eae" radius={0.05} />
    </group>
  )
}

/** Cool air streaming down and out of the louver. */
function Breeze() {
  const group = useRef(null)
  useFrame(({ clock }) => {
    group.current.children.forEach((streak, i) => {
      const life = (clock.elapsedTime * (0.55 + spread(i) * 0.35) + spread(i + 5)) % 1
      streak.position.set(
        (spread(i + 13) - 0.5) * 4.2 + Math.sin(life * 9 + i) * 0.12,
        2.35 - life * 1.9,
        0.55 + life * 1.5,
      )
      streak.material.opacity = Math.sin(Math.PI * life) * 0.8
    })
  })
  return (
    <group ref={group}>
      {range(60).map((i) => (
        <mesh key={i} rotation={[0.65, 0, 0]} raycast={() => null}>
          {i % 5 ? <boxGeometry args={[0.04, 0.32, 0.01]} /> : <octahedronGeometry args={[0.09, 0]} />}
          <meshBasicMaterial color={i % 5 ? '#a9dcff' : '#ffffff'} transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function Remote({ running, glow }) {
  return (
    <group position={[3.9, 0.1, 1.8]} rotation={[0, -0.25, 0]}>
      <Block size={[0.8, 0.18, 1.5]} color="#e6dfea" radius={0.08} />
      <Block size={[0.6, 0.02, 0.5]} position={[0, 0.1, -0.38]} color={running ? '#a9dcff' : '#26313d'} />
      <Glow color={glow('button')}>
        <Cylinder radius={0.17} height={0.1} position={[0, running ? 0.1 : 0.13, 0.12]} color="#ff3d9a" />
      </Glow>
      {[-0.18, 0.18].map((x) => (
        <Cylinder key={x} radius={0.08} height={0.07} position={[x, 0.11, 0.52]} color="#8d8398" />
      ))}
    </group>
  )
}

export default function AirconBench({ done, at, held, pointer, flash, action }) {
  const plug = useRef(null)
  const running = done.has('start')
  const glow = glowFor(flash)
  const moving = { job: BENCH_JOBS.aircon, at, held, pointer, glow }

  return (
    <group>
      <Table mat={false} />
      <Tray glow={glow} />
      <Wall glow={glow} />
      <Unit glow={glow} />
      <Dust clumps={COIL_DUST} gone={done.has('coil')} />

      <MovingPart {...moving} id="filter">
        <FilterModel clean={done.has('wash')} />
      </MovingPart>
      <MovingPart {...moving} id="panel">
        <CoverModel clean={done.has('clean')} />
      </MovingPart>
      <MovingPart {...moving} id="plug" objectRef={plug}>
        <PlugModel />
      </MovingPart>
      <LiveCable from={CORD} plug={plug} bend={[-0.75, 0.15]} />

      <Louver running={running} />
      <Label text={running ? '18°C' : '31°C'} width={0.9} color={running ? '#2c5f9e' : '#cf4532'} position={[1.75, 2.62, 0.25]} />
      <Remote running={running} glow={glow} />

      {done.has('clean') && <Sparkles spots={[[-1.9, 3.9, 0.55], [0.5, 3.2, 0.55], [1.8, 3.85, 0.55]]} />}
      {running && (
        <group>
          <Breeze />
          <pointLight position={[0, 1.6, 2.4]} color="#7fc4ff" intensity={24} distance={7} />
          <pointLight position={[-3.6, 4.2, 2.2]} color="#ff3d9a" intensity={26} distance={8} />
          <pointLight position={[3.6, 4.2, 2.2]} color="#ff3d9a" intensity={26} distance={8} />
        </group>
      )}

      {action && <ToolAction key={action.key} tool={action.item} spots={action.spots} sweep={action.sweep} />}
    </group>
  )
}
