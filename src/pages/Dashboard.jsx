import { Link } from 'react-router-dom'
import BarList from '../components/BarList.jsx'
import JobTable from '../components/JobTable.jsx'
import SampleNote from '../components/SampleNote.jsx'
import StatTile from '../components/StatTile.jsx'
import Card from '../components/ui/Card.jsx'
import { formatDuration, formatPercent } from '../lib/format.js'
import { summarize } from '../lib/kpi.js'
import { useData } from '../lib/store.js'

/** Figures for each entry of `list` that has at least one job. */
function breakdown(list, logs, key) {
  return list
    .map((item) => ({ item, figures: summarize(logs.filter((log) => log[key] === item.id)) }))
    .filter(({ figures }) => figures.count > 0)
}

const jobs = (count) => `${count} ${count === 1 ? 'job' : 'jobs'}`

export default function Dashboard() {
  const data = useData()
  const { jobLogs, assets, users } = data
  const overall = summarize(jobLogs)
  const recent = jobLogs.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)

  const timeByAsset = breakdown(assets, jobLogs, 'assetId')
    .sort((a, b) => b.figures.avgDurationSec - a.figures.avgDurationSec)
    .map(({ item, figures }) => ({
      id: item.id,
      label: item.name,
      value: figures.avgDurationSec,
      display: formatDuration(figures.avgDurationSec),
      detail: `${jobs(figures.count)}, ${formatPercent(figures.fixRate)} fixed on first visit`,
    }))

  const accuracyByTechnician = breakdown(users, jobLogs, 'userId')
    .sort((a, b) => b.figures.accuracy - a.figures.accuracy)
    .map(({ item, figures }) => ({
      id: item.id,
      label: item.name,
      value: figures.accuracy,
      display: formatPercent(figures.accuracy),
      detail: `${jobs(figures.count)}, average ${formatDuration(figures.avgDurationSec)}`,
    }))

  return (
    <div className="flex flex-col gap-3">
      <SampleNote jobs={jobLogs} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Task accuracy" icon="check" value={formatPercent(overall.accuracy)} detail="Steps done without a mistake" />
        <StatTile label="Avg. completion time" icon="reset" value={formatDuration(overall.avgDurationSec)} detail="From timer start to submit" />
        <StatTile label="First-visit fix rate" icon="power" value={formatPercent(overall.fixRate)} detail="Fixed without a return trip" />
        <StatTile label="Jobs logged" icon="clipboard" value={overall.count} detail="All recorded jobs" />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="Average time by equipment">
          <BarList items={timeByAsset} />
        </Card>
        <Card title="Task accuracy by technician">
          <BarList items={accuracyByTechnician} max={1} />
        </Card>
      </div>

      <Card
        title="Latest jobs"
        actions={
          <Link to="/reports" className="font-semibold text-accent-deep underline underline-offset-4">
            Full report
          </Link>
        }
      >
        <JobTable logs={recent} data={data} />
      </Card>
    </div>
  )
}
