import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { calloutsFor, EQUIPMENT } from '../data/equipment.js'
import Reticle from './Reticle.jsx'
import CalloutLayer from './ui/CalloutLayer.jsx'
import Toolbar from './ui/Toolbar.jsx'

// three.js is large, so it loads only when a 3D view is shown
const EquipmentViewer = lazy(() => import('./three/EquipmentViewer.jsx'))

function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

function Notice({ children }) {
  return (
    <p className="absolute inset-0 grid place-items-center px-6 text-center font-cond text-lg font-semibold tracking-wide text-muted uppercase">
      {children}
    </p>
  )
}

class ViewerBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <Notice>The 3D view could not load. Reload the page to try again.</Notice>
    }
    return this.props.children
  }
}

function CameraFeed({ stream }) {
  const video = useRef(null)

  useEffect(() => {
    video.current.srcObject = stream
  }, [stream])

  return (
    <video
      ref={video}
      autoPlay
      playsInline
      muted
      aria-label="Live camera"
      className="absolute inset-0 size-full bg-navy object-cover"
    />
  )
}

/**
 * Rotatable 3D equipment, alone or laid over a camera `stream`, with part labels,
 * an optional target reticle on the active part, and a view toolbar. `layer` is drawn
 * over the 3D view in the same coordinates (it gets projection updates through
 * `layerRef`). `children` are drawn on top of everything as a heads-up display.
 */
export default function EquipmentStage({
  visual,
  activeId,
  onSelect,
  stream = null,
  reticle = false,
  defaultLabels = true,
  defaultGhost = 0.45,
  layer = null,
  layerRef,
  pickRef,
  viewClassName = 'top-0 bottom-14',
  toolbarClassName = 'bottom-2',
  className = '',
  children,
}) {
  const [supported] = useState(hasWebGL)
  const [labels, setLabels] = useState(defaultLabels)
  const [autoRotate, setAutoRotate] = useState(false)
  const [moveMode, setMoveMode] = useState(false)
  const [ghost, setGhost] = useState(defaultGhost)
  const camera = useRef(null)
  const callouts = useRef(null)
  const target = useRef(null)
  const live = Boolean(stream)
  const part = EQUIPMENT[visual]?.parts[activeId]

  const actions = [
    { id: 'left', label: 'Rotate left', icon: 'left', onClick: () => camera.current?.rotate(-45) },
    { id: 'right', label: 'Rotate right', icon: 'right', onClick: () => camera.current?.rotate(45) },
    { id: 'out', label: 'Zoom out', icon: 'minus', onClick: () => camera.current?.zoom(1.2) },
    { id: 'in', label: 'Zoom in', icon: 'plus', onClick: () => camera.current?.zoom(1 / 1.2) },
    live
      ? {
          id: 'move',
          label: 'Move overlay: drag to slide it',
          icon: 'move',
          pressed: moveMode,
          onClick: () => setMoveMode((value) => !value),
        }
      : {
          id: 'spin',
          label: 'Auto-rotate',
          icon: 'orbit',
          pressed: autoRotate,
          onClick: () => setAutoRotate((value) => !value),
        },
    {
      id: 'labels',
      label: 'Show or hide labels',
      icon: 'ar',
      pressed: labels,
      onClick: () => setLabels((value) => !value),
    },
    { id: 'reset', label: 'Reset view', icon: 'reset', onClick: () => camera.current?.reset() },
  ]

  const project = (points, size, toScreen) => {
    callouts.current?.update(points)
    target.current?.update(points, size)
    layerRef?.current?.update(points, size, toScreen)
  }

  return (
    <div className={`panel relative min-h-80 overflow-hidden max-lg:aspect-4/3 ${className}`}>
      {live && <CameraFeed stream={stream} />}
      <div className={`absolute inset-x-0 ${viewClassName}`}>
        {supported ? (
          <>
            <ViewerBoundary>
              <Suspense fallback={<Notice>Building 3D model…</Notice>}>
                <EquipmentViewer
                  visual={visual}
                  activeId={activeId}
                  onSelect={onSelect}
                  onProject={project}
                  ghost={live ? ghost : null}
                  moveMode={live && moveMode}
                  labelColumns={labels}
                  autoRotate={!live && autoRotate}
                  apiRef={camera}
                  pickRef={pickRef}
                />
              </Suspense>
            </ViewerBoundary>
            {layer}
            {labels && (
              <CalloutLayer
                key={visual}
                ref={callouts}
                items={calloutsFor(visual)}
                activeId={activeId}
                onSelect={onSelect}
              />
            )}
            {reticle && part && (
              <Reticle
                key={`${visual}-${activeId}`}
                ref={target}
                partId={activeId}
                title={part.title}
                color={part.color}
              />
            )}
          </>
        ) : (
          <Notice>This browser cannot show 3D. The repair steps still work.</Notice>
        )}
      </div>
      {supported && (
        <div className={`pointer-events-none absolute inset-x-2 flex flex-wrap items-center justify-center gap-2 *:pointer-events-auto ${toolbarClassName}`}>
          <Toolbar
            hint={live ? 'Line the model up with your equipment' : 'Drag to rotate · Scroll to zoom'}
            actions={actions}
          />
          {live && (
            <label className="surface flex h-[43px] items-center gap-2 !rounded-[13px] px-3 text-[13px] text-muted">
              Overlay
              <input
                type="range"
                min="0"
                max="0.9"
                step="0.05"
                value={ghost}
                onChange={(event) => setGhost(Number(event.target.value))}
                className="w-20 accent-accent"
              />
            </label>
          )}
        </div>
      )}
      {children}
    </div>
  )
}
