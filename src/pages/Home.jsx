import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import Motherboard, { MOTHERBOARD_POINTS } from '../components/svg/Motherboard.jsx'
import Button from '../components/ui/Button.jsx'
import CalloutLayer from '../components/ui/CalloutLayer.jsx'
import Card from '../components/ui/Card.jsx'
import CardCarousel from '../components/ui/CardCarousel.jsx'
import Stage from '../components/ui/Stage.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import Toolbar from '../components/ui/Toolbar.jsx'

// Preview content for approving the look. Phase 1 replaces it with seeded data.
const PARTS = [
  {
    id: 'cpu',
    title: 'Processor',
    icon: 'box',
    text: 'Check cooler and fan.',
    color: '#2c5f9e',
    anchor: MOTHERBOARD_POINTS.cpu,
    box: { x: -6, y: 8, w: 25 },
  },
  {
    id: 'atxPower',
    title: '24-pin power',
    icon: 'power',
    text: 'Seat until it clicks.',
    color: '#f86b1d',
    anchor: MOTHERBOARD_POINTS.atxPower,
    box: { x: 81, y: 10, w: 25 },
  },
  {
    id: 'cmos',
    title: 'CMOS battery',
    icon: 'clipboard',
    text: 'Keeps BIOS settings.',
    color: '#27a689',
    anchor: MOTHERBOARD_POINTS.cmos,
    box: { x: -6, y: 72, w: 25 },
  },
  {
    id: 'resetPin',
    title: 'Reset pins',
    icon: 'reset',
    text: 'Front panel header.',
    color: '#cf4532',
    anchor: MOTHERBOARD_POINTS.resetPin,
    box: { x: 81, y: 80, w: 25 },
  },
]

const STEPS = [
  'Power off the unit and unplug the cord.',
  'Open the side panel and ground yourself.',
  'Reseat the 24-pin power connector.',
  'Check the front panel reset pins.',
  'Close the panel and test the boot.',
]

const GUIDES = [
  { id: 'pc', title: 'PC will not boot', subtitle: 'OptiPlex desktop', icon: 'power', done: true },
  { id: 'router', title: 'Router reset', subtitle: 'Cisco router', icon: 'ar' },
  { id: 'projector', title: 'Dim projector', subtitle: 'Epson projector', icon: 'alert' },
  { id: 'vr', title: 'VR practice', subtitle: 'PC tower workbench', icon: 'goggles' },
]

export default function Home() {
  const { setStatus } = useOutletContext()
  const [partId, setPartId] = useState('atxPower')
  const [guideId, setGuideId] = useState('pc')
  const [step, setStep] = useState(0)
  const [labels, setLabels] = useState(true)

  useEffect(() => {
    setStatus({ label: 'Job progress', value: step, total: STEPS.length })
  }, [step, setStatus])

  const stepList = (
    <ol className="space-y-2">
      {STEPS.map((text, index) => (
        <li key={text} className="flex gap-3">
          <span
            className={`grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs ${
              index < step
                ? 'bg-success text-white'
                : index === step
                  ? 'bg-accent text-white'
                  : 'bg-bg-deep text-muted'
            }`}
          >
            {index + 1}
          </span>
          <span className={index === step ? 'font-semibold text-navy' : ''}>{text}</span>
        </li>
      ))}
    </ol>
  )

  return (
    <div className="grid gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex min-h-0 min-w-0 flex-col gap-2">
        <Stage
          className="flex-1"
          toolbar={
            <Toolbar
              hint="Select a label to inspect a part"
              actions={[
                {
                  id: 'labels',
                  label: 'Show or hide labels',
                  icon: 'ar',
                  pressed: labels,
                  onClick: () => setLabels((value) => !value),
                },
                {
                  id: 'reset',
                  label: 'Restart steps',
                  icon: 'reset',
                  onClick: () => setStep(0),
                },
              ]}
            />
          }
        >
          <Motherboard className="size-full" />
          {labels && <CalloutLayer items={PARTS} activeId={partId} onSelect={setPartId} />}
        </Stage>
        <CardCarousel title="Repair guides" items={GUIDES} activeId={guideId} onSelect={setGuideId} />
      </div>

      <div className="flex min-h-0 flex-col gap-3">
        <Tabs
          label="Job information"
          className="flex-1"
          tabs={[
            { id: 'steps', label: 'Steps', content: stepList },
            {
              id: 'manual',
              label: 'Manual',
              content: (
                <p>
                  Quick reference for the selected equipment: safety notes, required tools and the
                  full procedure will appear here.
                </p>
              ),
            },
            {
              id: 'asset',
              label: 'Asset',
              content: (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                  <dt className="font-semibold text-navy">Asset tag</dt>
                  <dd className="font-mono">ICT-PC-014</dd>
                  <dt className="font-semibold text-navy">Location</dt>
                  <dd>Computer Laboratory 2</dd>
                  <dt className="font-semibold text-navy">Status</dt>
                  <dd>Needs repair</dd>
                </dl>
              ),
            },
          ]}
        />
        <Card
          title="Current step"
          actions={
            <span className="font-mono text-sm">
              {Math.min(step + 1, STEPS.length)}/{STEPS.length}
            </span>
          }
        >
          <p className="min-h-12 text-navy">{STEPS[step] ?? 'All steps complete. Log the job.'}</p>
          <div className="mt-3 flex gap-2">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
              Back
            </Button>
            <Button
              className="flex-1"
              disabled={step === STEPS.length}
              onClick={() => setStep(step + 1)}
            >
              {step === STEPS.length - 1 ? 'Finish' : 'Next step'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
