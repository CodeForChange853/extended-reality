import Icon from './Icon.jsx'

/** actions: [{ id, label, icon, onClick, pressed, disabled }] */
export default function Toolbar({ hint, actions, className = '' }) {
  return (
    <div
      role="toolbar"
      aria-label={hint}
      className={`surface flex items-center gap-1 !rounded-[13px] p-1 ${className}`}
    >
      {hint && (
        <span className="hidden px-3 text-[13px] whitespace-nowrap text-muted sm:block">{hint}</span>
      )}
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          title={action.label}
          aria-label={action.label}
          aria-pressed={action.pressed}
          disabled={action.disabled}
          onClick={action.onClick}
          className={`grid h-8 w-9 place-items-center rounded-lg transition-colors hover:bg-accent/10 disabled:opacity-35 ${
            action.pressed ? 'bg-accent/10 text-accent-deep' : 'text-strong-2'
          }`}
        >
          <Icon name={action.icon} className="size-5" />
        </button>
      ))}
    </div>
  )
}
