import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import BenchBand from '../components/landing/BenchBand.jsx'
import RepairFlow from '../components/landing/RepairFlow.jsx'
import { RoleRows } from '../components/landing/RoleButtons.jsx'
import Teardown from '../components/landing/Teardown.jsx'
import Logo from '../components/ui/Logo.jsx'
import ThemeToggle from '../components/ui/ThemeToggle.jsx'
import { LIMITS } from '../data/limits.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { signInAs } from '../lib/auth.js'
import { destinationFor } from '../nav.js'

const TITLE = 'XR FieldAssist: 3D repair guides and practice'

/** The front page for visitors who are not signed in. */
export default function Landing() {
  const navigate = useNavigate()
  const entryHeading = useRef(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const before = document.title
    document.title = TITLE
    return () => {
      document.title = before
    }
  }, [])

  // Signs in and opens the app, which spreads out in a circle from the pressed button
  const enter = (role, requested, event, state) => {
    const open = () => {
      window.scrollTo(0, 0)
      const ok = signInAs(role)
      navigate(ok ? destinationFor(role, requested) : '/login', { replace: true, state })
    }
    if (reducedMotion || !document.startViewTransition) return open()

    const root = document.documentElement
    const box = event.currentTarget.getBoundingClientRect()
    // A keyboard press has no pointer position, so start from the middle of the button
    root.style.setProperty('--reveal-x', `${event.clientX || box.x + box.width / 2}px`)
    root.style.setProperty('--reveal-y', `${event.clientY || box.y + box.height / 2}px`)
    root.dataset.reveal = ''
    document
      .startViewTransition(() => flushSync(open))
      .finished.finally(() => delete root.dataset.reveal)
  }

  // Jumps straight there: a smooth scroll would run through everything in between
  const jumpToEntry = (event) => {
    event.preventDefault()
    entryHeading.current.scrollIntoView({ behavior: 'instant', block: 'center' })
    entryHeading.current.focus({ preventScroll: true })
  }

  return (
    <>
      <a
        href="#enter"
        onClick={jumpToEntry}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-40 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-strong"
      >
        Skip to the demo accounts
      </a>

      <header className="fixed inset-x-0 top-0 z-30 border-b border-line-soft bg-bg/90">
        <div className="lp-wrap flex h-16 items-center gap-2 sm:gap-3">
          <Logo className="size-9 shrink-0" />
          <p className="mr-auto font-cond text-lg font-bold tracking-wide whitespace-nowrap text-strong uppercase sm:text-xl">
            XR <span className="text-accent">FieldAssist</span>
          </p>
          <a
            href="#enter"
            onClick={jumpToEntry}
            className="hidden px-3 py-2 font-semibold text-strong hover:text-accent-deep sm:block"
          >
            Open the demo
          </a>
          <Link
            to="/login"
            onClick={() => window.scrollTo(0, 0)}
            className="px-2 py-2 font-semibold whitespace-nowrap text-strong hover:text-accent-deep"
          >
            Sign in
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main>
        <Teardown onEnter={enter} />
        <RepairFlow />
        <BenchBand onEnter={enter} />

        <section
          aria-labelledby="lp-limits"
          className="lp-wrap grid gap-10 py-24 md:grid-cols-[2fr_3fr] md:py-32"
        >
          <div>
            <h2 id="lp-limits" className="lp-heading">
              What is real, what is simulated
            </h2>
            <p className="lp-lead mt-5">
              A frontend-only prototype that keeps working offline after the first visit.
            </p>
          </div>
          <dl className="border-t-[1.5px] border-line">
            {LIMITS.map(([name, text]) => (
              <div
                key={name}
                className="grid gap-1 border-b-[1.5px] border-line py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
              >
                <dt className="font-cond text-lg font-bold tracking-wide text-strong uppercase">{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="enter" aria-labelledby="lp-enter" className="lp-wrap pt-8 pb-24 md:pb-32">
          <h2 id="lp-enter" ref={entryHeading} tabIndex={-1} className="lp-heading outline-none">
            Open the demo
          </h2>
          <p className="lp-lead mt-4 mb-8">Pick a role. Each one sees its own pages.</p>
          <RoleRows onEnter={enter} />
        </section>
      </main>

      <footer className="border-t border-line-soft py-8">
        <p className="lp-wrap text-sm text-muted">Prototype. Records stay in this browser.</p>
      </footer>
    </>
  )
}
