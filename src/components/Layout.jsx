import { useState } from 'react'
import { NavLink, Outlet, useOutletContext } from 'react-router-dom'
import { navFor } from '../nav.js'
import StatusCard from './StatusCard.jsx'
import Scenery, { SkyScenery } from './svg/Scenery.jsx'
import Icon from './ui/Icon.jsx'
import Logo from './ui/Logo.jsx'
import UserMenu from './UserMenu.jsx'

export const DEFAULT_STATUS = { label: 'Job progress', value: 0, total: 0 }

export default function Layout() {
  const { user } = useOutletContext()
  // Pages report their own progress to the header through the outlet context
  const [status, setStatus] = useState(DEFAULT_STATUS)

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh print:!block print:!h-auto print:!min-h-0">
      <Scenery />

      <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3 pb-2 md:flex-nowrap print:hidden">
        <div className="flex items-center gap-4">
          <Logo />
          <div>
            <h1 className="text-3xl leading-none sm:text-4xl">
              XR <span className="text-accent">FieldAssist</span>
            </h1>
            <p className="mt-1 hidden font-cond text-xs font-medium tracking-[0.3em] text-muted uppercase sm:block sm:text-sm">
              Guide · Repair · Train · Report
            </p>
          </div>
        </div>
        <SkyScenery className="hidden h-16 min-w-0 flex-1 2xl:block" />
        <div className="flex items-center gap-3 md:ml-auto">
          <UserMenu user={user} />
          {/* Same width as the pages' right column, so the two line up */}
          <div className="hidden w-[360px] shrink-0 lg:block xl:w-[420px]">
            <StatusCard {...status} />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row print:!block">
        <nav
          aria-label="Main"
          className="nav-rail order-last shrink-0 border-line-soft bg-bg max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:border-t-[1.5px] lg:order-first lg:w-[100px] lg:overflow-y-auto lg:border-r-[1.5px] print:hidden"
        >
          <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col">
            {navFor(user.role).map((item) => (
              <li key={item.path} className="shrink-0">
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-[15px] border-[1.5px] transition lg:[@media(max-height:780px)]:h-14 lg:[@media(max-height:780px)]:gap-0 ${
                      isActive
                        ? 'border-accent/50 bg-accent-soft text-accent-deep shadow-lift'
                        : 'border-transparent text-strong-2 hover:bg-card/70'
                    }`
                  }
                >
                  <Icon name={item.icon} className="size-7" />
                  <span className="text-[13px] font-medium">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-h-0 min-w-0 flex-1 p-3 lg:overflow-auto lg:px-4 lg:pt-1 print:!overflow-visible print:p-0">
          <Outlet context={{ user, setStatus }} />
        </main>
      </div>
    </div>
  )
}
