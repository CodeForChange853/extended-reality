import { EQUIPMENT } from '../../../data/equipment.js'
import { Block, Cylinder, Label, Layer, Part } from '../primitives.jsx'

// Ports sit on the +z panel. x() maps the panel's plan coordinates to model units.
const x = (value) => (value - 400) / 70
const FACE = 2.2
const ON_X_AXIS = [Math.PI / 2, 0, 0]

const range = (count) => Array.from({ length: count }, (_, i) => i)

function Socket({ position, size, color, hole = [size[0] * 0.62, size[1] * 0.55] }) {
  return (
    <group position={position}>
      <Block size={[size[0], size[1], 0.16]} color={color} radius={0.04} />
      <Block size={[hole[0], hole[1], 0.04]} position={[0, -0.02, 0.08]} color="#111c2b" />
    </group>
  )
}

export default function RouterModel({ activeId, onSelect }) {
  const part = (id) => {
    const { color, explode } = EQUIPMENT.router.parts[id]
    return { id, activeId, onSelect, color, explode }
  }

  return (
    <group>
      <Block size={[8.86, 2.5, 4.4]} color="#2b4058" radius={0.18} />
      <Layer offset={[0, 2, 0]}>
        <Block size={[8.4, 0.08, 3.9]} position={[0, 1.27, 0]} color="#4c6079" radius={0.03} />
        {range(7).map((i) => (
          <Block key={i} size={[6.4, 0.03, 0.1]} position={[0, 1.32, -1.35 + i * 0.45]} color="#1b2c44" />
        ))}
      </Layer>
      {[-3.7, 3.7].flatMap((px) =>
        [-1.6, 1.6].map((pz) => (
          <Cylinder key={`${px}-${pz}`} radius={0.28} height={0.22} position={[px, -1.36, pz]} color="#1b2c44" />
        )),
      )}

      {/* antennas */}
      {[-3.5, 3.5].map((px) => (
        <Layer key={px} offset={[px < 0 ? -1 : 1, 1.1, -0.6]}>
          <group position={[px, 0.7, -2.35]} rotation={[0, 0, px < 0 ? 0.18 : -0.18]}>
            <Cylinder radius={0.22} height={0.3} rotation={ON_X_AXIS} color="#1b2c44" />
            <Cylinder radius={0.12} height={2.6} position={[0, 1.4, -0.12]} color="#111c2b" />
          </group>
        </Layer>
      ))}

      <Label text="NETWORK ROUTER" width={2.8} color="#bcd6cd" position={[-2.7, 0.85, FACE + 0.02]} />

      <Part {...part('leds')}>
        <Block size={[2, 0.4, 0.06]} position={[x(592), 0.8, FACE]} color="#1b2c44" radius={0.02} />
        {['#3ddc97', '#3ddc97', '#f0a53a', '#3ddc97', '#6b7f96'].map((color, i) => (
          <mesh key={i} position={[x(548 + i * 22), 0.8, FACE + 0.07]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshBasicMaterial color={color} />
          </mesh>
        ))}
      </Part>

      <Part {...part('power')}>
        <Socket position={[x(150), -0.2, FACE + 0.04]} size={[0.82, 0.82]} color="#7d93ad" hole={[0.56, 0.56]} />
        {[-0.14, 0.14].map((offset) => (
          <Block key={offset} size={[0.07, 0.22, 0.04]} position={[x(150) + offset, -0.16, FACE + 0.15]} color="#d9dee2" metalness={0.6} />
        ))}
        <Block size={[0.4, 0.66, 0.2]} position={[x(213), -0.2, FACE + 0.06]} color="#cf4532" radius={0.05} />
        <Block size={[0.05, 0.18, 0.04]} position={[x(213), -0.05, FACE + 0.17]} color="#fffbf6" />
      </Part>

      <Part {...part('reset')}>
        <Cylinder radius={0.18} height={0.08} rotation={ON_X_AXIS} position={[x(270), -0.5, FACE + 0.02]} color="#fdd27f" />
        <Cylinder radius={0.08} height={0.12} rotation={ON_X_AXIS} position={[x(270), -0.5, FACE + 0.04]} color="#cf4532" />
        <Label text="RESET" width={0.8} color="#bcd6cd" position={[x(270), -0.95, FACE + 0.02]} />
      </Part>

      <Part {...part('console')}>
        <Socket position={[x(345), -0.2, FACE + 0.04]} size={[0.7, 0.64]} color="#8fd0dd" />
        <Label text="CONSOLE" width={0.95} color="#bcd6cd" position={[x(345), -0.95, FACE + 0.02]} />
      </Part>

      <Part {...part('wan')}>
        <Socket position={[x(430), -0.2, FACE + 0.04]} size={[0.78, 0.76]} color="#f0a53a" />
        <Label text="WAN" width={0.9} color="#bcd6cd" position={[x(430), -0.95, FACE + 0.02]} />
      </Part>

      <Part {...part('lan')}>
        {range(4).map((i) => (
          <Socket key={i} position={[x(512 + i * 46), -0.2, FACE + 0.04]} size={[0.56, 0.7]} color="#b9c2c9" />
        ))}
        <Label text="LAN 1-4" width={1.4} color="#bcd6cd" position={[x(581), -0.95, FACE + 0.02]} />
      </Part>
    </group>
  )
}
