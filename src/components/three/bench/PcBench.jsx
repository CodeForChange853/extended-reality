/** The PC repair job in 3D. What it shows follows entirely from the props. */
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { BENCH_JOBS, PC_SCREWS } from '../../../data/bench.js'
import { Block, Cable, Cylinder, Fan, Glow, Label } from '../primitives.jsx'
import Mover from './Mover.jsx'
import { StrapBand, ToolAction } from './tools.jsx'

const DANGER = '#ff3b1f'
const SUCCESS = '#2fc59f'
const FACE_FRONT = [Math.PI / 2, 0, 0]
const DISH = [3.05, 0.16, 2.05]
const OUTLET = [-2.75, 0.2, -1.55]
const { parts } = BENCH_JOBS.pc

const range = (count) => Array.from({ length: count }, (_, i) => i)
// Repeatable "random" numbers from 0 to 1, so the dust looks the same on every run
const noise = (i) => (Math.sin(i * 91.7) * 43758.5453) % 1
const spread = (i) => Math.abs(noise(i))

function Bench() {
  return (
    <group>
      <Block size={[13.2, 0.3, 5.4]} position={[-0.2, -0.16, 0.55]} color="#3b2b40" radius={0.06} />
      {[-6.4, 6].flatMap((x) =>
        [-1.7, 2.8].map((z) => <Block key={`${x}${z}`} size={[0.3, 2.6, 0.3]} position={[x, -1.6, z]} color="#241a28" />),
      )}
      {/* anti-static mat under the computer */}
      <Block size={[5, 0.04, 3]} position={[0, 0.01, 0.35]} color="#b8326f" radius={0.015} />
    </group>
  )
}

function Tray() {
  return (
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
  )
}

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
      <Grime clean={clean} />
    </group>
  )
}

const SMUDGES = [
  [-1.1, 1.2, 0.34],
  [1.25, 0.55, 0.28],
  [-0.2, 0.2, 0.22],
  [0.7, -0.4, 0.42],
  [0.2, -1.5, 0.3],
]

/** Smudges on the side panel. When cleaned they fade from top to bottom, with the cloth. */
function Grime({ clean }) {
  const group = useRef(null)
  const age = useRef(clean ? Infinity : 0)

  useFrame((_, delta) => {
    age.current = clean ? age.current + delta : 0
    group.current.children.forEach((smudge, i) => {
      const faded = Math.min(1, Math.max(0, (age.current - i * 0.25) / 0.4))
      smudge.material.opacity = 0.42 * (1 - faded)
    })
  })

  return (
    <group ref={group}>
      {SMUDGES.map(([x, y, radius]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.082]} raycast={() => null}>
          <circleGeometry args={[radius, 20]} />
          <meshBasicMaterial color="#241407" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function PlugModel() {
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

/** The power cord, redrawn as the plug moves. */
function LiveCable({ plug }) {
  const mesh = useRef(null)
  const last = useRef(new Vector3(Infinity, 0, 0))

  useFrame(() => {
    const at = plug.current?.position
    if (!at || last.current.distanceToSquared(at) < 0.0004) return
    last.current.copy(at)
    const start = new Vector3(...OUTLET)
    const end = new Vector3(at.x - 0.15, at.y, at.z)
    const sag = start.clone().lerp(end, 0.5)
    sag.x -= 0.35
    sag.y = Math.max(0.12, Math.min(start.y, end.y) + 0.45)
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

/** Clumps of dust on the cooler that fly off when blown. */
function Dust({ blown }) {
  const group = useRef(null)
  const progress = useRef(blown ? 1 : 0)

  useFrame((_, delta) => {
    if (blown && progress.current < 1) progress.current = Math.min(1, progress.current + delta / 1.5)
    if (!blown) progress.current = 0
    const p = progress.current
    group.current.visible = p < 1
    group.current.children.forEach((clump, i) => {
      const { x, y, z } = clump.userData.home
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
      {range(70).map((i) => {
        // Most of it chokes the cooler, the rest lies on the power supply
        const onCooler = i < 54
        const home = new Vector3(
          (onCooler ? -0.85 : -1.2) + (spread(i) - 0.5) * (onCooler ? 1.4 : 1.6),
          onCooler ? 3.5 + (spread(i + 11) - 0.5) * 1.4 : 1.3 + spread(i + 11) * 0.12,
          (onCooler ? 0 : 0.3) + spread(i + 23) * 0.18,
        )
        return (
          <mesh key={i} position={home} userData={{ home }} raycast={() => null}>
            <dodecahedronGeometry args={[0.07 + spread(i + 31) * 0.1, 0]} />
            <meshStandardMaterial color={i % 3 ? '#a5968a' : '#7d6f66'} roughness={1} />
          </mesh>
        )
      })}
    </group>
  )
}

/** Scales its children in with a small bounce. */
function PopIn({ position, children }) {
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

function Sparkles() {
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
      {[
        [-1.5, 3.9],
        [0.4, 3.2],
        [1.6, 4.2],
        [-0.7, 1.9],
        [1.2, 1.1],
      ].map(([x, y]) => (
        <group key={x} position={[x, y, 1.2]}>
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
  // The object under a wrong drop, and the part that was dropped, flash red
  const glow = (id) => (flash && (flash.target === id || flash.item === id) ? DANGER : null)

  const part = (id, children) => (
    <Mover
      pose={parts[id].poses[at[id]]}
      held={held === id}
      heldScale={parts[id].heldScale}
      pointer={pointer}
      objectRef={id === 'plug' ? plug : undefined}
    >
      <Glow color={glow(id)}>{children}</Glow>
    </Mover>
  )

  return (
    <group>
      <Bench />
      <Glow color={glow('tray')}>
        <Tray />
      </Glow>
      <Case glow={glow} />
      <Board running={running} glow={glow} />
      <Dust blown={done.has('dust')} />

      {part('oldram', <RamStick faulty />)}
      {part('newram', <RamStick />)}
      {part('panel', <PanelModel clean={done.has('clean')} />)}
      {part('plug', <PlugModel />)}

      {/* wall outlet and cord */}
      <Block size={[0.75, 0.4, 0.6]} position={[OUTLET[0], 0.2, OUTLET[2]]} color="#fff2f8" radius={0.08} />
      <LiveCable plug={plug} />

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

      {done.has('clean') && <Sparkles />}
      <Monitor running={running} />
      {running && (
        <group>
          {/* stage lights from both sides */}
          <pointLight position={[-3.6, 3.6, 2.2]} color="#ff3d9a" intensity={34} distance={9} />
          <pointLight position={[3.4, 2.4, 2.2]} color="#ff3d9a" intensity={26} distance={8} />
          <pointLight position={[1.6, 5.4, 1.2]} color="#3ddc97" intensity={8} distance={4} />
        </group>
      )}

      {action && <ToolAction key={action.key} tool={action.item} spots={action.spots} />}
    </group>
  )
}
