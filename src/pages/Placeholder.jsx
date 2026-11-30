import Card from '../components/ui/Card.jsx'
import Icon from '../components/ui/Icon.jsx'

export default function Placeholder({ label, icon, phase }) {
  return (
    <Card title={label} className="h-full" bodyClassName="grid place-items-center text-center">
      <div className="flex flex-col items-center gap-3 py-12">
        <span className="grid size-16 place-items-center rounded-2xl bg-accent-soft text-accent-deep">
          <Icon name={icon} className="size-9" />
        </span>
        <p className="font-cond text-xl font-bold tracking-wide text-navy uppercase">
          Not built yet
        </p>
        <p>This screen arrives in phase {phase} of the build.</p>
      </div>
    </Card>
  )
}
