/** The projector repair job in 3D. What it shows follows entirely from the props. */
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  NormalBlending,
  SRGBColorSpace,
} from 'three'
import { BENCH_JOBS } from '../../../data/bench.js'
import { useTheme } from '../../../lib/theme.js'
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

const OUTLET = [-2.75, 0.2, -1.55]
const BODY = '#e3dce8'
const LENS = [-0.7, 1.82, -0.35]
const SCREEN = { width: 5.1, height: 2.7, centre: [0, 3.65, -1.55] }
// Added light cannot be seen against a pale page, so the light theme tints the beam instead
const BEAMS = {
  dark: { color: '#ffd9ea', opacity: 0.11, blending: AdditiveBlending },
  light: { color: '#ff3d9a', opacity: 0.17, blending: NormalBlending },
}
const FILTER_DUST = scatter(30, [0, 0, 0.08], [1.4, 0.85, 0.06])
// Seen from above, so they are drawn flat and turned to face up
const FINGERPRINTS = [
  [-0.2, 0.08, 0, 0.15],
  [0.16, -0.12, 0, 0.12],
  [0.08, 0.2, 0, 0.09],
]

function Body({ glow }) {
  return (
    <group>
      <Block size={[4.4, 1.5, 2.4]} position={[0, 0.8, 0]} color={BODY} radius={0.16} />
      <Block size={[4.44, 0.07, 2.44]} position={[0, 0.16, 0]} color="#ff3d9a" radius={0.02} />
      {/* openings behind the lamp cover and the filter */}
      <Glow color={glow('bay') ?? glow('hatch')}>
        <Block size={[1.45, 1.02, 0.03]} position={[1, 0.8, 1.2]} color="#14101a" />
      </Glow>
      <Glow color={glow('grille')}>
        <Block size={[1.65, 1.08, 0.03]} position={[-1.05, 0.75, 1.2]} color="#14101a" />
      </Glow>
      {/* lens, facing up and back towards the screen */}
      <Cylinder radius={0.62} height={0.18} position={[LENS[0], 1.6, LENS[2]]} color="#1b2c44" />
      <Glow color={glow('lens')}>
        <Cylinder radius={0.46} height={0.2} position={[LENS[0], 1.68, LENS[2]]} color="#2c5f9e" metalness={0.5} roughness={0.15} />
      </Glow>
      <Glow color={glow('socket')}>
        <Block size={[0.14, 0.56, 0.62]} position={[-2.22, 0.6, 0.2]} color="#26313d" radius={0.04} />
      </Glow>
      <Label text="EPSON" width={1.2} color="#4a4054" position={[0.55, 1.57, 0.75]} rotation={[-Math.PI / 2, 0, 0]} />
    </group>
  )
}

function CoverModel() {
  return (
    <group>
      <Block size={[1.55, 1.1, 0.08]} color="#c4bacb" radius={0.03} />
      {range(3).map((i) => (
        <Block key={i} size={[0.9, 0.06, 0.03]} position={[0, -0.12 - i * 0.14, 0.05]} color="#4a4054" />
      ))}
      <Label text="LAMP" width={0.85} color="#4a4054" position={[0, 0.24, 0.06]} />
    </group>
  )
}

function LampModel({ fresh }) {
  return (
    <group>
      <Block size={[1.1, 0.7, 0.22]} color={fresh ? '#2fc59f' : '#5b5360'} radius={0.06} />
      <mesh position={[0, 0, 0.13]} raycast={() => null}>
        <circleGeometry args={[0.25, 28]} />
        <meshBasicMaterial color={fresh ? '#fff6c9' : '#241407'} />
      </mesh>
      <Block size={[0.14, 0.44, 0.16]} position={[-0.58, 0, 0]} color="#fdd27f" metalness={0.5} />
    </group>
  )
}

function FilterModel({ clean }) {
  return (
    <group>
      {[-0.46, 0.46].map((y) => (
        <Block key={y} size={[1.55, 0.09, 0.09]} position={[0, y, 0]} color="#8d8398" />
      ))}
      {range(9).map((i) => (
        <Block key={i} size={[0.06, 0.95, 0.05]} position={[-0.74 + i * 0.185, 0, 0]} color="#8d8398" />
      ))}
      <Dust clumps={FILTER_DUST} gone={clean} />
    </group>
  )
}

/** The slide shown once the projector works. */
function usePicture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1020
    canvas.height = 540
    const context = canvas.getContext('2d')
    const sky = context.createLinearGradient(0, 0, 1020, 540)
    sky.addColorStop(0, '#ff7cba')
    sky.addColorStop(0.5, '#cf0f70')
    sky.addColorStop(1, '#3d1530')
    context.fillStyle = sky
    context.fillRect(0, 0, 1020, 540)
    context.fillStyle = '#ffffff'
    context.textAlign = 'center'
    context.font = '700 104px "Barlow Semi Condensed", sans-serif'
    context.fillText('XR FIELDASSIST', 510, 250)
    context.font = '600 52px "Barlow", sans-serif'
    context.fillText('Guide · Repair · Train · Report', 510, 345)
    context.font = '72px sans-serif'
    context.fillText('♥', 510, 455)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 8
    return result
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

/** A cone of light from the lens to the corners of the screen. */
function useBeam() {
  const geometry = useMemo(() => {
    const [x, y, z] = SCREEN.centre
    const w = SCREEN.width / 2
    const h = SCREEN.height / 2
    const corners = [
      [x - w, y - h, z],
      [x + w, y - h, z],
      [x + w, y + h, z],
      [x - w, y + h, z],
    ]
    const points = corners.flatMap((corner, i) => [...LENS, ...corner, ...corners[(i + 1) % 4]])
    const result = new BufferGeometry()
    result.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
    return result
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

function Screen({ running }) {
  const picture = usePicture()
  const beam = useBeam()
  const glow = BEAMS[useTheme()]
  const image = useRef(null)
  const light = useRef(null)
  const age = useRef(0)

  useFrame(({ clock }, delta) => {
    age.current = running ? Math.min(1, age.current + delta / 1.2) : 0
    image.current.opacity = age.current
    light.current.opacity = age.current * (glow.opacity + Math.sin(clock.elapsedTime * 9) * 0.012)
  })

  return (
    <group>
      {[-2.5, 2.5].map((x) => (
        <Block key={x} size={[0.14, 2.4, 0.14]} position={[x, 1.2, -1.72]} color="#4a3550" />
      ))}
      <Block size={[5.4, 3, 0.12]} position={[0, 3.65, -1.66]} color="#4a3550" radius={0.04} />
      <mesh position={[0, 3.65, -1.585]} raycast={() => null}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial color="#17111b" />
      </mesh>
      {!running && <Label text="DIM PICTURE" width={2.6} aspect={5} color="#4f4352" position={[0, 3.65, -1.57]} />}
      <mesh position={SCREEN.centre} raycast={() => null}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial ref={image} map={picture} transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh geometry={beam} visible={running} raycast={() => null}>
        <meshBasicMaterial
          ref={light}
          color={glow.color}
          transparent
          opacity={0}
          depthWrite={false}
          side={DoubleSide}
          blending={glow.blending}
        />
      </mesh>
    </group>
  )
}

export default function ProjectorBench({ done, at, held, pointer, flash, action }) {
  const plug = useRef(null)
  const running = done.has('start')
  const glow = glowFor(flash)
  const moving = { job: BENCH_JOBS.projector, at, held, pointer, glow }

  return (
    <group>
      <Table />
      <Tray glow={glow} />
      <Screen running={running} />
      <Body glow={glow} />
      <group position={[LENS[0], 1.795, LENS[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <Grime smudges={FINGERPRINTS} clean={done.has('lens')} />
      </group>
      {running && (
        <mesh position={[LENS[0], 1.81, LENS[2]]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <circleGeometry args={[0.34, 28]} />
          <meshBasicMaterial color="#fff6e8" />
        </mesh>
      )}

      <MovingPart {...moving} id="oldlamp">
        <LampModel />
      </MovingPart>
      <MovingPart {...moving} id="newlamp">
        <LampModel fresh />
      </MovingPart>
      <MovingPart {...moving} id="cover">
        <CoverModel />
      </MovingPart>
      <MovingPart {...moving} id="filter">
        <FilterModel clean={done.has('wash')} />
      </MovingPart>
      <MovingPart {...moving} id="plug" objectRef={plug}>
        <PlugModel />
      </MovingPart>

      <Block size={[0.75, 0.4, 0.6]} position={OUTLET} color="#fff2f8" radius={0.08} />
      <LiveCable from={OUTLET} plug={plug} />

      <Glow color={glow('button')}>
        <Cylinder radius={0.2} height={0.14} position={[1.55, running ? 1.57 : 1.61, 0.35]} color="#ff3d9a" />
      </Glow>

      {running && (
        <group>
          <Sparkles spots={[[-2.8, 4.6, -1.3], [2.8, 2.7, -1.3], [2.4, 1.6, 1.5]]} />
          <pointLight position={[-3.6, 3, 2.2]} color="#ff3d9a" intensity={26} distance={9} />
          <pointLight position={[3.4, 2.4, 2.2]} color="#ffd9ea" intensity={16} distance={8} />
        </group>
      )}

      {action && <ToolAction key={action.id} {...action} />}
    </group>
  )
}
