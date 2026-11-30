import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

const WIDTH = 1024
const HEIGHT = 288

/** Split text into lines that fit the board. */
function wrap(context, text, maxWidth) {
  return text.split(' ').reduce((lines, word) => {
    const line = lines.at(-1)
    const joined = line ? `${line} ${word}` : word
    if (context.measureText(joined).width <= maxWidth) lines[Math.max(lines.length - 1, 0)] = joined
    else lines.push(word)
    return lines
  }, [])
}

/**
 * In-scene instructions, for headset and split-screen views where page text cannot be
 * seen. board: { heading, body, footer, tone: 'normal' | 'good' | 'bad' }
 */
export default function InstructionBoard({ heading, body, footer, tone, ...props }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    const context = canvas.getContext('2d')
    context.fillStyle = '#17111b'
    context.fillRect(0, 0, WIDTH, HEIGHT)
    context.fillStyle = { good: '#2fc59f', bad: '#ff6a4d' }[tone] ?? '#ff3d9a'
    context.fillRect(0, 0, WIDTH, 14)
    context.textBaseline = 'top'
    context.fillStyle = '#fff2f8'
    context.font = '700 52px "Barlow Semi Condensed", sans-serif'
    context.fillText(heading.toUpperCase(), 40, 44, WIDTH - 80)
    context.font = '500 40px Barlow, sans-serif'
    wrap(context, body, WIDTH - 80)
      .slice(0, 2)
      .forEach((line, i) => context.fillText(line, 40, 122 + i * 48))
    context.fillStyle = '#a998a8'
    context.font = '500 34px "JetBrains Mono", monospace'
    context.fillText(footer, 40, 230, WIDTH - 80)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 8
    return result
  }, [heading, body, footer, tone])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh {...props} raycast={() => null}>
      <planeGeometry args={[6.4, (6.4 * HEIGHT) / WIDTH]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  )
}
