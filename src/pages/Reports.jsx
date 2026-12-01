import { useState } from 'react'
import BenchTable from '../components/BenchTable.jsx'
import JobTable from '../components/JobTable.jsx'
import SampleNote from '../components/SampleNote.jsx'
import StatTile from '../components/StatTile.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import Field, { INPUT } from '../components/ui/Field.jsx'
import { BENCH_JOBS } from '../data/bench.js'
import { isSample } from '../data/seed.js'
import { toCsv } from '../lib/csv.js'
import { downloadFile } from '../lib/download.js'
import { dayKey, formatDate, formatDuration, formatPercent } from '../lib/format.js'
import { accuracy, summarize, usageCounts } from '../lib/kpi.js'
import { useData } from '../lib/store.js'

function csvColumns({ assets, users }) {
  const asset = (log) => assets.find((item) => item.id === log.assetId)
  return [
    ['Date', (log) => dayKey(new Date(log.createdAt))],
    ['Asset tag', (log) => asset(log)?.tag],
    ['Equipment', (log) => asset(log)?.name],
    ['Technician', (log) => users.find((user) => user.id === log.userId)?.name],
    ['Duration (minutes)', (log) => Math.round((log.durationSec / 60) * 10) / 10],
    ['Steps', (log) => log.stepsTotal],
    ['Mistakes', (log) => log.mistakes],
    ['Accuracy (%)', (log) => Math.round(accuracy([log]) * 100)],
    ['Fixed on first visit', (log) => (log.firstVisitFix ? 'Yes' : 'No')],
    ['Notes', (log) => log.notes],
    ['Sample data', (log) => (isSample(log) ? 'Yes' : 'No')],
  ]
}

export default function Reports() {
  const data = useData()
  const [assetId, setAssetId] = useState('')
  const [userId, setUserId] = useState('')

  const logs = data.jobLogs
    .filter((log) => (!assetId || log.assetId === assetId) && (!userId || log.userId === userId))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const benchRuns = (data.benchRuns ?? [])
    .filter(
      (run) => (!assetId || BENCH_JOBS[run.jobId]?.assetId === assetId) && (!userId || run.userId === userId),
    )
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const figures = summarize(logs)
  const usage = usageCounts(data)
  const technicians = data.users.filter((user) =>
    [...data.jobLogs, ...(data.benchRuns ?? [])].some((record) => record.userId === user.id),
  )

  const exportCsv = () => {
    // The byte order mark makes Excel read accented names correctly
    downloadFile(
      `xr-fieldassist-jobs-${dayKey(new Date())}.csv`,
      `﻿${toCsv(csvColumns(data), logs)}`,
      'text/csv;charset=utf-8',
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="hidden font-cond text-xl font-bold text-strong uppercase print:block">
        XR FieldAssist job report · {formatDate(new Date().toISOString())}
      </p>

      <Card className="print:hidden">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Equipment" className="min-w-52 flex-1">
            <select value={assetId} onChange={(e) => setAssetId(e.target.value)} className={INPUT}>
              <option value="">All equipment</option>
              {data.assets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Technician" className="min-w-52 flex-1">
            <select value={userId} onChange={(e) => setUserId(e.target.value)} className={INPUT}>
              <option value="">All technicians</option>
              {technicians.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </Field>
          <Button onClick={exportCsv} disabled={!logs.length}>
            Export CSV
          </Button>
          <Button variant="ghost" onClick={() => window.print()}>
            Print report
          </Button>
        </div>
      </Card>

      {/* The usage totals below also count VR attempts */}
      <SampleNote jobs={logs} others={[...benchRuns, ...data.trainingAttempts]} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4">
        <StatTile label="Jobs" value={figures.count} detail="Matching the filters" />
        <StatTile label="Task accuracy" value={formatPercent(figures.accuracy)} detail="Steps without a mistake" />
        <StatTile label="Avg. time" value={formatDuration(figures.avgDurationSec)} detail="Per job" />
        <StatTile label="First-visit fix" value={formatPercent(figures.fixRate)} detail="No return trip" />
      </div>

      <Card title="Job history">
        <JobTable logs={logs} data={data} emptyText="No jobs match these filters." />
      </Card>

      <Card title="Repair Bench results">
        <BenchTable runs={benchRuns} users={data.users} emptyText="No repairs match these filters." />
      </Card>

      <Card title="System usage (all records)">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5 print:grid-cols-5">
          <StatTile label="Guides opened" value={usage.guidesOpened} />
          <StatTile label="Guides completed" value={usage.guidesCompleted} />
          <StatTile label="Expert calls" value={usage.expertCalls} />
          <StatTile
            label="VR attempts"
            value={usage.vrAttempts}
            detail={`Average score ${formatPercent(usage.vrAccuracy)}`}
          />
          <StatTile
            label="Bench repairs"
            value={usage.benchRuns}
            detail={`Average score ${formatPercent(usage.benchAccuracy)}`}
          />
        </div>
      </Card>
    </div>
  )
}
