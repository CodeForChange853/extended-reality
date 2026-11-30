import Icon from './ui/Icon.jsx'

export default function StatTile({ label, value, detail, icon }) {
  return (
    <div className="surface flex items-center gap-4 p-4">
      {icon && (
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-deep">
          <Icon name={icon} className="size-7" />
        </span>
      )}
      <div className="min-w-0">
        <p className="font-cond text-sm font-semibold tracking-wider text-muted uppercase">{label}</p>
        <p className="text-4xl leading-tight font-semibold text-strong">{value}</p>
        {detail && <p className="text-[13px] text-muted">{detail}</p>}
      </div>
    </div>
  )
}
