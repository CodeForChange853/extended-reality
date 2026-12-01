import { EQUIPMENT } from '../../../data/equipment.js'
import { Block, Cylinder, Label, Layer, Part } from '../primitives.jsx'

// The board is laid out on a 70-units-per-model-unit plan, centred on (394, 292)
const SCALE = 70
const x = (value) => (value - 394) / SCALE
const z = (value) => (value - 292) / SCALE
const TOP = 0.1
const FLAT = [-Math.PI / 2, 0, 0]

const range = (count) => Array.from({ length: count }, (_, i) => i)

/** A box standing on the board, described by its plan rectangle. */
function Chip({ plan: [left, top, width, depth], height, lift = 0, ...props }) {
  return (
    <Block
      size={[width / SCALE, height, depth / SCALE]}
      position={[x(left + width / 2), TOP + lift + height / 2, z(top + depth / 2)]}
      {...props}
    />
  )
}

export default function MotherboardModel({ activeId, onSelect }) {
  const part = (id) => {
    const { color, explode } = EQUIPMENT.motherboard.parts[id]
    return { id, activeId, onSelect, color, explode }
  }

  return (
    <group>
      <Block size={[488 / SCALE, 0.2, 496 / SCALE]} color="#2f6f68" radius={0.08} />

      {/* copper traces */}
      {[
        [180, 330, 90, 3],
        [270, 354, 96, 3],
        [180, 350, 60, 3],
        [260, 374, 80, 3],
        [430, 316, 70, 3],
        [468, 120, 3, 50],
        [470, 478, 90, 3],
        [200, 500, 150, 3],
      ].map((plan) => (
        <Chip key={plan.join()} plan={plan} height={0.012} color="#6fb0a3" />
      ))}

      {/* mounting holes */}
      {[
        [170, 64],
        [618, 64],
        [170, 520],
        [618, 520],
      ].map(([cx, cz]) => (
        <mesh key={`${cx}-${cz}`} position={[x(cx), TOP + 0.01, z(cz)]} rotation={FLAT}>
          <ringGeometry args={[0.06, 0.13, 24]} />
          <meshStandardMaterial color="#c9a96a" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}

      <Part {...part('rearIO')}>
        {range(4).map((i) => (
          <group key={i}>
            <Chip plan={[132, 80 + i * 52, 52, 40]} height={0.7} color="#b9c2c9" metalness={0.5} roughness={0.4} radius={0.04} />
            <Block size={[0.04, 0.32, 0.36]} position={[x(131), TOP + 0.36, z(100 + i * 52)]} color="#111c2b" />
          </group>
        ))}
      </Part>

      <Layer offset={[0, 1.1, -0.8]}>
        {/* capacitors */}
        {range(6).map((i) => (
          <group key={i} position={[x(224 + i * 26), TOP, z(82)]}>
            <Cylinder radius={0.13} height={0.44} position={[0, 0.22, 0]} color="#1b2c44" />
            <Cylinder radius={0.12} height={0.04} position={[0, 0.46, 0]} color="#d9dee2" metalness={0.6} />
          </group>
        ))}
      </Layer>

      {/* CPU socket and processor */}
      <Layer offset={[-0.3, 1, 0]}>
        <Chip plan={[240, 110, 140, 140]} height={0.14} color="#e5d8c5" radius={0.04} />
      </Layer>
      <Layer offset={[-0.3, 2.4, 0]}>
        <Chip plan={[262, 132, 96, 96]} height={0.16} lift={0.14} color="#9aa5ad" metalness={0.65} roughness={0.3} radius={0.03} />
        <Label text="CPU" width={1.1} color="#0f2239" position={[x(310), TOP + 0.31, z(180)]} rotation={FLAT} />
      </Layer>

      <Part {...part('ram')}>
        {range(4).map((i) => {
          const left = 448 + i * 28
          return (
            <group key={i}>
              <Chip plan={[left, 90, 16, 200]} height={0.18} color="#1b2c44" />
              <Chip plan={[left + 5, 100, 6, 180]} height={0.56} lift={0.18} color={i % 2 ? '#2c5f9e' : '#f0a53a'} />
              {range(4).map((chip) => (
                <Chip key={chip} plan={[left + 3, 112 + chip * 42, 10, 28]} height={0.26} lift={0.34} color="#111c2b" />
              ))}
              <Chip plan={[left, 82, 16, 10]} height={0.44} color="#fffbf6" />
              <Chip plan={[left, 288, 16, 10]} height={0.44} color="#fffbf6" />
            </group>
          )
        })}
      </Part>

      <Part {...part('atxPower')}>
        <Chip plan={[575, 150, 40, 112]} height={0.5} color="#fffbf6" radius={0.04} />
        {range(12).flatMap((i) =>
          [582, 598].map((column) => (
            <Chip key={`${column}-${i}`} plan={[column, 156 + i * 8.6, 10, 6]} height={0.02} lift={0.5} color="#1b2c44" />
          )),
        )}
        <Chip plan={[616, 192, 8, 28]} height={0.34} color="#e5d8c5" />
      </Part>

      <Layer offset={[-0.7, 0.8, 0.2]}>
        {/* expansion slots */}
        {[404, 448].map((top) => (
          <group key={top}>
            <Chip plan={[200, top, 236, 18]} height={0.26} color="#1b2c44" radius={0.03} />
            <Chip plan={[212, top + 7, 212, 4]} height={0.02} lift={0.26} color="#c9a96a" metalness={0.6} />
          </group>
        ))}
      </Layer>

      <Layer offset={[0.4, 1.7, 0.2]}>
        {/* chipset heatsink */}
        <Chip plan={[470, 340, 76, 76]} height={0.12} color="#9aa5ad" metalness={0.55} />
        {range(6).map((i) => (
          <Chip key={i} plan={[475 + i * 12.4, 342, 6, 72]} height={0.36} lift={0.12} color="#b9c2c9" metalness={0.6} roughness={0.35} />
        ))}
      </Layer>

      <Layer offset={[1.6, 0.6, 0.4]}>
        {/* SATA ports */}
        {range(4).map((i) => (
          <group key={i}>
            <Chip plan={[568, 332 + i * 24, 46, 18]} height={0.28} color="#cf4532" radius={0.03} />
            <Chip plan={[578, 337 + i * 24, 30, 8]} height={0.02} lift={0.28} color="#111c2b" />
          </group>
        ))}
      </Layer>

      <Part {...part('cmos')}>
        <Cylinder radius={0.44} height={0.08} position={[x(380), TOP + 0.04, z(390)]} color="#1b2c44" />
        <Cylinder radius={0.36} height={0.14} position={[x(380), TOP + 0.13, z(390)]} color="#d9dee2" metalness={0.7} roughness={0.25} />
        <Label text="3V" width={0.9} color="#0f2239" position={[x(380), TOP + 0.215, z(390)]} rotation={FLAT} />
      </Part>

      <Part {...part('resetPin')}>
        <Chip plan={[524, 460, 62, 30]} height={0.12} color="#1b2c44" />
        {range(5).flatMap((i) =>
          [469, 481].map((row) => (
            <Cylinder
              key={`${i}-${row}`}
              radius={0.032}
              height={0.3}
              segments={10}
              position={[x(533 + i * 11), TOP + 0.26, z(row)]}
              color={i === 2 ? '#fdd27f' : '#c9a96a'}
              metalness={0.5}
              roughness={0.35}
            />
          )),
        )}
        <Label text="F_PANEL" width={1.1} color="#dcf1ea" position={[x(555), TOP + 0.02, z(508)]} rotation={FLAT} />
      </Part>
    </group>
  )
}
