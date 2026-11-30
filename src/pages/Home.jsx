import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import EquipmentArt from '../components/svg/EquipmentArt.jsx'
import Button from '../components/ui/Button.jsx'
import CalloutLayer from '../components/ui/CalloutLayer.jsx'
import Card from '../components/ui/Card.jsx'
import CardCarousel from '../components/ui/CardCarousel.jsx'
import Stage from '../components/ui/Stage.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import Toolbar from '../components/ui/Toolbar.jsx'
import { calloutsFor } from '../data/equipment.js'
import { useStatus } from '../hooks/useStatus.js'
import { useData } from '../lib/store.js'

const ASSET_STATUS = {
  operational: 'Operational',
  'needs-repair': 'Needs repair',
  'under-repair': 'Under repair',
}

const VR_CARD = { id: 'vr', title: 'VR practice', subtitle: 'PC tower workbench', icon: 'goggles' }

function StepList({ steps, current, onSelect }) {
  return (
    <ol className="space-y-1">
      {steps.map((step, index) => (
        <li key={step.id}>
          <button
            type="button"
            onClick={() => onSelect(index)}
            aria-current={index === current ? 'step' : undefined}
            className="flex w-full gap-3 rounded-lg py-1 text-left hover:bg-bg-deep/60"
          >
            <span
              className={`grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs ${
                index < current
                  ? 'bg-success text-white'
                  : index === current
                    ? 'bg-accent text-white'
                    : 'bg-bg-deep text-muted'
              }`}
            >
              {index + 1}
            </span>
            <span className={index === current ? 'font-semibold text-navy' : ''}>{step.title}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

function Details({ rows }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="font-semibold text-navy">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function Home() {
  const { user } = useOutletContext()
  const { manuals, assets, jobLogs } = useData()
  const navigate = useNavigate()
  const [selection, setSelection] = useState({ manualId: manuals[0]?.id, step: 0 })
  const [labels, setLabels] = useState(true)

  const manual = manuals.find((item) => item.id === selection.manualId) ?? manuals[0]
  const asset = assets.find((item) => item.id === manual?.assetId)
  const steps = manual?.steps ?? []
  const stepIndex = Math.min(selection.step, steps.length)
  const step = steps[stepIndex]

  useStatus('Job progress', stepIndex, steps.length)

  if (!manual || !asset) {
    return (
      <Card title="No repair guides" className="h-full">
        <p>An administrator needs to add equipment and a manual.</p>
      </Card>
    )
  }

  const goToStep = (index) => setSelection({ manualId: manual.id, step: index })

  const selectPart = (partId) => {
    const index = steps.findIndex((item) => item.partId === partId)
    if (index >= 0) goToStep(index)
  }

  const cards = [
    ...manuals.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: assets.find((entry) => entry.id === item.assetId)?.name ?? 'Unassigned',
      icon: item.icon,
      done: jobLogs.some((log) => log.userId === user.id && log.manualId === item.id),
    })),
    VR_CARD,
  ]

  const selectCard = (id) => {
    if (id === VR_CARD.id) navigate('/vr-training')
    else setSelection({ manualId: id, step: 0 })
  }

  return (
    <div className="grid gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex min-h-0 min-w-0 flex-col gap-2">
        <Stage
          className="flex-1"
          toolbar={
            <Toolbar
              hint="Select a label to jump to its step"
              actions={[
                {
                  id: 'labels',
                  label: 'Show or hide labels',
                  icon: 'ar',
                  pressed: labels,
                  onClick: () => setLabels((value) => !value),
                },
                { id: 'reset', label: 'Restart steps', icon: 'reset', onClick: () => goToStep(0) },
              ]}
            />
          }
        >
          <EquipmentArt visual={asset.visual} className="size-full" />
          {labels && (
            <CalloutLayer
              items={calloutsFor(asset.visual)}
              activeId={step?.partId}
              onSelect={selectPart}
            />
          )}
        </Stage>
        <CardCarousel title="Repair guides" items={cards} activeId={manual.id} onSelect={selectCard} />
      </div>

      <div className="flex min-h-0 flex-col gap-3">
        <Tabs
          label="Job information"
          className="flex-1"
          tabs={[
            {
              id: 'steps',
              label: 'Steps',
              content: <StepList steps={steps} current={stepIndex} onSelect={goToStep} />,
            },
            {
              id: 'manual',
              label: 'Manual',
              content: (
                <div className="space-y-3">
                  <p>{manual.summary}</p>
                  <p className="rounded-lg bg-danger-soft p-3 text-navy">
                    <strong>Safety: </strong>
                    {manual.safety}
                  </p>
                  <Details rows={[['Tools', manual.tools.join(', ')]]} />
                </div>
              ),
            },
            {
              id: 'asset',
              label: 'Asset',
              content: (
                <Details
                  rows={[
                    ['Name', asset.name],
                    ['Asset tag', asset.tag],
                    ['Location', asset.location],
                    ['Status', ASSET_STATUS[asset.status] ?? asset.status],
                  ]}
                />
              ),
            },
          ]}
        />
        <Card
          title="Current step"
          actions={
            <span className="font-mono text-sm">
              {Math.min(stepIndex + 1, steps.length)}/{steps.length}
            </span>
          }
        >
          <p className="min-h-18 text-navy">{step?.instruction ?? 'All steps reviewed.'}</p>
          <div className="mt-3 flex gap-2">
            <Button variant="ghost" disabled={stepIndex === 0} onClick={() => goToStep(stepIndex - 1)}>
              Back
            </Button>
            <Button
              className="flex-1"
              disabled={stepIndex >= steps.length}
              onClick={() => goToStep(stepIndex + 1)}
            >
              {stepIndex === steps.length - 1 ? 'Finish' : 'Next step'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
