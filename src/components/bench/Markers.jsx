/**
 * HTML handles over the 3D bench: one on each part that can be picked up, and one on
 * each place something can be dropped. The viewer moves the [data-anchor] wrappers.
 */
import Icon from '../ui/Icon.jsx'

const HANDLE =
  'absolute grid -translate-x-1/2 -translate-y-1/2 touch-none place-items-center rounded-full border-2 transition-[background-color,border-color,opacity,scale]'

function Name({ show, children }) {
  return (
    <span
      className={`pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded bg-black/90 px-2 py-0.5 font-cond text-xs font-semibold tracking-wide whitespace-nowrap text-white uppercase ${
        show ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
      }`}
    >
      {children}
    </span>
  )
}

const Anchor = ({ id, children }) => (
  <div data-anchor={id} className="invisible absolute top-0 left-0">
    {children}
  </div>
)

export default function Markers({ ref, parts, zones, holding, over, flash, onPress, onPart, onZone }) {
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden">
      {parts.map((part) => (
        <Anchor key={part.id} id={`part:${part.id}`}>
          <button
            type="button"
            data-part={part.id}
            aria-label={`Pick up ${part.name}`}
            aria-pressed={holding === part.id}
            onPointerDown={onPress(part.id)}
            onClick={() => onPart(part.id)}
            className={`group pointer-events-auto size-9 cursor-grab text-white ${HANDLE} ${
              holding === part.id
                ? 'scale-110 border-white bg-accent/80'
                : 'border-dashed border-accent bg-black/55 hover:scale-110 hover:bg-accent/70'
            } ${over !== undefined && holding === part.id ? 'opacity-0' : ''}`}
          >
            <Icon name="move" className="size-4" />
            <Name>{part.name}</Name>
          </button>
        </Anchor>
      ))}

      {zones.flatMap((zone) =>
        zone.spots.map((_, index) => {
          const wrong = flash?.target === zone.id
          const target = over === zone.id
          const shown = holding != null || zone.press || wrong
          // One name is enough for a place with several spots
          const named = index === 0 && (target || wrong)
          let look = 'border-dashed border-white/80 bg-black/25'
          if (zone.press && holding == null) look = 'border-success bg-success/20 hover:bg-success/50'
          if (target) look = 'scale-125 border-white bg-accent/70'
          if (wrong) look = 'scale-110 border-danger bg-danger/60'
          return (
            <Anchor key={`${zone.id}${index}`} id={`zone:${zone.id}:${index}`}>
              <button
                type="button"
                data-zone={zone.id}
                data-radius={zone.radius}
                aria-label={zone.press ? zone.name : `Place on ${zone.name}`}
                aria-hidden={!shown}
                tabIndex={shown ? 0 : -1}
                onClick={() => onZone(zone)}
                className={`group size-11 text-white ${HANDLE} ${look} ${shown ? 'pointer-events-auto' : 'opacity-0'}`}
              >
                {zone.press && <Icon name={zone.icon} className="size-5" />}
                <Name show={named}>{zone.name}</Name>
              </button>
            </Anchor>
          )
        }),
      )}
    </div>
  )
}
