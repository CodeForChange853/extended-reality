import { Fragment, lazy, Suspense, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'
import { useScrollProgress } from '../../hooks/useScrollProgress.js'
import { BEATS, panelAt } from '../../lib/teardown.js'
import Button from '../ui/Button.jsx'
import { hasWebGL, Notice, ViewerBoundary } from '../viewerSupport.jsx'
import { RoleButtons } from './RoleButtons.jsx'

const LandingStage = lazy(() => import('../three/LandingStage.jsx'))

const PARTS = {
  rearIO: ['Rear ports', 'Unplug everything here before the case opens.'],
  cmos: ['CMOS battery', 'A coin cell that keeps the BIOS settings.'],
  ram: ['Memory slots', 'Seat each stick until both clips lock.'],
  atxPower: ['24-pin power', 'The main power of the board. Push until it clicks.'],
  resetPin: ['Reset pins', 'A small front panel header that is easy to miss.'],
}

const MODEL_LABEL = 'Simplified 3D motherboard that comes apart into its parts'

const HEADLINE = 'See inside before you open it'.split(' ')

function Hero({ onEnter, children }) {
  return (
    <div className="flex flex-col items-start gap-4 lg:gap-5">
      {/* Each word rises into place on arrival */}
      <h1 className="lp-title">
        {HEADLINE.map((word, i) => (
          <Fragment key={word}>
            <span className="lp-word" style={{ '--i': i }}>
              {word}
            </span>{' '}
          </Fragment>
        ))}
      </h1>
      <p className="lp-lead lp-hero-lead lp-after">
        XR FieldAssist is a browser prototype for facilities and ICT field work, with 3D repair
        guides, hands-on practice and job records.
      </p>
      <div className="lp-after flex flex-col items-start gap-4 lg:gap-5">
        <RoleButtons onEnter={onEnter} />
        {children}
      </div>
    </div>
  )
}

function Caption({ title, children }) {
  return (
    <>
      <h2 className="lp-caption">{title}</h2>
      <div className="lp-lead mt-3">{children}</div>
    </>
  )
}

function Finale({ onEnter }) {
  return (
    <Caption title="Back together">
      <p>Now do it yourself. Drag tools and parts until a dead PC boots.</p>
      <Button
        className="mt-5 min-h-12 px-6 text-lg"
        onClick={(event) => onEnter('technician', '/repair-bench', event)}
      >
        Play the Repair Bench
      </Button>
      <p className="mt-3 text-sm text-muted">Signs you in as the demo technician.</p>
    </Caption>
  )
}

function Stage(props) {
  return (
    <ViewerBoundary>
      <Suspense fallback={<Notice>Building the 3D model…</Notice>}>
        <LandingStage {...props} />
      </Suspense>
    </ViewerBoundary>
  )
}

/** The board comes apart as the page scrolls, one caption at a time. */
function Pinned({ onEnter }) {
  const section = useRef(null)
  const stage = useRef(null)
  const progress = useRef(0)
  const [panel, setPanel] = useState('hero')
  const part = PARTS[panel] ? panel : null

  useScrollProgress(section, (next) => {
    progress.current = next
    section.current.style.setProperty('--p', next)
    stage.current?.wake()
    setPanel(panelAt(next))
  })

  const skip = () => {
    const heading = document.getElementById('lp-flow')
    heading.closest('section').scrollIntoView({ behavior: 'instant' })
    heading.focus({ preventScroll: true })
  }

  // Captions share one spot. Hidden ones with buttons are made inert.
  const slot = (id, children, interactive = false) => (
    <div
      className="lp-panel"
      data-active={panel === id || undefined}
      inert={interactive && panel !== id}
    >
      {children}
    </div>
  )

  return (
    <section ref={section} className="lp-teardown">
      <div className="lp-pin">
        <div className="lp-stage" role="img" aria-label={MODEL_LABEL}>
          <Stage progress={progress} activeId={part} apiRef={stage} />
        </div>

        <div className="lp-copy">
          {slot(
            'hero',
            <Hero onEnter={onEnter}>
              <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                <span className="font-semibold text-strong">Scroll to take it apart</span>
                <button type="button" onClick={skip} className="py-1 text-muted underline underline-offset-4">
                  Skip the teardown
                </button>
              </p>
            </Hero>,
            true,
          )}
          {slot(
            'open',
            <Caption title="Pulled apart">
              <p>The processor, heat sink and slots lift away so you can see what sits where.</p>
            </Caption>,
          )}
          {BEATS.map(({ id }) => (
            <div key={id} className="contents">
              {slot(
                id,
                <Caption title={PARTS[id][0]}>
                  <p>{PARTS[id][1]}</p>
                </Caption>,
              )}
            </div>
          ))}
          {slot(
            'wide',
            <Caption title="Every part in its place">
              <p>In the app, you can pick a part on the model while you follow the steps.</p>
            </Caption>,
          )}
          {slot('finale', <Finale onEnter={onEnter} />, true)}
        </div>

        <span aria-hidden="true" className="lp-progress" />
        <p className="lp-footnote">Simplified 3D model, not an exact product.</p>
      </div>
    </section>
  )
}

/**
 * The same story without scroll-driven motion: for visitors who ask for less motion, and
 * for browsers without 3D (or with ?no3d in the address).
 */
function Unpinned({ onEnter, show3d }) {
  const [part, setPart] = useState('ram')

  return (
    <section className="lp-wrap flex flex-col gap-16 pt-28 pb-8">
      <Hero onEnter={onEnter} />

      <div className="grid gap-8 md:grid-cols-[2fr_3fr] md:items-center">
        <div>
          <h2 className="lp-caption">Every part in its place</h2>
          <ul className="mt-5 border-t-[1.5px] border-line">
            {BEATS.map(({ id }) => {
              const [title, text] = PARTS[id]
              const body = (
                <>
                  <span className="block font-cond text-lg font-bold tracking-wide text-strong uppercase">
                    {title}
                  </span>
                  <span className="block">{text}</span>
                </>
              )
              return (
                <li key={id} className="border-b-[1.5px] border-line">
                  {show3d ? (
                    <button
                      type="button"
                      aria-pressed={part === id}
                      onClick={() => setPart(id)}
                      className="block w-full border-l-4 border-transparent py-3 pl-3 text-left aria-pressed:border-accent aria-pressed:bg-accent-soft"
                    >
                      {body}
                    </button>
                  ) : (
                    <div className="py-3">{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
        {show3d ? (
          <div className="lp-soft relative h-[60svh] min-h-80" role="img" aria-label={MODEL_LABEL}>
            <Stage still activeId={part} />
          </div>
        ) : (
          <p className="text-muted">The 3D board is switched off or not supported in this browser.</p>
        )}
      </div>

      <div>
        <Finale onEnter={onEnter} />
      </div>
    </section>
  )
}

export default function Teardown({ onEnter }) {
  const reduced = useReducedMotion()
  const [show3d] = useState(
    () => !new URLSearchParams(window.location.search).has('no3d') && hasWebGL(),
  )

  if (reduced || !show3d) return <Unpinned onEnter={onEnter} show3d={show3d} />
  return <Pinned onEnter={onEnter} />
}
