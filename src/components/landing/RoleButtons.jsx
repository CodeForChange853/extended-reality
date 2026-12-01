import { DEMO_ROLES } from '../../data/demoRoles.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

/** Compact one-click sign-in for the top of the page. */
export function RoleButtons({ onEnter }) {
  return (
    <div role="group" aria-labelledby="lp-open-as">
      <p id="lp-open-as" className="font-semibold text-strong">
        Open the demo as
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {DEMO_ROLES.map((demo, i) => (
          <Button
            key={demo.role}
            variant={i === 0 ? 'primary' : 'ghost'}
            className="min-h-11 flex-1 whitespace-nowrap sm:flex-none"
            onClick={(event) => onEnter(demo.role, undefined, event)}
          >
            <Icon name={demo.icon} className="size-5" />
            {demo.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/** The same accounts as full-width rows that say what each one is for. */
export function RoleRows({ onEnter }) {
  return (
    <ul className="border-t-[1.5px] border-line">
      {DEMO_ROLES.map((demo) => (
        <li key={demo.role} className="border-b-[1.5px] border-line">
          <button
            type="button"
            onClick={(event) => onEnter(demo.role, undefined, event)}
            className="lp-row group flex w-full items-center gap-4 px-2 py-5 text-left sm:gap-8 sm:px-4"
          >
            <Icon name={demo.icon} className="size-8 shrink-0 text-accent-deep" />
            <span className="grid flex-1 gap-1 sm:grid-cols-2 sm:items-center">
              <span className="font-cond text-2xl font-bold tracking-wide text-strong uppercase sm:text-4xl">
                {demo.label}
              </span>
              <span className="text-ink">{demo.text}</span>
            </span>
            <Icon
              name="right"
              className="size-7 shrink-0 text-faint transition group-hover:translate-x-1 group-hover:text-accent"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}
