import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, CatmullRomCurve3, SRGBColorSpace, Vector3 } from 'three'

// Colour the surfaces inside a <Part> pulse with while that part is active
const Highlight = createContext(null)
/** Opacity (0 to 1) for a see-through model, or null for a solid one. */
export const Ghost = createContext(null)

const setCursor = (cursor) => {
  document.body.style.cursor = cursor
}

/** Makes the meshes inside pulse with `color`, or leaves them alone when it is null. */
export function Glow({ color = null, children }) {
  return <Highlight.Provider value={color}>{children}</Highlight.Provider>
}

/**
 * How far a model is pulled apart: a ref from 0 (together) to 1, or null. Give it a
 * `share(id, offset)` method as well to let each piece travel at its own pace.
 */
export const Explode = createContext(null)

/**
 * { color, level }: lights the active part in one colour at the strength in the `level`
 * ref, in place of the part's own colour and pulse. For views that only draw on change.
 */
export const Spotlight = createContext(null)

/** A piece that moves by `offset` model units when the model is pulled apart. */
export function Layer({ id, offset, children }) {
  const progress = useContext(Explode)
  const group = useRef(null)

  useFrame(() => {
    const share = progress?.share?.(id, offset) ?? progress?.current ?? 0
    group.current.position.set(offset[0] * share, offset[1] * share, offset[2] * share)
  })

  return <group ref={group}>{children}</group>
}

const TOGETHER = [0, 0, 0]

/** A selectable piece of a model. Its meshes glow while it is the active part. */
export function Part({ id, color, activeId, onSelect, explode = TOGETHER, children }) {
  useEffect(() => () => setCursor(''), [])

  return (
    <Highlight.Provider value={id === activeId ? color : null}>
      <Layer id={id} offset={explode}>
        <group
          onClick={(event) => {
            // A drag that rotates the camera should not also select a part
            if (event.delta > 6) return
            event.stopPropagation()
            onSelect?.(id)
          }}
          onPointerOver={(event) => {
            event.stopPropagation()
            setCursor('pointer')
          }}
          onPointerOut={() => setCursor('')}
        >
          {children}
        </group>
      </Layer>
    </Highlight.Provider>
  )
}

function Surface({ color, metalness = 0.05, roughness = 0.75 }) {
  const highlight = useContext(Highlight)
  const ghost = useContext(Ghost)
  const spotlight = useContext(Spotlight)
  const material = useRef(null)
  const seeThrough = ghost != null

  useFrame(() => {
    if (!material.current) return
    const strength = spotlight ? spotlight.level.current : 0.45 + 0.3 * Math.sin(performance.now() / 220)
    material.current.emissiveIntensity = highlight ? strength : 0
  })

  return (
    <meshStandardMaterial
      // Switching transparency needs a fresh material
      key={seeThrough ? 'ghost' : 'solid'}
      ref={material}
      transparent={seeThrough}
      // The active part stays more visible than the rest of a see-through model
      opacity={seeThrough ? Math.min(1, ghost + (highlight ? 0.45 : 0)) : 1}
      depthWrite={!seeThrough}
      color={color}
      metalness={metalness}
      roughness={roughness}
      emissive={highlight ? (spotlight?.color ?? highlight) : '#000000'}
      emissiveIntensity={0}
    />
  )
}

export function Block({ size, color, radius, metalness, roughness, ...props }) {
  const surface = <Surface color={color} metalness={metalness} roughness={roughness} />

  if (radius) {
    return (
      <RoundedBox args={size} radius={radius} smoothness={3} {...props}>
        {surface}
      </RoundedBox>
    )
  }
  return (
    <mesh {...props}>
      <boxGeometry args={size} />
      {surface}
    </mesh>
  )
}

export function Cylinder({ radius, height, color, metalness, roughness, segments = 32, ...props }) {
  return (
    <mesh {...props}>
      <cylinderGeometry args={[radius, radius, height, segments]} />
      <Surface color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  )
}

export function Cable({ points, color, radius = 0.07 }) {
  const curve = useMemo(
    () => new CatmullRomCurve3(points.map((point) => new Vector3(...point))),
    [JSON.stringify(points)],
  )
  return (
    <mesh raycast={() => null}>
      <tubeGeometry args={[curve, 40, radius, 10]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

/** A fan that spins once the computer is running. */
export function Fan({ position, radius, running, hub = '#ff3d9a' }) {
  const blades = useRef(null)
  useFrame((_, delta) => {
    if (running) blades.current.rotation.z -= delta * 14
  })
  const facing = [Math.PI / 2, 0, 0]

  return (
    <group position={position}>
      <Cylinder radius={radius} height={0.12} rotation={facing} color="#1b2c44" />
      <group ref={blades} position={[0, 0, 0.1]}>
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
            <Block size={[radius * 0.28, radius * 0.7, 0.04]} position={[0, radius * 0.45, 0]} rotation={[0, 0.5, 0.3]} color="#d9dee2" />
          </group>
        ))}
        <Cylinder radius={radius * 0.2} height={0.1} rotation={facing} color={hub} />
      </group>
    </group>
  )
}

/** Flat text drawn on a canvas, so no font files are fetched at run time. */
export function Label({
  text,
  width = 1,
  color = '#fffbf6',
  overlay = false,
  aspect = 4,
  ...props
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(128 * aspect)
    canvas.height = 128
    const context = canvas.getContext('2d')
    context.fillStyle = color
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.font = '500 80px "JetBrains Mono", monospace'
    context.fillText(text, canvas.width / 2, 68, canvas.width - 16)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 8
    return result
  }, [text, color, aspect])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh {...props} raycast={() => null} renderOrder={overlay ? 12 : 0}>
      <planeGeometry args={[width, width / aspect]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} depthTest={!overlay} />
    </mesh>
  )
}
