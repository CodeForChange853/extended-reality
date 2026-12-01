import { isSample } from '../data/seed.js'
import Icon from './ui/Icon.jsx'

/**
 * Says plainly when figures include the demo history. `jobs` are the jobs on show;
 * `others` are further records that the page counts.
 */
export default function SampleNote({ jobs, others = [] }) {
  const sample = jobs.filter(isSample).length
  if (!sample && !others.some(isSample)) return null

  return (
    <p role="note" className="surface flex items-center gap-3 !border-accent/60 px-4 py-2.5 text-sm text-strong">
      <Icon name="info" className="size-6 shrink-0 text-accent-deep" />
      <span>
        <strong className="font-cond tracking-wider uppercase">Sample data. </strong>
        These figures include records made up for the demo
        {sample > 0 && ` (jobs shown: ${sample} of ${jobs.length})`}. They are not results from real
        users.
      </span>
    </p>
  )
}
