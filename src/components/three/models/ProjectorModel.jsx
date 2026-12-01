import { EQUIPMENT } from '../../../data/equipment.js'
import { Block, Cylinder, Label, Layer, Part } from '../primitives.jsx'

const ON_Z_AXIS = [Math.PI / 2, 0, 0]
const FACING_BACK = [0, Math.PI, 0]

const range = (count) => Array.from({ length: count }, (_, i) => i)

export default function ProjectorModel({ activeId, onSelect }) {
  const part = (id) => {
    const { color, explode } = EQUIPMENT.projector.parts[id]
    return { id, activeId, onSelect, color, explode }
  }

  return (
    <group>
      <Block size={[8, 2.4, 5.4]} color="#fffbf6" radius={0.35} />
      <Layer offset={[0, 1.1, 0]}>
        <Block size={[7.4, 0.06, 4.8]} position={[0, 1.2, 0]} color="#f2e8da" radius={0.02} />
      </Layer>
      {[-3, 3].flatMap((px) =>
        [-1.9, 1.9].map((pz) => (
          <Cylinder key={`${px}-${pz}`} radius={0.3} height={0.3} position={[px, -1.32, pz]} color="#1b2c44" />
        )),
      )}

      <Label text="PROJECTOR" width={2.4} color="#8a8174" position={[1.5, 0.35, 2.72]} />
      {/* front exhaust */}
      <Layer offset={[0.5, 0, 1.3]}>
        {range(4).map((i) => (
          <Block key={i} size={[1.8, 0.08, 0.06]} position={[2.3, -0.25 - i * 0.2, 2.7]} color="#d6c6af" />
        ))}
      </Layer>

      <Part {...part('power')}>
        <Cylinder radius={0.36} height={0.14} position={[-2.4, 1.26, 1.2]} color="#ff3d9a" />
        <Cylinder radius={0.24} height={0.16} position={[-2.4, 1.28, 1.2]} color="#fffbf6" />
        <Block size={[0.07, 0.04, 0.22]} position={[-2.4, 1.38, 1.1]} color="#ff3d9a" />
        {range(3).map((i) => (
          <Cylinder key={i} radius={0.12} height={0.08} position={[-1.6 + i * 0.4, 1.25, 1.2]} color="#d6c6af" />
        ))}
      </Part>

      <Part {...part('lamp')}>
        <Block size={[2.2, 0.14, 1.8]} position={[1.9, 1.25, -0.6]} color="#e5d8c5" radius={0.05} />
        {[
          [0.95, -1.35],
          [2.85, 0.15],
        ].map(([px, pz]) => (
          <Cylinder key={px} radius={0.08} height={0.04} position={[px, 1.33, pz]} color="#7d8890" metalness={0.6} />
        ))}
        <Label text="LAMP" width={1.4} color="#5b6168" position={[1.9, 1.34, -0.6]} rotation={[-Math.PI / 2, 0, 0]} />
      </Part>

      <Part {...part('lens')}>
        <group position={[-1.9, -0.1, 2.7]} rotation={ON_Z_AXIS}>
          <Cylinder radius={1.08} height={0.45} position={[0, 0.15, 0]} color="#1b2c44" />
          <Cylinder radius={0.88} height={0.25} position={[0, 0.45, 0]} color="#7d93ad" metalness={0.6} roughness={0.3} />
          <Cylinder radius={0.74} height={0.28} position={[0, 0.47, 0]} color="#0f2239" />
          <Cylinder radius={0.46} height={0.3} position={[0, 0.49, 0]} color="#2c5f9e" metalness={0.5} roughness={0.15} />
        </group>
        <mesh position={[-2.1, 0.1, 3.36]}>
          <circleGeometry args={[0.12, 24]} />
          <meshBasicMaterial color="#dcf1ea" />
        </mesh>
      </Part>

      <Part {...part('filter')}>
        <Block size={[0.16, 1.7, 2.5]} position={[4.0, 0, 0.6]} color="#e5d8c5" radius={0.05} />
        {range(6).map((i) => (
          <Block key={i} size={[0.08, 0.1, 2.2]} position={[4.1, 0.62 - i * 0.25, 0.6]} color="#7d8890" />
        ))}
      </Part>

      <Part {...part('ports')}>
        <Block size={[2.6, 1, 0.08]} position={[0.6, -0.2, -2.72]} color="#e5d8c5" radius={0.03} />
        <Block size={[0.8, 0.3, 0.12]} position={[1.2, -0.2, -2.76]} color="#1b2c44" radius={0.03} />
        <Block size={[0.9, 0.42, 0.12]} position={[-0.05, -0.2, -2.76]} color="#2c5f9e" radius={0.05} />
        <Label text="HDMI  VGA" width={2.2} color="#5b6168" position={[0.6, 0.55, -2.73]} rotation={FACING_BACK} />
      </Part>
    </group>
  )
}
