import { Component, lazy, Suspense, useRef, useState } from 'react'
import { calloutsFor } from '../data/equipment.js'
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

/** Rotatable 3D equipment model with part labels and a view toolbar. */
export default function EquipmentStage({ visual, activeId, onSelect, className = '' }) {
  const [supported] = useState(hasWebGL)
  const [labels, setLabels] = useState(true)
  const [autoRotate, setAutoRotate] = useState(false)
  const camera = useRef(null)
  const callouts = useRef(null)

  const actions = [
    { id: 'left', label: 'Rotate left', icon: 'left', onClick: () => camera.current?.rotate(-45) },
    { id: 'right', label: 'Rotate right', icon: 'right', onClick: () => camera.current?.rotate(45) },
    { id: 'out', label: 'Zoom out', icon: 'minus', onClick: () => camera.current?.zoom(1.2) },
    { id: 'in', label: 'Zoom in', icon: 'plus', onClick: () => camera.current?.zoom(1 / 1.2) },
    {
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

  return (
    <div className={`panel relative min-h-80 overflow-hidden max-lg:aspect-4/3 ${className}`}>
      <div className="absolute inset-x-0 top-0 bottom-14">
        {supported ? (
          <>
            <ViewerBoundary>
              <Suspense fallback={<Notice>Building 3D model…</Notice>}>
                <EquipmentViewer
                  visual={visual}
                  activeId={activeId}
                  onSelect={onSelect}
                  onProject={(points) => callouts.current?.update(points)}
                  autoRotate={autoRotate}
                  apiRef={camera}
                />
              </Suspense>
            </ViewerBoundary>
            {labels && (
              <CalloutLayer
                key={visual}
                ref={callouts}
                items={calloutsFor(visual)}
                activeId={activeId}
                onSelect={onSelect}
              />
            )}
          </>
        ) : (
          <Notice>This browser cannot show 3D. The repair steps still work.</Notice>
        )}
      </div>
      {supported && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <Toolbar hint="Drag to rotate · Scroll to zoom" actions={actions} />
        </div>
      )}
    </div>
  )
}
