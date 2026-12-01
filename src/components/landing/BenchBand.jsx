import { BENCH_JOBS } from '../../data/bench.js'
import Icon from '../ui/Icon.jsx'

/** The highlight feature, on the one solid pink block of the page. */
export default function BenchBand({ onEnter }) {
  return (
    <section aria-labelledby="lp-bench" className="bg-accent-bottom py-20 text-white md:py-28">
      <div className="lp-wrap grid gap-12 md:grid-cols-2 md:items-center">
        <div>
          <h2 id="lp-bench" className="lp-heading text-white">
            Five repairs you can play
          </h2>
          <p className="lp-lead mt-5">
            Pick a job, then drag tools and parts onto a 3D model. Wrong moves are explained and
            your score is saved.
          </p>
          <button
            type="button"
            onClick={(event) => onEnter('technician', '/repair-bench', event)}
            className="mt-7 inline-flex min-h-12 items-center rounded-[10px] bg-white px-6 font-cond text-lg font-bold tracking-wide text-[#a80955] uppercase transition hover:-translate-y-0.5 focus-visible:outline-white"
          >
            Play the Repair Bench
          </button>
          <p className="mt-6 max-w-sm text-sm">
            There is also a scored VR lab with a split-screen preview. Headset use is untested.
          </p>
        </div>
        <ul className="border-t-2 border-white/35">
          {Object.entries(BENCH_JOBS).map(([id, job]) => (
            <li key={id} className="border-b-2 border-white/35">
              <button
                type="button"
                onClick={(event) => onEnter('technician', '/repair-bench', event, { job: id })}
                className="lp-job group flex w-full items-center justify-between gap-4 px-3 py-4 text-left font-cond text-2xl font-bold tracking-wide uppercase focus-visible:outline-white sm:text-3xl"
              >
                {job.title}
                <Icon name="right" className="size-7 shrink-0 transition group-hover:translate-x-1" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
