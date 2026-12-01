/** The PC repair job in 3D. What it shows follows entirely from the props. */
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BENCH_JOBS } from '../../../data/bench.js'
import { PC_SCREWS } from '../../../data/jobs/pc.js'
import { Block, Cable, Cylinder, Fan, Glow, Label } from '../primitives.jsx'
import {
  Dust,
  glowFor,
  Grime,
  LiveCable,
  MovingPart,
  PlugModel,
  PopIn,
  range,
  scatter,
  Sparkles,
  Table,
  Tray,
} from './shared.jsx'
import { StrapBand, ToolAction } from './tools.jsx'

const SUCCESS = '#2fc59f'
const FACE_FRONT = [Math.PI / 2, 0, 0]
const DISH = [3.05, 0.16, 2.05]
const OUTLET = [-2.75, 0.2, -1.55]
// Most of the dust chokes the cooler, the rest lies on the power supply
const DUST = [...scatter(54, [-0.85, 3.5, 0.09], [1.4, 1.4, 0.18]), ...scatter(16, [-1.2, 1.36, 0.39], [1.6, 0.12, 0.18], 54)]
const SMUDGES = [
  [-1.1, 1.2, 0.082, 0.34],
  [1.25, 0.55, 0.082, 0.28],
  [-0.2, 0.2, 0.082, 0.22],
  [0.7, -0.4, 0.082, 0.42],
  [0.2, -1.5, 0.082, 0.3],
]

function Case({ glow }) {
  const steel = { color: '#8f9ba6', metalness: 0.45, roughness: 0.5 }
  return (
    <group>
      <Block size={[4.3, 4.6, 0.12]} position={[0, 2.4, -0.9]} color="#56636f" metalness={0.4} />
      <Glow color={glow('chassis')}>
        <Block size={[4.3, 0.14, 1.9]} position={[0, 0.14, 0]} {...steel} />
        <Block size={[4.3, 0.14, 1.9]} position={[0, 4.7, 0]} {...steel} />
        <Block size={[0.14, 4.6, 1.9]} position={[-2.15, 2.4, 0]} {...steel} />
        <Block size={[0.14, 4.6, 1.9]} position={[2.15, 2.4, 0]} {...steel} />
      </Glow>
      {/* power socket */}
      <Glow color={glow('socket')}>
        <Block size={[0.16, 0.62, 0.66]} position={[-2.24, 0.9, 0.55]} color="#26313d" radius={0.04} />
      </Glow>
    </group>
  )
}

function Board({ running, glow }) {
  return (
    <group>
      <Block size={[3.3, 3.5, 0.1]} position={[-0.3, 2.8, -0.78]} color="#2f6f68" />
      {range(5).map((i) => (
        <Block key={i} size={[1.1, 0.03, 0.02]} position={[-0.9, 1.3 + i * 0.12, -0.72]} color="#6fb0a3" />
      ))}
      <Glow color={glow('cooler')}>
        <Block size={[1.25, 1.25, 0.5]} position={[-0.85, 3.5, -0.48]} color="#b9c2c9" metalness={0.6} />
        <Fan position={[-0.85, 3.5, -0.16]} radius={0.55} running={running} />
      </Glow>
      <Glow color={glow('slot')}>
        {[0.28, 0.5, 0.72].map((x) => (
          <Block key={x} size={[0.14, 1.5, 0.12]} position={[x, 3.55, -0.68]} color="#1b2c44" />
        ))}
      </Glow>
      {/* the module that was never faulty */}
      <Block size={[0.08, 1.35, 0.42]} position={[0.28, 3.55, -0.45]} color="#2c5f9e" />
      <Block size={[0.3, 1, 0.3]} position={[1.15, 2.55, -0.55]} color="#e5d8c5" radius={0.04} />
      <Block size={[2.5, 0.3, 0.9]} position={[-0.75, 2.05, -0.3]} color="#1b2c44" radius={0.05} />
      <Fan position={[-1.35, 2.05, 0.18]} radius={0.13} running={running} />
      <Fan position={[-0.35, 2.05, 0.18]} radius={0.13} running={running} />
      <Block size={[1.7, 1.05, 1.4]} position={[-1.2, 0.74, -0.12]} color="#26313d" radius={0.07} />
      <Label text="PSU 500W" width={1.35} position={[-1.2, 0.5, 0.6]} />
      <Block size={[1.35, 0.5, 1.3]} position={[1.3, 0.9, -0.15]} color="#b9c2c9" metalness={0.55} radius={0.05} />
      <Label text="HDD 1TB" width={1.05} color="#0f2239" position={[1.3, 0.9, 0.52]} />
    </group>
  )
}

function RamStick({ faulty }) {
  return (
    <group>
      <Block size={[0.09, 1.35, 0.42]} color={faulty ? '#d8962f' : '#2fc59f'} />
      <Block size={[0.1, 1.2, 0.06]} position={[0, 0, -0.22]} color="#fdd27f" metalness={0.6} />
      {[-0.42, 0, 0.42].map((y) => (
        <Block key={y} size={[0.13, 0.28, 0.2]} position={[0, y, 0.05]} color="#1b1320" />
      ))}
      {faulty && (
        <group>
          <Block size={[0.15, 0.34, 0.3]} position={[0, -0.2, 0.08]} color="#3a120c" radius={0.05} />
          <Block size={[0.16, 0.14, 0.14]} position={[0, -0.22, 0.14]} color="#ff6a4d" radius={0.05} />
        </group>
      )}
    </group>
  )
}

function PanelModel({ clean }) {
  return (
    <group>
      <Block size={[4.3, 4.6, 0.1]} color="#6d7884" radius={0.04} metalness={0.5} roughness={0.45} />
      {range(7).map((i) => (
        <Block key={i} size={[1.5, 0.09, 0.03]} position={[-0.9, -0.55 - i * 0.2, 0.06]} color="#2a333d" />
      ))}
      <Block size={[3.9, 0.07, 0.03]} position={[0, 1.65, 0.06]} color="#ff3d9a" />
      <Label text="OPTIPLEX" width={1.7} color="#fff2f8" position={[0.95, 1.15, 0.07]} />
      <Grime smudges={SMUDGES} clean={clean} />
    </group>
  )
}

/** Unscrews to the dish, or flies back and screws in. Screws follow one another. */
function Screw({ spot, index, out }) {
  const group = useRef(null)
  const motion = useRef({ out, wait: 0, p: out ? 1 : 0 })

  useFrame((_, delta) => {
    const m = motion.current
    if (m.out !== out) {
      m.out = out
      m.wait = index * 0.3
    }
    if (m.wait > 0) m.wait -= delta
    else m.p = Math.min(1, Math.max(0, m.p + (out ? delta : -delta) / 0.8))

    const [x, y, z] = spot
    const turn = Math.min(1, m.p * 2)
    const flight = Math.max(0, m.p * 2 - 1)
    const raised = z + turn * 0.55
    const dishX = DISH[0] + (index % 2) * 0.3 - 0.15
    const dishZ = DISH[2] + Math.floor(index / 2) * 0.3 - 0.15
    group.current.position.set(
      x + (dishX - x) * flight,
      y + (DISH[1] - y) * flight + Math.sin(Math.PI * flight) * 0.8,
      raised + (dishZ - raised) * flight,
    )
    group.current.rotation.z = turn * 22
  })

  return (
    <group ref={group} position={spot}>
      <Cylinder radius={0.13} height={0.09} rotation={FACE_FRONT} color="#e8edf2" metalness={0.8} roughness={0.3} />
      <Block size={[0.17, 0.035, 0.02]} position={[0, 0, 0.055]} color="#26313d" />
      <Block size={[0.035, 0.17, 0.02]} position={[0, 0, 0.055]} color="#26313d" />
      <Cylinder radius={0.045} height={0.25} position={[0, 0, -0.15]} rotation={FACE_FRONT} color="#9aa5ae" metalness={0.7} />
    </group>
  )
}

function Monitor({ running }) {
  return (
    <group position={[4.35, 0, -0.55]} rotation={[0, -0.28, 0]}>
      <Block size={[1.2, 0.1, 0.8]} position={[0, 0.07, 0]} color="#241a28" radius={0.03} />
      <Block size={[0.22, 1, 0.18]} position={[0, 0.6, -0.1]} color="#241a28" />
      <Block size={[2.9, 1.9, 0.16]} position={[0, 1.95, 0]} color="#241a28" radius={0.06} />
      <mesh position={[0, 1.95, 0.09]}>
        <planeGeometry args={[2.68, 1.68]} />
        <meshBasicMaterial color={running ? '#3d1530' : '#050306'} />
      </mesh>
      <Label
        text={running ? 'SYSTEM READY' : 'NO BOOT'}
        width={2.5}
        aspect={5}
        color={running ? '#ff7cba' : '#7d6c7e'}
        position={[0, running ? 2.12 : 1.95, 0.11]}
      />
      {running && <Label text="♥ ALL CHECKS OK" width={1.9} aspect={5} color="#8ff0d3" position={[0, 1.65, 0.11]} />}
    </group>
  )
}

export default function PcBench({ done, at, held, pointer, flash, action }) {
  const plug = useRef(null)
  const running = done.has('boot')
  const screwsOut = done.has('loosen') && !done.has('secure')
  const glow = glowFor(flash)
  const moving = { job: BENCH_JOBS.pc, at, held, pointer, glow }

  return (
    <group>
      <Table />
      <Tray glow={glow} />
      <Case glow={glow} />
      <Board running={running} glow={glow} />
      <Dust clumps={DUST} gone={done.has('dust')} />

      <MovingPart {...moving} id="oldram">
        <RamStick faulty />
      </MovingPart>
      <MovingPart {...moving} id="newram">
        <RamStick />
      </MovingPart>
      <MovingPart {...moving} id="panel">
        <PanelModel clean={done.has('clean')} />
      </MovingPart>
      <MovingPart {...moving} id="plug" objectRef={plug}>
        <PlugModel />
      </MovingPart>

      {/* wall outlet and cord */}
      <Block size={[0.75, 0.4, 0.6]} position={OUTLET} color="#fff2f8" radius={0.08} />
      <LiveCable from={OUTLET} plug={plug} />

      {/* screw dish */}
      <Cylinder radius={0.48} height={0.1} position={[DISH[0], 0.05, DISH[2]]} color="#26313d" metalness={0.4} />
      <Glow color={glow('screws')}>
        {PC_SCREWS.map((spot, index) => (
          <Screw key={index} spot={spot} index={index} out={screwsOut} />
        ))}
      </Glow>

      {/* power button and light, on top of the case */}
      <Glow color={glow('button')}>
        <Cylinder radius={0.24} height={0.18} position={[1.6, running ? 4.8 : 4.86, 0.65]} color="#d9dee2" metalness={0.6} />
      </Glow>
      <mesh position={[1.1, 4.83, 0.7]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color={running ? SUCCESS : '#56636f'} />
      </mesh>

      {done.has('ground') && (
        <PopIn position={[2.38, 1.5, 0.75]}>
          <group rotation={[0, Math.PI / 4, 0]}>
            <StrapBand color={SUCCESS} />
          </group>
          <Cable color="#fdd27f" radius={0.035} points={[[0, -0.3, 0], [0.35, -0.8, 0.45], [0.7, -1.35, 1], [1.2, -1.35, 1.4]]} />
        </PopIn>
      )}

      {done.has('clean') && (
        <Sparkles spots={[[-1.5, 3.9, 1.2], [0.4, 3.2, 1.2], [1.6, 4.2, 1.2], [-0.7, 1.9, 1.2], [1.2, 1.1, 1.2]]} />
      )}
      <Monitor running={running} />
      {running && (
        <group>
          {/* stage lights from both sides */}
          <pointLight position={[-3.6, 3.6, 2.2]} color="#ff3d9a" intensity={34} distance={9} />
          <pointLight position={[3.4, 2.4, 2.2]} color="#ff3d9a" intensity={26} distance={8} />
          <pointLight position={[1.6, 5.4, 1.2]} color="#3ddc97" intensity={8} distance={4} />
        </group>
      )}

      {action && <ToolAction key={action.key} tool={action.item} spots={action.spots} sweep={action.sweep} />}
    </group>
  )
}
