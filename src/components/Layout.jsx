import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { NAV_ITEMS } from '../nav.js'
import StatusCard from './StatusCard.jsx'
import Scenery, { SkyScenery } from './svg/Scenery.jsx'
import Icon from './ui/Icon.jsx'
import Logo from './ui/Logo.jsx'

const DEFAULT_STATUS = { label: 'Job progress', value: 0, total: 5 }

export default function Layout() {
  // Pages report their own progress to the header through the outlet context
  const [status, setStatus] = useState(DEFAULT_STATUS)

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Scenery />

      <header className="flex items-center justify-between gap-4 px-4 pt-3 pb-2 print:hidden">
        <div className="flex items-center gap-4">
          <Logo />
          <div>
            <h1 className="text-3xl leading-none sm:text-4xl">
              XR <span className="text-accent">FieldAssist</span>
            </h1>
            <p className="mt-1 font-cond text-xs font-medium tracking-[0.3em] text-muted uppercase sm:text-sm">
              Guide · Repair · Train · Report
            </p>
          </div>
        </div>
        <SkyScenery className="hidden h-16 min-w-0 flex-1 xl:block" />
        {/* Same width as the pages' right column, so the two line up */}
        <div className="hidden w-[360px] shrink-0 md:block xl:w-[420px]">
          <StatusCard {...status} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav
          aria-label="Main"
          className="order-last shrink-0 border-line-soft bg-bg max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:border-t-[1.5px] lg:order-first lg:w-[100px] lg:overflow-y-auto lg:border-r-[1.5px] print:hidden"
        >
          <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.path} className="shrink-0">
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-[15px] border-[1.5px] transition lg:[@media(max-height:780px)]:h-14 lg:[@media(max-height:780px)]:gap-0 ${
                      isActive
                        ? 'border-line bg-card text-accent-deep shadow-card'
                        : 'border-transparent text-navy-2 hover:bg-card/70'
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

        <main className="min-h-0 min-w-0 flex-1 p-3 lg:overflow-auto lg:px-4 lg:pt-1">
          <Outlet context={{ setStatus }} />
        </main>
      </div>
    </div>
  )
}
