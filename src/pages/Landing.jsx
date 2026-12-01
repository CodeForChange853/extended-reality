import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import BenchBand from '../components/landing/BenchBand.jsx'
import Gate from '../components/landing/Gate.jsx'
import { Gains, SystemMap } from '../components/landing/OnSite.jsx'
import RepairFlow from '../components/landing/RepairFlow.jsx'
import { RoleRows } from '../components/landing/RoleButtons.jsx'
import Teardown from '../components/landing/Teardown.jsx'
import Logo from '../components/ui/Logo.jsx'
import ThemeToggle from '../components/ui/ThemeToggle.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { signInAs } from '../lib/auth.js'
import { destinationFor } from '../nav.js'

const TITLE = 'XR FieldAssist: AR and VR support for field teams'
// Set once the opening has been passed, so returning to the page skips it
const OPENED_KEY = 'xrfa:opened'
// Long enough for the doors to leave the screen
const OPENING_MS = 1300

function wasOpened() {
  try {
    return sessionStorage.getItem(OPENED_KEY) === '1'
  } catch {
    return false
  }
}

/** The front page for visitors who are not signed in. */
export default function Landing() {
  const navigate = useNavigate()
  const entryHeading = useRef(null)
  const reducedMotion = useReducedMotion()
  // 'closed', then 'opening' while the doors part, then 'gone'
  const [gate, setGate] = useState(() => (wasOpened() ? 'gone' : 'closed'))

  const openGate = useCallback(() => {
    try {
      sessionStorage.setItem(OPENED_KEY, '1')
    } catch {
      // Blocked storage: the opening shows again next time
    }
    setGate((now) => (now !== 'closed' ? now : reducedMotion ? 'gone' : 'opening'))
  }, [reducedMotion])

  useEffect(() => {
    if (gate !== 'opening') return undefined
    const timer = setTimeout(() => setGate('gone'), OPENING_MS)
    return () => clearTimeout(timer)
  }, [gate])

  const replayOpening = () => {
    window.scrollTo(0, 0)
    setGate('closed')
  }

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
      {gate !== 'gone' && <Gate opening={gate === 'opening'} onOpen={openGate} />}
      <div data-gate={gate} inert={gate === 'closed'}>
        <a
          href="#enter"
          onClick={jumpToEntry}
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-40 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-strong"
        >
          Skip to role selection
        </a>

        <header className="fixed inset-x-0 top-0 z-30 border-b border-line-soft bg-bg/90">
          <div className="lp-wrap flex h-16 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={replayOpening}
              title="Replay the introduction"
              className="mr-auto flex items-center gap-2 sm:gap-3"
            >
              <Logo className="size-9 shrink-0" />
              <span className="font-cond text-lg font-bold tracking-wide whitespace-nowrap text-strong uppercase sm:text-xl">
                XR <span className="text-accent">FieldAssist</span>
              </span>
            </button>
            <a
              href="#enter"
              onClick={jumpToEntry}
              className="hidden px-3 py-2 font-semibold text-strong hover:text-accent-deep sm:block"
            >
              Get started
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
          <Teardown onEnter={enter} gate={gate} />
          <RepairFlow />
          <BenchBand onEnter={enter} />

          <SystemMap />
          <Gains />

          <section id="enter" aria-labelledby="lp-enter" className="lp-wrap pt-8 pb-24 md:pb-32">
            <h2 id="lp-enter" ref={entryHeading} tabIndex={-1} className="lp-heading outline-none">
              Choose your role
            </h2>
            <p className="lp-lead mt-4 mb-8">Each role opens its own workspace.</p>
            <RoleRows onEnter={enter} />
          </section>
        </main>

        <footer className="border-t border-line-soft py-8">
          <p className="lp-wrap text-sm text-muted">
            Extended reality: blending the physical and digital worlds.
          </p>
        </footer>
      </div>
    </>
  )
}
