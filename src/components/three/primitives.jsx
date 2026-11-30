import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

// Colour the surfaces inside a <Part> pulse with while that part is active
const Highlight = createContext(null)
/** Opacity (0 to 1) for a see-through model, or null for a solid one. */
export const Ghost = createContext(null)

const setCursor = (cursor) => {
  document.body.style.cursor = cursor
}

/** A selectable piece of a model. Its meshes glow while it is the active part. */
export function Part({ id, color, activeId, onSelect, children }) {
  useEffect(() => () => setCursor(''), [])

  return (
    <Highlight.Provider value={id === activeId ? color : null}>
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
    </Highlight.Provider>
  )
}

function Surface({ color, metalness = 0.05, roughness = 0.75 }) {
  const highlight = useContext(Highlight)
  const ghost = useContext(Ghost)
  const material = useRef(null)
  const seeThrough = ghost != null

  useFrame(() => {
    if (!material.current) return
    const pulse = 0.45 + 0.3 * Math.sin(performance.now() / 220)
    material.current.emissiveIntensity = highlight ? pulse : 0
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
      emissive={highlight ?? '#000000'}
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
