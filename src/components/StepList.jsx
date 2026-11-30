/** Steps with progress. Without `onSelect` the list is read-only. */
export default function StepList({ steps, current, onSelect }) {
  const Row = onSelect ? 'button' : 'div'
  return (
    <ol className="space-y-1">
      {steps.map((step, index) => (
        <li key={step.id}>
          <Row
            {...(onSelect && { type: 'button', onClick: () => onSelect(index) })}
            aria-current={index === current ? 'step' : undefined}
            className={`flex w-full gap-3 rounded-lg py-1 text-left ${onSelect ? 'hover:bg-bg-deep/60' : ''}`}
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
          </Row>
        </li>
      ))}
    </ol>
  )
}
