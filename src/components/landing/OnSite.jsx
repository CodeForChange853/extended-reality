import Icon from '../ui/Icon.jsx'

/** How the system sits in a real workplace: where data goes, and what the office gains. */

const NODES = [
  ['Phone or headset', 'The technician points it at the equipment.', 'ar'],
  ['XR app', 'AR repair guides, expert calls and VR training.', 'goggles'],
  ['Cloud database', 'Asset records, repair manuals and job logs.', 'box'],
  ['Dashboard and reports', 'Job history, usage and completion reports.', 'chart'],
]

const SAFEGUARDS = [
  ['Weak Wi-Fi', 'Guides are cached on the device and stay available offline.'],
  ['Access', 'Technicians, supervisors and administrators each see their own pages.'],
  ['Backup', 'Records are backed up every day.'],
  ['Privacy', 'A job photo is saved only with consent.'],
]

const GAINS = [
  ['Time', 'Fewer repeat trips'],
  ['Cost', 'Less rework and travel'],
  ['Service', 'Faster, consistent repairs'],
  ['Decisions', 'Job data for supervisors'],
]

export function SystemMap() {
  return (
    <section aria-labelledby="lp-system" className="lp-wrap py-24 md:py-32">
      <h2 id="lp-system" className="lp-heading">
        From the field to the office
      </h2>
      <p className="lp-lead mt-5">
        Designed for a school Facilities and ICT office, on a phone or a headset.
      </p>

      <ol className="lp-map mt-14">
        {NODES.map(([title, text, icon]) => (
          <li key={title} className="lp-node">
            <span aria-hidden="true" className="lp-node-icon">
              <Icon name={icon} className="size-7" />
            </span>
            <div>
              <h3 className="text-2xl">{title}</h3>
              <p className="mt-1">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <dl className="mt-16 grid gap-x-12 border-t-[1.5px] border-line md:grid-cols-2">
        {SAFEGUARDS.map(([name, text]) => (
          <div key={name} className="grid gap-1 border-b-[1.5px] border-line py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="font-cond text-lg font-bold tracking-wide text-strong uppercase">{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Gains() {
  return (
    <section aria-labelledby="lp-gains" className="lp-wrap pb-24 md:pb-32">
      <h2 id="lp-gains" className="lp-heading">
        What the office gains
      </h2>
      <dl className="mt-10">
        {GAINS.map(([name, text]) => (
          <div
            key={name}
            className="grid gap-1 border-t-[1.5px] border-line py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] sm:items-baseline sm:gap-8"
          >
            <dt className="font-semibold text-accent-deep">{name}</dt>
            <dd className="lp-gain">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="lp-lead max-w-none border-t-[1.5px] border-line pt-8">
        Success is measured by task accuracy, completion time and first-visit fix rate.
      </p>
    </section>
  )
}
