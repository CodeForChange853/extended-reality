import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'

const STEPS = [
  ['Open the manual', 'The equipment record, safety notes and tools are on the phone in seconds.'],
  ['Follow the AR guide', 'Each step appears over the real equipment, on the part that needs work.'],
  ['Call a supervisor', 'Live video with annotations shows the technician exactly where to look.'],
  ['Log the job', 'Time, notes and a photo are recorded before leaving the site.'],
  ['Review the results', 'Supervisors track task accuracy, completion time and first-visit fix rate.'],
]

/** Fills the line as far as the lower middle of the screen and lights each step passed. */
function useFillingLine(ref, enabled) {
  useEffect(() => {
    if (!enabled) return undefined
    const list = ref.current
    const steps = list.querySelectorAll('li')
    let frame = 0
    const paint = () => {
      frame = 0
      const mark = window.innerHeight * 0.65
      const { top, height } = list.getBoundingClientRect()
      list.style.setProperty('--fill', Math.min(1, Math.max(0, (mark - top) / height)))
      for (const step of steps) step.toggleAttribute('data-lit', step.getBoundingClientRect().top < mark)
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(paint)
    }
    list.dataset.live = ''
    paint()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      delete list.dataset.live
      list.style.removeProperty('--fill')
    }
  }, [ref, enabled])
}

/** One job from start to finish, in the order the work happens. */
export default function RepairFlow() {
  const list = useRef(null)
  useFillingLine(list, !useReducedMotion())

  return (
    <section aria-labelledby="lp-flow" className="lp-wrap grid gap-10 py-24 md:grid-cols-2 md:py-36">
      <h2 id="lp-flow" tabIndex={-1} className="lp-heading self-start outline-none md:sticky md:top-28">
        One repair, start to finish
      </h2>
      <ol ref={list} className="lp-flow relative">
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-[9px] w-0.5 bg-line">
          <span className="lp-flow-fill" />
        </span>
        {STEPS.map(([title, text]) => (
          <li key={title} className="relative pb-12 pl-12 last:pb-0">
            <span aria-hidden="true" className="lp-dot" />
            <h3 className="text-2xl sm:text-3xl">{title}</h3>
            <p className="lp-lead mt-1">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
