import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import Details from '../components/Details.jsx'
import EquipmentStage from '../components/EquipmentStage.jsx'
import StepList from '../components/StepList.jsx'
import Button from '../components/ui/Button.jsx'
import Card from '../components/ui/Card.jsx'
import CardCarousel from '../components/ui/CardCarousel.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import { ASSET_STATUS } from '../data/labels.js'
import { useStatus } from '../hooks/useStatus.js'
import { useData } from '../lib/store.js'

// Cards that open a practice page instead of selecting a manual
const PRACTICE = [
  { id: 'bench', title: 'Repair Bench', subtitle: 'Drag-and-drop repair', icon: 'wrench', path: '/repair-bench' },
  { id: 'vr', title: 'VR practice', subtitle: 'PC tower workbench', icon: 'goggles', path: '/vr-training' },
]

export default function Home() {
  const { user } = useOutletContext()
  const { manuals, assets, jobLogs } = useData()
  const navigate = useNavigate()
  const [selection, setSelection] = useState({ manualId: manuals[0]?.id, step: 0 })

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
    ...PRACTICE,
  ]

  const selectCard = (id) => {
    const practice = PRACTICE.find((item) => item.id === id)
    if (practice) navigate(practice.path)
    else setSelection({ manualId: id, step: 0 })
  }

  return (
    <div className="grid gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex min-h-0 min-w-0 flex-col gap-2">
        <EquipmentStage
          className="flex-1"
          visual={asset.visual}
          activeId={step?.partId}
          onSelect={selectPart}
        />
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
                  <p className="rounded-lg bg-danger-soft p-3 text-strong">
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
            <>
              <span className="font-mono text-sm">
                {Math.min(stepIndex + 1, steps.length)}/{steps.length}
              </span>
              <Button variant="ghost" onClick={() => navigate(`/ar-guide?guide=${manual.id}`)}>
                Open in AR
              </Button>
            </>
          }
        >
          <p className="min-h-18 text-strong">{step?.instruction ?? 'All steps reviewed.'}</p>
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
