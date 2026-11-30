import { useImperativeHandle, useRef } from 'react'

const LINE_WIDTH = 5
// Mark sizes in model units, with a smallest size in pixels
const CIRCLE = { size: 1.9, min: 64 }
const BOX = { width: 2, height: 1.25, minWidth: 76, minHeight: 48 }

function paint(context, points, color) {
  context.beginPath()
  points.forEach(({ x, y }, index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)))
  // A single tap still leaves a dot
  if (points.length === 1) context.lineTo(points[0].x + 0.1, points[0].y)
  context.strokeStyle = '#fffbf6'
  context.lineWidth = LINE_WIDTH + 3
  context.stroke()
  context.strokeStyle = color
  context.lineWidth = LINE_WIDTH
  context.stroke()
}

/**
 * Preset marks and freehand drawing over a 3D view. Both are stored against the model,
 * so they stay on the same spot when the view is resized, zoomed or rotated.
 *
 * ref.update(points, size, toScreen) redraws; pickRef.current(x, y, level) gives the
 * model position under a screen point.
 * marks: [{ id, partId, shape: 'circle' | 'box', color, label }]
 * strokes: [{ color, points: [[x, y, z]] }]
 */
export default function AnnotationLayer({ ref, marks, strokes, drawing, color, pickRef, onStroke }) {
  const canvas = useRef(null)
  const nodes = useRef({})
  const current = useRef(null)

  useImperativeHandle(ref, () => ({
    update(points, size, toScreen) {
      const surface = canvas.current
      if (!surface) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(size.width * ratio)
      const height = Math.round(size.height * ratio)
      if (surface.width !== width || surface.height !== height) {
        surface.width = width
        surface.height = height
      }
      const context = surface.getContext('2d')
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, size.width, size.height)
      context.lineCap = 'round'
      context.lineJoin = 'round'
      for (const stroke of [...strokes, current.current]) {
        if (stroke?.points.length) paint(context, stroke.points.map(toScreen), stroke.color)
      }

      for (const mark of marks) {
        const node = nodes.current[mark.id]
        const point = points[mark.partId]
        if (!node || !point) continue
        node.style.visibility = 'visible'
        node.style.transform = `translate(${point.x}px, ${point.y}px)`
        const shape = node.firstElementChild
        const circle = mark.shape === 'circle'
        const w = circle
          ? Math.max(CIRCLE.min, point.scale * CIRCLE.size)
          : Math.max(BOX.minWidth, point.scale * BOX.width)
        const h = circle ? w : Math.max(BOX.minHeight, point.scale * BOX.height)
        shape.style.width = `${w}px`
        shape.style.height = `${h}px`
        node.style.setProperty('--half', `${h / 2}px`)
      }
    },
  }))

  const addPoint = (event) => {
    const box = canvas.current.getBoundingClientRect()
    const { points } = current.current
    // Later points stay level with the first, so a line keeps its shape when the view turns
    const point = pickRef.current?.(event.clientX - box.left, event.clientY - box.top, points[0])
    if (point) points.push(point)
  }

  const start = (event) => {
    if (!drawing || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    current.current = { color, points: [] }
    addPoint(event)
  }

  const finish = () => {
    const stroke = current.current
    current.current = null
    if (stroke?.points.length) onStroke(stroke)
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas
        ref={canvas}
        data-testid="drawing-canvas"
        aria-label="Annotation drawing area"
        onPointerDown={start}
        onPointerMove={(event) => current.current && addPoint(event)}
        onPointerUp={finish}
        onPointerCancel={finish}
        className={`absolute inset-0 size-full ${drawing ? 'pointer-events-auto cursor-crosshair touch-none' : ''}`}
      />
      {marks.map((mark) => (
        <div
          key={mark.id}
          ref={(node) => {
            nodes.current[mark.id] = node
          }}
          data-testid={`mark-${mark.id}`}
          className="absolute top-0 left-0"
          style={{ color: mark.color, visibility: 'hidden' }}
        >
          <div
            className={`absolute -translate-1/2 border-4 border-current shadow-[0_0_18px_4px_currentColor,inset_0_0_14px_2px_currentColor] ${
              mark.shape === 'circle' ? 'animate-pulse rounded-full' : 'rounded-md'
            }`}
          />
          {mark.shape === 'circle' && (
            <svg
              viewBox="0 0 32 40"
              className="absolute -left-5 h-12 w-10 animate-bounce drop-shadow-[0_0_4px_#fffbf6]"
              style={{ top: 'calc(var(--half) * -1 - 3.75rem)' }}
              aria-hidden="true"
            >
              <path d="M11 2h10v18h9L16 38 2 20h9z" fill="currentColor" stroke="#fffbf6" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
          )}
          <span
            className="absolute left-0 w-max -translate-x-1/2 rounded-md bg-black/90 px-2.5 py-1 font-cond text-sm font-bold tracking-wide text-white uppercase"
            // Circles carry an arrow on top, so their label goes below; boxes label above
            style={{
              top: mark.shape === 'circle' ? 'calc(var(--half) + 0.5rem)' : 'calc(var(--half) * -1 - 2.25rem)',
              borderBottom: '3px solid currentColor',
            }}
          >
            {mark.label}
          </span>
        </div>
      ))}
    </div>
  )
}
