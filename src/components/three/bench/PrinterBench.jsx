/** The printer repair job in 3D. What it shows follows entirely from the props. */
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
  Table,
  Tray,
} from './shared.jsx'
import { ToolAction } from './tools.jsx'

const SIDEWAYS = [0, 0, Math.PI / 2]
const OUTLET = [-2.75, 0.2, -1.55]
const BODY = '#d8d0dd'
const SPILL = scatter(90, [0, 1.13, 0.55], [3.1, 0.24, 0.5])
const ROLLER_DIRT = [
  [-1.35, 0.66, 0.72, 0.2],
  [-0.6, 0.58, 0.72, 0.16],
  [0.15, 0.66, 0.72, 0.18],
  [0.9, 0.6, 0.72, 0.15],
  [1.45, 0.66, 0.72, 0.17],
]

function Body({ glow }) {
  return (
    <group>
      <Block size={[4.6, 2.4, 0.15]} position={[0, 1.2, -1.15]} color={BODY} />
      <Block size={[4.6, 0.4, 2.4]} position={[0, 0.2, 0]} color={BODY} radius={0.12} />
      <Block size={[4.6, 0.4, 2.4]} position={[0, 2.2, 0]} color={BODY} radius={0.12} />
      {[-2.05, 2.05].map((x) => (
        <Block key={x} size={[0.5, 1.7, 2.4]} position={[x, 1.2, 0]} color={BODY} radius={0.12} />
      ))}
      {/* inside of the paper path */}
      <Block size={[3.6, 1.65, 0.06]} position={[0, 1.2, -0.25]} color="#8d8398" />
      <Block size={[3.6, 0.08, 0.1]} position={[0, 1.02, 0.35]} color="#4a4054" />
      <Block size={[3.2, 0.1, 0.1]} position={[0, 0.2, 1.22]} color="#2a2230" />
      <Block size={[4.62, 0.09, 2.42]} position={[0, 0.34, 0]} color="#ff3d9a" radius={0.03} />
      {/* output slot */}
      <Block size={[3, 0.05, 0.32]} position={[-0.4, 2.42, -0.5]} color="#14101a" radius={0.02} />
      <Glow color={glow('socket')}>
        <Block size={[0.16, 0.62, 0.66]} position={[-2.34, 0.55, 0.5]} color="#26313d" radius={0.04} />
      </Glow>
    </group>
  )
}

function Rollers({ clean, running, glow }) {
  const group = useRef(null)
  useFrame((_, delta) => {
    if (running) group.current.children.forEach((roller) => (roller.rotation.x -= delta * 9))
  })
  return (
    <Glow color={glow('rollers')}>
      <group ref={group}>
        {[
          [0.62, 0.55],
          [0.62, 0.15],
        ].map(([y, z]) => (
          <group key={z} position={[0, y, z]}>
            <Cylinder radius={0.15} height={3.5} rotation={SIDEWAYS} color="#3a3144" roughness={0.9} />
            {range(7).map((i) => (
              <Block key={i} size={[0.22, 0.31, 0.05]} position={[-1.5 + i * 0.5, 0, 0]} color="#ff7cba" />
            ))}
          </group>
        ))}
      </group>
      <Grime smudges={ROLLER_DIRT} clean={clean} />
    </Glow>
  )
}

function DoorModel() {
  return (
    <group>
      <Block size={[3.7, 1.55, 0.14]} color="#c4bacb" radius={0.06} />
      <Block size={[1.1, 0.14, 0.1]} position={[0, 0.55, 0.1]} color="#2a2230" radius={0.04} />
      <Label text="FRONT ACCESS" width={1.9} aspect={5} color="#4a4054" position={[0, -0.05, 0.08]} />
      <Block size={[3.2, 0.06, 0.03]} position={[0, -0.5, 0.08]} color="#ff3d9a" />
    </group>
  )
}

function TonerModel({ fresh }) {
  return (
    <group>
      <Block size={[2.9, 0.5, 0.5]} color="#1f1826" radius={0.1} />
      {[-1.55, 1.55].map((x) => (
        <Cylinder key={x} radius={0.2} height={0.24} rotation={SIDEWAYS} position={[x, 0, 0]} color={fresh ? '#ff3d9a' : '#6d6474'} />
      ))}
      <Block size={[1.7, 0.34, 0.03]} position={[0, 0, 0.26]} color={fresh ? '#ff3d9a' : '#6d6474'} />
      <Label text={fresh ? 'NEW TONER' : 'EMPTY'} width={1.5} aspect={5} position={[0, 0, 0.29]} />
    </group>
  )
}

function PaperModel() {
  return (
    <group>
      {[
        [-0.32, 0.02, 0, 0.5],
        [0, -0.04, 0.06, -0.35],
        [0.3, 0.05, 0.02, 0.2],
        [0.08, 0.1, -0.05, -0.8],
      ].map(([x, y, z, turn]) => (
        <Block key={x} size={[0.55, 0.34, 0.05]} position={[x, y, z]} rotation={[turn * 0.6, turn * 0.4, turn]} color="#fffdf7" />
      ))}
    </group>
  )
}

/** The test page feeding out of the top once the printer works. */
function TestPage() {
  const page = useRef(null)
  const age = useRef(0)
  useFrame((_, delta) => {
    age.current = Math.min(1, age.current + delta / 2.2)
    page.current.scale.y = Math.max(0.01, age.current)
    page.current.position.y = 2.43 + 0.95 * age.current
  })
  return (
    <group ref={page} position={[-0.4, 2.43, -0.5]} scale={[1, 0.01, 1]}>
      <Block size={[2.5, 1.9, 0.03]} color="#fffdf7" />
      <Label text="TEST PAGE" width={2.1} color="#1f1826" position={[0, 0.45, 0.03]} />
      <Block size={[1.9, 0.07, 0.01]} position={[0, 0.08, 0.025]} color="#ff3d9a" />
      <Label text="♥ PRINT OK" width={1.7} color="#cf0f70" position={[0, -0.32, 0.03]} />
    </group>
  )
}

export default function PrinterBench({ done, at, held, pointer, flash, action }) {
  const plug = useRef(null)
  const running = done.has('test')
  const glow = glowFor(flash)
  const moving = { job: BENCH_JOBS.printer, at, held, pointer, glow }

  return (
    <group>
      <Table />
      <Tray glow={glow} />
      <Body glow={glow} />
      <Rollers clean={done.has('rollers')} running={running} glow={glow} />
      <Dust clumps={SPILL} gone={done.has('dust')} colors={['#1b1320', '#3a2c46']} size={0.45} />

      <MovingPart {...moving} id="paper">
        <PaperModel />
      </MovingPart>
      <MovingPart {...moving} id="oldtoner">
        <TonerModel />
      </MovingPart>
      <MovingPart {...moving} id="newtoner">
        <TonerModel fresh />
      </MovingPart>
      <MovingPart {...moving} id="door">
        <DoorModel />
      </MovingPart>
      <MovingPart {...moving} id="plug" objectRef={plug}>
        <PlugModel />
      </MovingPart>

      <Block size={[0.75, 0.4, 0.6]} position={OUTLET} color="#fff2f8" radius={0.08} />
      <LiveCable from={OUTLET} plug={plug} />

      {/* control panel */}
      <Block size={[1.3, 0.14, 0.75]} position={[1.55, 2.46, 0.7]} color="#2a2230" radius={0.05} />
      <Block size={[0.55, 0.04, 0.4]} position={[1.25, 2.54, 0.7]} color={running ? '#2fc59f' : '#ff6a4d'} />
      <Glow color={glow('button')}>
        <Cylinder radius={0.17} height={0.14} position={[1.85, running ? 2.55 : 2.59, 0.72]} color="#ff3d9a" />
      </Glow>

      {running && (
        <group>
          <TestPage />
          <Sparkles spots={[[-2, 3.3, 0.6], [1.5, 3.7, 0], [2.4, 1.8, 1.3], [-1.7, 1.2, 1.5]]} />
          <pointLight position={[-3.6, 3.4, 2.2]} color="#ff3d9a" intensity={34} distance={9} />
          <pointLight position={[3.4, 2.2, 2.2]} color="#ff3d9a" intensity={26} distance={8} />
        </group>
      )}

      {action && <ToolAction key={action.key} tool={action.item} spots={action.spots} sweep={action.sweep} />}
    </group>
  )
}
