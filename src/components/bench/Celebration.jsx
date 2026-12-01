/** The finish of a repair: confetti over the stage and a star rating. */
import { useState } from 'react'
import { starsFor } from '../../lib/bench.js'
import Button from '../ui/Button.jsx'

// The text colours are near white when dark and near black when light, so they show on both
const COLORS = ['#ff3d9a', '#ff7cba', 'var(--color-strong)', 'var(--color-strong-2)', '#cf0f70']
const STAR = 'M16 3.5l3.8 7.9 8.7 1.2-6.3 6 1.5 8.6L16 23.1l-7.7 4.1 1.5-8.6-6.3-6 8.7-1.2z'

function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 110 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      width: 6 + Math.random() * 7,
      height: 8 + Math.random() * 10,
      background: COLORS[i % COLORS.length],
      borderRadius: i % 3 ? 2 : 999,
      animationDelay: `${Math.random() * 0.9}s`,
      animationDuration: `${2.2 + Math.random() * 1.8}s`,
      '--drift': `${(Math.random() - 0.5) * 220}px`,
      '--spin': `${(Math.random() - 0.5) * 1440}deg`,
    })),
  )

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((style, i) => (
        <span key={i} className="confetti" style={style} />
      ))}
    </div>
  )
}

export default function Celebration({ title, run, onRestart }) {
  const stars = starsFor(run.wrong)

  return (
    <>
      <Confetti />
      <section
        role="status"
        className="surface animate-arrive absolute bottom-3 left-1/2 flex w-[min(94%,38rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-5 gap-y-2 !border-accent p-4 text-center shadow-lift"
      >
        <div className="flex gap-1" role="img" aria-label={`${stars} of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <svg
              key={n}
              viewBox="0 0 32 32"
              className={`animate-pop size-12 ${n <= stars ? 'fill-accent stroke-accent-deep' : 'fill-track stroke-line-strong'}`}
              style={{ animationDelay: `${1.3 + n * 0.28}s` }}
              strokeWidth="1.5"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={STAR} />
            </svg>
          ))}
        </div>
        <div>
          <h2 className="text-2xl text-accent-deep">{title}</h2>
          <p className="text-strong">
            {run.correct} steps, {run.wrong} {run.wrong === 1 ? 'mistake' : 'mistakes'}. Score saved for
            your supervisor.
          </p>
        </div>
        <Button onClick={onRestart}>Play again</Button>
      </section>
    </>
  )
}
