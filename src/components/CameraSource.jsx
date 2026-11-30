import Button from './ui/Button.jsx'

const SOURCES = [
  { id: 'camera', label: 'Live camera' },
  { id: 'sample', label: 'Sample equipment view' },
]

/** Switch between the camera and the 3D sample, with camera errors and retry. */
export default function CameraSource({ source, camera, onChange }) {
  return (
    <div>
      <div role="group" aria-label="View source" className="grid grid-cols-2 gap-1 rounded-xl bg-bg-deep p-1">
        {SOURCES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={source === option.id}
            onClick={() => onChange(option.id)}
            className={`rounded-lg px-2 py-2 text-sm leading-tight font-semibold ${
              source === option.id ? 'bg-accent-soft text-accent-deep shadow-card' : 'text-strong'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {camera.status === 'error' && (
        <div role="alert" className="mt-2 rounded-lg bg-danger-soft p-3 text-sm text-danger-ink">
          <p>{camera.error}</p>
          <Button variant="ghost" className="mt-2" onClick={camera.retry}>
            Retry camera
          </Button>
        </div>
      )}
    </div>
  )
}
