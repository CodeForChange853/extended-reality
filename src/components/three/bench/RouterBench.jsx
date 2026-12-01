/** The router repair job in 3D. What it shows follows entirely from the props. */
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BENCH_JOBS } from '../../../data/bench.js'
import { ROUTER_SCREWS } from '../../../data/jobs/router.js'
import { Block, Cable, Cylinder, Fan, Glow, Label } from '../primitives.jsx'
import {
  Dust,
  glowFor,
  LiveCable,
  MovingPart,
  PlugModel,
  PopIn,
  range,
  scatter,
  Screws,
  Sparkles,
  Table,
  Tray,
} from './shared.jsx'
import { StrapBand, ToolAction } from './tools.jsx'

const SUCCESS = '#2fc59f'
const LIE_FLAT = [-Math.PI / 2, 0, 0]
const DISH = [3.15, 0.16, 1.9]
const OUTLET = [-2.75, 0.2, -1.55]
const BODY = '#34506e'
// Mid-toned so the antennas show against both the dark and the light page
const ANTENNA = '#6d6480'
const DUST = scatter(55, [-0.9, 0.82, -0.2], [1.35, 0.18, 1.2])
const LIGHTS = range(5)

function Body({ glow }) {
  return (
    <group>
      <Block size={[4.4, 0.18, 2.8]} position={[0, 0.1, 0]} color={BODY} radius={0.05} />
      <Block size={[4.4, 1.15, 0.14]} position={[0, 0.75, -1.33]} color={BODY} />
      <Block size={[4.4, 1.15, 0.14]} position={[0, 0.75, 1.33]} color={BODY} />
      <Glow color={glow('chassis')}>
        {[-2.13, 2.13].map((x) => (
          <Block key={x} size={[0.14, 1.15, 2.8]} position={[x, 0.75, 0]} color="#5d7591" metalness={0.5} />
        ))}
      </Glow>
      {/* antennas */}
      {[-1.75, 1.75].map((x) => (
        <group key={x} position={[x, 1, -1.55]} rotation={[0, 0, x < 0 ? 0.16 : -0.16]}>
          <Cylinder radius={0.18} height={0.25} rotation={[Math.PI / 2, 0, 0]} color="#1b2c44" />
          <Cylinder radius={0.08} height={1.7} position={[0, 0.95, -0.05]} color={ANTENNA} />
        </group>
      ))}
      <Glow color={glow('socket')}>
        <Block size={[0.14, 0.56, 0.62]} position={[-2.22, 0.55, 0.3]} color="#14101a" radius={0.04} />
      </Glow>
    </group>
  )
}

function Inside({ running, glow }) {
  return (
    <group>
      <Block size={[3.95, 0.07, 2.4]} position={[0, 0.23, 0]} color="#2f6f68" />
      {range(6).map((i) => (
        <Block key={i} size={[1.5, 0.02, 0.04]} position={[0.9, 0.275, -0.8 + i * 0.28]} color="#6fb0a3" />
      ))}
      <Glow color={glow('fan')}>
        <Block size={[1.3, 0.32, 1.3]} position={[-0.9, 0.43, -0.2]} color="#b9c2c9" metalness={0.6} />
        <group position={[-0.9, 0.67, -0.2]} rotation={LIE_FLAT}>
          <Fan position={[0, 0, 0]} radius={0.55} running={running} />
        </group>
      </Glow>
      <Block size={[0.7, 0.16, 0.7]} position={[0.6, 0.35, -0.5]} color="#14101a" />
      <Block size={[0.5, 0.14, 0.9]} position={[1.55, 0.34, 0.1]} color="#14101a" />
      {range(5).map((i) => (
        <Cylinder key={i} radius={0.1} height={0.3} position={[0.15 + i * 0.28, 0.42, 0.55]} color="#2c5f9e" />
      ))}
    </group>
  )
}

/** Ports, power button and status lights on the front. */
function FrontPanel({ running, glow }) {
  const lights = useRef(null)
  const age = useRef(0)
  // The status lights come on one after another
  useFrame((_, delta) => {
    age.current = running ? age.current + delta : 0
    lights.current.children.forEach((light, i) => {
      light.material.color.set(age.current > 0.25 + i * 0.28 ? '#3ddc97' : '#41505f')
    })
  })

  return (
    <group>
      <group ref={lights}>
        {LIGHTS.map((i) => (
          <mesh key={i} position={[0.75 + i * 0.24, 1.08, 1.42]} raycast={() => null}>
            <sphereGeometry args={[0.065, 14, 14]} />
            <meshBasicMaterial color="#41505f" />
          </mesh>
        ))}
      </group>
      {range(4).map((i) => (
        <Block key={i} size={[0.3, 0.3, 0.08]} position={[-1.65 + i * 0.37, 0.62, 1.42]} color="#b9c2c9" />
      ))}
      <Label text="LAN" width={0.7} color="#dbe7f2" position={[-1.1, 0.25, 1.41]} />
      <Glow color={glow('wan')}>
        <Block size={[0.46, 0.44, 0.08]} position={[0.1, 0.62, 1.42]} color="#f0a53a" />
        <Block size={[0.28, 0.24, 0.03]} position={[0.1, 0.62, 1.47]} color="#14101a" />
      </Glow>
      <Label text="WAN" width={0.7} color="#dbe7f2" position={[0.1, 0.25, 1.41]} />
      <Glow color={glow('button')}>
        <Cylinder
          radius={0.19}
          height={0.14}
          rotation={[Math.PI / 2, 0, 0]}
          position={[1.75, 0.58, running ? 1.42 : 1.48]}
          color="#ff3d9a"
        />
      </Glow>
    </group>
  )
}

function LidModel() {
  return (
    <group>
      <Block size={[4.4, 0.18, 2.8]} color="#47627f" radius={0.06} />
      {range(5).map((i) => (
        <Block key={i} size={[2.8, 0.04, 0.09]} position={[0, 0.1, -0.7 + i * 0.35]} color="#1b2c44" />
      ))}
      <Block size={[4.42, 0.04, 0.1]} position={[0, 0.09, 1.1]} color="#ff3d9a" />
    </group>
  )
}

/** A network cable end: the connector at the origin, with a short tail. */
function CableModel({ faulty }) {
  return (
    <group>
      <Block size={[0.32, 0.27, 0.36]} color="#e8edf2" radius={0.04} />
      <Block size={[0.34, 0.1, 0.2]} position={[0, 0.17, 0]} color={faulty ? '#ff6a4d' : '#2fc59f'} />
      <Cable
        radius={0.09}
        color={faulty ? '#d8962f' : '#2fc59f'}
        points={[[0, 0, 0.16], [0.05, -0.12, 0.5], [0.35, -0.38, 0.62], [0.75, -0.46, 0.5]]}
      />
      {/* where the clip snapped off */}
      {faulty && <Block size={[0.16, 0.16, 0.16]} position={[0.05, -0.12, 0.5]} color="#3a120c" radius={0.05} />}
    </group>
  )
}

/** Signal arcs spreading out above the router once it is online. */
function Signal() {
  const arcs = useRef(null)
  useFrame(({ clock }) => {
    arcs.current.children.forEach((arc, i) => {
      const life = (clock.elapsedTime * 0.6 + i / 3) % 1
      arc.scale.setScalar(0.4 + life * 1.7)
      arc.material.opacity = 1 - life
    })
  })
  return (
    <group position={[0, 2.1, 0]}>
      <group ref={arcs}>
        {range(3).map((i) => (
          <mesh key={i} rotation={[0, 0, Math.PI / 4]} raycast={() => null}>
            <torusGeometry args={[0.9, 0.06, 10, 48, Math.PI / 2]} />
            <meshBasicMaterial color="#ff7cba" transparent depthWrite={false} />
          </mesh>
        ))}
      </group>
      <Label text="● ONLINE" width={1.9} color="#8ff0d3" position={[0, -0.1, 0]} />
    </group>
  )
}

export default function RouterBench({ done, at, held, pointer, flash, action }) {
  const plug = useRef(null)
  const running = done.has('start')
  const screwsOut = done.has('loosen') && !done.has('secure')
  const glow = glowFor(flash)
  const moving = { job: BENCH_JOBS.router, at, held, pointer, glow }

  return (
    <group>
      <Table />
      <Tray glow={glow} />
      <Body glow={glow} />
      <Inside running={running} glow={glow} />
      <FrontPanel running={running} glow={glow} />
      <Dust clumps={DUST} gone={done.has('dust')} />

      <MovingPart {...moving} id="lid">
        <LidModel />
      </MovingPart>
      <MovingPart {...moving} id="oldcable">
        <CableModel faulty />
      </MovingPart>
      <MovingPart {...moving} id="newcable">
        <CableModel />
      </MovingPart>
      <MovingPart {...moving} id="plug" objectRef={plug}>
        <PlugModel />
      </MovingPart>

      <Block size={[0.75, 0.4, 0.6]} position={OUTLET} color="#fff2f8" radius={0.08} />
      <LiveCable from={OUTLET} plug={plug} />
      <Screws spots={ROUTER_SCREWS} out={screwsOut} dish={DISH} up glow={glow} />

      {done.has('ground') && (
        <PopIn position={[2.36, 0.75, 0.2]}>
          <group rotation={[0, Math.PI / 4, 0]}>
            <StrapBand color={SUCCESS} />
          </group>
          <Cable color="#fdd27f" radius={0.035} points={[[0, -0.3, 0], [0.25, -0.55, 0.4], [0.6, -0.65, 0.8], [1.1, -0.65, 0.9]]} />
        </PopIn>
      )}

      {running && (
        <group>
          <Signal />
          <Sparkles spots={[[-2.1, 2.4, 0.4], [2.3, 2, 0.6], [-1.2, 1.9, 1.6]]} />
          <pointLight position={[-3.6, 3.2, 2.2]} color="#ff3d9a" intensity={30} distance={9} />
          <pointLight position={[3.4, 2.4, 2.2]} color="#7fc4ff" intensity={22} distance={8} />
        </group>
      )}

      {action && <ToolAction key={action.id} {...action} />}
    </group>
  )
}
