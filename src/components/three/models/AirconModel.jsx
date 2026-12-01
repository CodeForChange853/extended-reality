import { EQUIPMENT } from '../../../data/equipment.js'
import { Block, Cable, Cylinder, Label, Part } from '../primitives.jsx'

const range = (count) => Array.from({ length: count }, (_, i) => i)

export default function AirconModel({ activeId, onSelect }) {
  const part = (id) => {
    const { color, explode } = EQUIPMENT.aircon.parts[id]
    return { id, activeId, onSelect, color, explode }
  }

  return (
    <group>
      <Block size={[8.6, 2.8, 2.2]} position={[0, 0.1, 0]} color="#f2edf4" radius={0.45} />
      <Block size={[8.64, 0.08, 2.24]} position={[0, -0.62, 0]} color="#ff3d9a" radius={0.03} />

      {/* cooling fins, uncovered when the front cover comes away */}
      {range(40).map((i) => (
        <Block key={i} size={[0.07, 1.4, 0.02]} position={[-3.7 + i * 0.19, 0.4, 1.105]} color="#9fc3dc" metalness={0.6} />
      ))}

      <Part {...part('filter')}>
        <Block size={[7.4, 0.1, 1.5]} position={[0, 1.5, 0]} color="#c9c1cf" radius={0.04} />
        {range(18).map((i) => (
          <Block key={i} size={[0.12, 0.08, 1.35]} position={[-3.5 + i * 0.41, 1.54, 0]} color="#6d6474" />
        ))}
      </Part>

      <Part {...part('panel')}>
        <Block size={[7.9, 1.6, 0.14]} position={[0, 0.4, 1.12]} color="#e0d9e5" radius={0.06} />
        <Label text="CARRIER" width={1.8} color="#6d6474" position={[-2.3, 0.75, 1.21]} />
        <Label text="18°C" width={1} color="#2c5f9e" position={[2.9, 0.1, 1.21]} />
      </Part>

      <Part {...part('louver')}>
        <Block size={[7.4, 0.18, 0.5]} position={[0, -0.98, 1.05]} rotation={[0.5, 0, 0]} color="#a79eae" radius={0.07} />
        <Block size={[7.2, 0.32, 0.1]} position={[0, -1.0, 0.85]} color="#2a2230" />
      </Part>

      <Part {...part('coil')}>
        <Block size={[0.12, 1.7, 1.4]} position={[-4.28, 0.35, 0.15]} color="#2a2230" radius={0.04} />
        {range(8).map((i) => (
          <Block key={i} size={[0.07, 1.5, 0.07]} position={[-4.36, 0.35, -0.42 + i * 0.165]} color="#9fc3dc" metalness={0.6} />
        ))}
      </Part>

      <Part {...part('drain')}>
        <Cable color="#8b8291" radius={0.13} points={[[-3.9, -1.2, 0.6], [-3.85, -1.75, 0.85], [-3.2, -2.05, 0.85], [-2.4, -2.15, 0.7]]} />
      </Part>

      <Part {...part('power')}>
        <Block size={[0.16, 0.7, 0.7]} position={[4.28, -0.3, 0.2]} color="#2a2230" radius={0.05} />
        <Cable color="#14101a" radius={0.1} points={[[4.35, -0.3, 0.2], [4.75, -0.7, 0.2], [4.55, -1.5, 0], [4.8, -2.1, -0.3]]} />
        <Cylinder radius={0.09} height={0.1} rotation={[0, 0, Math.PI / 2]} position={[4.38, -0.12, 0.35]} color="#ff6a4d" />
      </Part>
    </group>
  )
}
