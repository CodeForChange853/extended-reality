import { useEffect, useRef } from 'react'
import Button from '../ui/Button.jsx'
import Logo from '../ui/Logo.jsx'

// The problem, one line at a time
const PROBLEM = ['A computer will not start.', 'The manual is on paper.', 'The senior technician is on another call.']
// Seconds until each line arrives
const BEAT = 0.95
const ANSWER_AT = 0.4 + PROBLEM.length * BEAT

const OPEN_KEYS = ['Enter', 'Escape', ' ', 'ArrowDown', 'ArrowRight', 'PageDown']

/**
 * The first screen: the problem, then the answer. It stays until the presenter presses
 * the button, a key (including those of a slide clicker) or scrolls, then parts like a
 * pair of doors.
 */
export default function Gate({ opening, onOpen }) {
  const button = useRef(null)

  useEffect(() => {
    button.current.focus({ preventScroll: true })
    const root = document.documentElement
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const key = (event) => {
      if (!OPEN_KEYS.includes(event.key)) return
      event.preventDefault()
      onOpen()
    }
    const wheel = (event) => event.deltaY > 0 && onOpen()
    window.addEventListener('keydown', key)
    window.addEventListener('wheel', wheel, { passive: true })
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('wheel', wheel)
    }
  }, [onOpen])

  return (
    <div
      className="lp-gate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lp-answer"
      data-opening={opening || undefined}
    >
      <span aria-hidden="true" className="lp-door lp-door-left" />
      <span aria-hidden="true" className="lp-door lp-door-right" />

      <div className="lp-gate-copy">
        <div className="lp-wrap my-auto py-8">
          {PROBLEM.map((line, i) => (
            <p
              key={line}
              className="lp-problem"
              style={{ '--at': `${0.3 + i * BEAT}s`, '--dim': `${ANSWER_AT}s` }}
            >
              {line}
            </p>
          ))}
          <p id="lp-answer" className="lp-answer" style={{ '--at': `${ANSWER_AT}s` }}>
            Put the guidance on the equipment itself.
          </p>
          <div className="lp-enter mt-8 flex flex-wrap items-center gap-x-6 gap-y-3" style={{ '--at': `${ANSWER_AT + 0.6}s` }}>
            <Button ref={button} className="min-h-14 px-7 text-xl" onClick={onOpen}>
              Enter XR FieldAssist
            </Button>
            <span className="flex items-center gap-3">
              <Logo className="size-9" />
              <span className="font-semibold text-ink">AR and VR support for field teams</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
