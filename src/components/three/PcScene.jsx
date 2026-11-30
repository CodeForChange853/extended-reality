import { Billboard } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import { CatmullRomCurve3, Vector3 } from 'three'
import { TRAINING_PARTS } from '../../data/training.js'
import { Block, Cylinder, Label, Part } from './primitives.jsx'

const FACE_FRONT = [Math.PI / 2, 0, 0]
const ACCENT = '#ff3d9a'
const SUCCESS = '#2fc59f'
const DANGER = '#ff3b1f'

const range = (count) => Array.from({ length: count }, (_, i) => i)

function Cable({ points, color, radius = 0.07 }) {
  const curve = useMemo(
    () => new CatmullRomCurve3(points.map((point) => new Vector3(...point))),
    [JSON.stringify(points)],
  )
  return (
    <mesh>
      <tubeGeometry args={[curve, 40, radius, 10]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

/** A fan that spins once the computer is running. */
function Fan({ position, radius, running }) {
  const blades = useRef(null)
  useFrame((_, delta) => {
    if (running) blades.current.rotation.z -= delta * 14
  })

  return (
    <group position={position}>
      <Cylinder radius={radius} height={0.12} rotation={FACE_FRONT} color="#1b2c44" />
      <group ref={blades} position={[0, 0, 0.1]}>
        {range(6).map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
            <Block size={[radius * 0.28, radius * 0.7, 0.04]} position={[0, radius * 0.45, 0]} rotation={[0, 0.5, 0.3]} color="#d9dee2" />
          </group>
        ))}
        <Cylinder radius={radius * 0.2} height={0.1} rotation={FACE_FRONT} color={ACCENT} />
      </group>
    </group>
  )
}

/** Glowing marker on a part. It never reveals which part comes next. */
function Hotspot({ id, done, flash, hovered, onPick, onHover }) {
  const ring = useRef(null)
  const { name, spot } = TRAINING_PARTS[id]
  const color = flash ? DANGER : done ? SUCCESS : ACCENT
  // Tooltip shaped to the name: each monospace character is about 48 of 128 units tall
  const aspect = (name.length * 48 + 64) / 128

  useFrame(() => {
    const pulse = done ? 1 : 1 + 0.18 * Math.sin(performance.now() / 260)
    ring.current.scale.setScalar(hovered || flash ? 1.35 : pulse)
  })

  return (
    <group position={spot}>
      <Billboard>
        <group ref={ring}>
          <mesh raycast={() => null} renderOrder={10}>
            <ringGeometry args={[0.15, 0.22, 32]} />
            <meshBasicMaterial color={color} transparent depthTest={false} />
          </mesh>
          <mesh raycast={() => null} renderOrder={10}>
            <circleGeometry args={[done ? 0.12 : 0.07, 24]} />
            <meshBasicMaterial color={color} transparent depthTest={false} />
          </mesh>
        </group>
        {/* A larger invisible target, easier to hit with a mouse or VR controller */}
        <mesh
          name={`hotspot-${id}`}
          onClick={(event) => {
            if (event.delta > 6) return
            event.stopPropagation()
            onPick(id)
          }}
          onPointerOver={(event) => {
            event.stopPropagation()
            document.body.style.cursor = 'pointer'
            onHover(id)
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
            onHover(null)
          }}
        >
          <circleGeometry args={[0.34, 20]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {hovered && (
          <group position={[0, 0.5, 0.02]}>
            <mesh raycast={() => null} renderOrder={11}>
              <planeGeometry args={[aspect * 0.32 + 0.06, 0.38]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.92} depthTest={false} />
            </mesh>
            <Label text={name.toUpperCase()} width={aspect * 0.32} aspect={aspect} overlay />
          </group>
        )}
      </Billboard>
    </group>
  )
}

function Workbench() {
  return (
    <group>
      <Block size={[9.6, 0.3, 5]} position={[0, -0.16, 0.4]} color="#3b2b40" radius={0.06} />
      {[-4.4, 4.4].flatMap((px) =>
        [-1.7, 2.5].map((pz) => (
          <Block key={`${px}-${pz}`} size={[0.3, 2.6, 0.3]} position={[px, -1.6, pz]} color="#241a28" />
        )),
      )}
      {/* anti-static mat */}
      <Block size={[5.6, 0.04, 3]} position={[0, 0.01, 0.2]} color="#b8326f" radius={0.015} />
      {/* screwdriver */}
      <group position={[-3.5, 0.14, 2]} rotation={[0, 0.5, Math.PI / 2]}>
        <Cylinder radius={0.13} height={0.7} color={ACCENT} />
        <Cylinder radius={0.04} height={0.8} position={[0, 0.7, 0]} color="#b9c2c9" metalness={0.7} />
      </group>
    </group>
  )
}

function Case() {
  const steel = { color: '#8f9ba6', metalness: 0.45, roughness: 0.5 }
  return (
    <group>
      <Block size={[4.3, 4.6, 0.12]} position={[0, 2.4, -0.9]} color="#56636f" metalness={0.4} />
      <Block size={[4.3, 0.14, 1.9]} position={[0, 0.14, 0]} {...steel} />
      <Block size={[4.3, 0.14, 1.9]} position={[0, 4.7, 0]} {...steel} />
      <Block size={[0.14, 4.6, 1.9]} position={[-2.15, 2.4, 0]} {...steel} />
      <Block size={[0.14, 4.6, 1.9]} position={[2.15, 2.4, 0]} {...steel} />
    </group>
  )
}

export default function PcScene({ done, wrongPart, onPick }) {
  const [hovered, setHovered] = useState(null)
  const has = (id) => done.includes(id)
  const running = has('power')
  const part = (id) => ({
    id,
    color: wrongPart === id ? DANGER : ACCENT,
    activeId: wrongPart === id ? id : hovered,
    onSelect: onPick,
  })

  return (
    <group>
      <Workbench />
      <Case />

      {/* motherboard */}
      <Block size={[3.3, 3.5, 0.1]} position={[-0.3, 2.8, -0.78]} color="#2f6f68" />
      {range(5).map((i) => (
        <Block key={i} size={[1.1, 0.03, 0.02]} position={[-0.9, 1.3 + i * 0.12, -0.72]} color="#6fb0a3" />
      ))}

      <Part {...part('cooler')}>
        <Block size={[1.25, 1.25, 0.5]} position={[-0.85, 3.5, -0.48]} color="#b9c2c9" metalness={0.6} />
        <Fan position={[-0.85, 3.5, -0.16]} radius={0.55} running={running} />
      </Part>

      {/* memory: the second module sits high until it is reseated */}
      <Part {...part('ram')}>
        {[0.28, 0.5, 0.72].map((px, i) => (
          <group key={px}>
            <Block size={[0.14, 1.5, 0.12]} position={[px, 3.55, -0.68]} color="#1b2c44" />
            {i < 2 && (
              <Block
                size={[0.08, 1.35, 0.42]}
                position={[px, 3.55, i === 1 && !has('ram') ? -0.22 : -0.45]}
                rotation={[0, 0, i === 1 && !has('ram') ? 0.08 : 0]}
                color={i === 1 ? '#f0a53a' : '#2c5f9e'}
              />
            )}
          </group>
        ))}
      </Part>

      {/* 24-pin socket and cable */}
      <Part {...part('atx')}>
        <Block size={[0.3, 1, 0.24]} position={[1.15, 2.55, -0.62]} color="#fffbf6" />
        <Block
          size={[0.3, 0.95, 0.3]}
          position={has('atx') ? [1.15, 2.55, -0.38] : [1.5, 2.3, 0.05]}
          rotation={[0, 0, has('atx') ? 0 : -0.35]}
          color="#e5d8c5"
          radius={0.04}
        />
        {[-0.18, 0, 0.18].map((offset, i) => (
          <Cable
            key={offset}
            radius={0.05}
            color={['#f0c419', '#cf4532', '#1b2c44'][i]}
            points={
              has('atx')
                ? [[-0.7, 1.05, 0], [0.7, 1.35 + offset, 0.35], [1.7, 2 + offset, 0], [1.2, 2.55 + offset, -0.3]]
                : [[-0.7, 1.05, 0], [0.8, 1.2 + offset, 0.55], [1.8, 1.7 + offset, 0.45], [1.55, 2.28 + offset, 0.15]]
            }
          />
        ))}
      </Part>

      <Part {...part('gpu')}>
        <Block size={[2.5, 0.3, 0.9]} position={[-0.75, 2.05, -0.3]} color="#1b2c44" radius={0.05} />
        <Fan position={[-1.35, 2.05, 0.18]} radius={0.13} running={running} />
        <Fan position={[-0.35, 2.05, 0.18]} radius={0.13} running={running} />
        <Block size={[0.12, 0.7, 0.9]} position={[-2.02, 2.05, -0.3]} color="#b9c2c9" metalness={0.6} />
      </Part>

      <Part {...part('cmos')}>
        <Cylinder radius={0.24} height={0.12} rotation={FACE_FRONT} position={[0.45, 1.55, -0.65]} color="#d9dee2" metalness={0.75} />
        <Label text="3V" width={0.55} color="#0f2239" position={[0.45, 1.55, -0.58]} />
      </Part>

      <Part {...part('psu')}>
        <Block size={[1.7, 1.05, 1.4]} position={[-1.2, 0.74, -0.12]} color="#26313d" radius={0.07} />
        <Label text="PSU 500W" width={1.35} position={[-1.2, 0.5, 0.6]} />
      </Part>

      <Part {...part('drive')}>
        <Block size={[1.35, 0.5, 1.3]} position={[1.3, 0.9, -0.15]} color="#b9c2c9" metalness={0.55} radius={0.05} />
        <Label text="HDD 1TB" width={1.05} color="#0f2239" position={[1.3, 0.9, 0.52]} />
      </Part>

      <Part {...part('power')}>
        <Block size={[0.12, 0.8, 0.7]} position={[2.24, 4.15, 0.3]} color="#26313d" radius={0.04} />
        <Cylinder radius={0.18} height={0.14} rotation={[0, 0, Math.PI / 2]} position={[2.32, 4.15, 0.35]} color="#d9dee2" metalness={0.6} />
        <mesh position={[2.32, 3.88, 0.55]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color={running ? '#3ddc97' : '#56636f'} />
        </mesh>
      </Part>
      {running && <pointLight position={[0, 3, 0.8]} color="#3ddc97" intensity={6} distance={5} />}

      {/* wall outlet and power cord */}
      <Part {...part('cord')}>
        <Block size={[0.9, 0.4, 0.7]} position={[-4.1, 0.2, 0.6]} color="#fffbf6" radius={0.08} />
        <Block
          size={[0.3, 0.36, 0.42]}
          position={has('cord') ? [-3.15, 0.2, 1.55] : [-2.36, 0.75, 0.1]}
          color="#111c2b"
          radius={0.05}
        />
        <Cable
          color="#111c2b"
          radius={0.09}
          points={
            has('cord')
              ? [[-4, 0.4, 0.6], [-3.8, 0.9, 1], [-3.45, 0.3, 1.6], [-3.2, 0.2, 1.55]]
              : [[-4, 0.4, 0.6], [-3.5, 1.15, 0.5], [-2.8, 0.95, 0.3], [-2.4, 0.75, 0.1]]
          }
        />
      </Part>

      {/* wrist strap: on the bench, then clipped to the case */}
      <Part {...part('strap')}>
        <mesh position={[3.2, 0.14, 1.35]} rotation={FACE_FRONT}>
          <torusGeometry args={[0.42, 0.11, 14, 36]} />
          <meshStandardMaterial color={has('strap') ? SUCCESS : '#2c5f9e'} roughness={0.8} />
        </mesh>
        <Block size={[0.3, 0.14, 0.22]} position={[3.62, 0.14, 1.35]} color="#fdd27f" />
        <Cable
          color="#fdd27f"
          radius={0.035}
          points={
            has('strap')
              ? [[3.65, 0.2, 1.35], [3.2, 0.9, 1.2], [2.6, 1.4, 1], [2.2, 1.5, 0.8]]
              : [[3.65, 0.2, 1.35], [4.1, 0.12, 1.7], [3.5, 0.1, 2.2], [3, 0.1, 2]]
          }
        />
        {has('strap') && <Block size={[0.16, 0.24, 0.24]} position={[2.22, 1.5, 0.8]} color="#cf4532" />}
      </Part>

      {Object.keys(TRAINING_PARTS).map((id) => (
        <Hotspot
          key={id}
          id={id}
          done={has(id)}
          flash={wrongPart === id}
          hovered={hovered === id}
          onPick={onPick}
          onHover={setHovered}
        />
      ))}
    </group>
  )
}
