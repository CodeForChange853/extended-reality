import { EQUIPMENT } from '../../../data/equipment.js'
import { Block, Cylinder, Label, Layer, Part } from '../primitives.jsx'

const range = (count) => Array.from({ length: count }, (_, i) => i)

export default function PrinterModel({ activeId, onSelect }) {
  const part = (id) => {
    const { color, explode } = EQUIPMENT.printer.parts[id]
    return { id, activeId, onSelect, color, explode }
  }

  return (
    <group>
      <Block size={[7, 2.8, 5]} color="#ece6ef" radius={0.3} />
      <Block size={[7.04, 0.12, 5.04]} position={[0, -0.28, 0]} color="#ff3d9a" radius={0.04} />
      {[-2.8, 2.8].flatMap((x) =>
        [-1.9, 1.9].map((z) => (
          <Cylinder key={`${x}${z}`} radius={0.26} height={0.2} position={[x, -1.45, z]} color="#1b2c44" />
        )),
      )}
      <Label text="LASERJET" width={2.2} color="#5b5360" position={[-0.9, 1.0, 2.52]} />

      <Part {...part('cover')}>
        <Block size={[6.3, 0.45, 3.4]} position={[0, 1.6, -0.6]} color="#c9c1cf" radius={0.18} />
        {/* output slot */}
        <Block size={[4.2, 0.06, 0.4]} position={[0, 1.84, -1.4]} color="#2a2230" radius={0.02} />
      </Part>

      {/* the openings seen when the toner door and paper tray come away */}
      <Block size={[4.2, 0.75, 0.02]} position={[0.2, 0.42, 2.505]} color="#2a2230" />
      <Block size={[5.2, 0.62, 0.02]} position={[0, -0.85, 2.505]} color="#2a2230" />

      {/* control panel */}
      <Layer offset={[1.2, 1.5, 0.5]}>
        <Block size={[1.9, 0.14, 1]} position={[2.2, 1.45, 1.7]} color="#2a2230" radius={0.05} />
        <Block size={[1, 0.04, 0.5]} position={[1.95, 1.53, 1.7]} color="#5b9df0" />
        <Cylinder radius={0.17} height={0.12} position={[2.8, 1.55, 1.7]} color="#ff3d9a" />
      </Layer>

      <Part {...part('toner')}>
        <Block size={[4.4, 0.85, 0.18]} position={[0.2, 0.42, 2.52]} color="#b8afbf" radius={0.06} />
        <Block size={[3.4, 0.45, 0.2]} position={[0.2, 0.42, 2.58]} color="#241c2a" radius={0.06} />
        <Label text="TONER" width={1.5} color="#ffb3d6" position={[-0.4, 0.42, 2.69]} />
      </Part>

      <Part {...part('tray')}>
        <Block size={[5.4, 0.75, 0.55]} position={[0, -0.85, 2.5]} color="#c9c1cf" radius={0.1} />
        <Block size={[1.8, 0.14, 0.1]} position={[0, -0.85, 2.8]} color="#2a2230" radius={0.04} />
        <Block size={[4.4, 0.06, 0.5]} position={[0, -0.44, 2.72]} color="#ffffff" />
      </Part>

      <Part {...part('power')}>
        <Block size={[0.5, 0.5, 0.14]} position={[-2.65, 0.75, 2.52]} color="#2a2230" radius={0.08} />
        <Block size={[0.2, 0.3, 0.1]} position={[-2.65, 0.75, 2.6]} color="#2fc59f" radius={0.04} />
      </Part>

      <Part {...part('ports')}>
        <Block size={[2.6, 0.9, 0.08]} position={[-1.7, -0.35, -2.52]} color="#c9c1cf" radius={0.03} />
        <Block size={[0.5, 0.45, 0.12]} position={[-2.3, -0.35, -2.55]} color="#2a2230" radius={0.03} />
        <Block size={[0.75, 0.4, 0.12]} position={[-1.2, -0.35, -2.55]} color="#2c5f9e" radius={0.05} />
      </Part>

      {/* side vents */}
      <Layer offset={[1.3, 0, 0]}>
        {range(5).map((i) => (
          <Block key={i} size={[0.06, 0.09, 2.2]} position={[3.52, 0.65 - i * 0.22, 0]} color="#a79eae" />
        ))}
      </Layer>
    </group>
  )
}
