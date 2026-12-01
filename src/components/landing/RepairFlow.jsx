const STEPS = [
  ['Find the manual', 'Search repair manuals with safety notes and the tools to bring.'],
  ['Follow it in 3D', 'Lay the overlay on your camera view and line it up by hand.'],
  ['Ask a supervisor', 'A simulated call with pointing and drawing. No video or audio is sent.'],
  ['Log the job', 'Time it, add a photo with consent and note any mistakes.'],
  ['Review the results', 'Supervisors see accuracy, time and first-visit fixes. The history is sample data.'],
]

/** One job from start to finish, in the order the work happens. */
export default function RepairFlow() {
  return (
    <section aria-labelledby="lp-flow" className="lp-wrap grid gap-10 py-24 md:grid-cols-[2fr_3fr] md:py-36">
      <h2 id="lp-flow" tabIndex={-1} className="lp-heading self-start outline-none md:sticky md:top-28">
        One repair, start to finish
      </h2>
      <ol className="relative">
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-[9px] w-0.5 bg-line" />
        {STEPS.map(([title, text]) => (
          <li key={title} className="relative pb-12 pl-12 last:pb-0">
            <span aria-hidden="true" className="absolute top-1 left-0 size-5 rounded-full border-4 border-accent bg-bg" />
            <h3 className="text-2xl sm:text-3xl">{title}</h3>
            <p className="lp-lead mt-1">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
