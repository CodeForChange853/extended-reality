export default function Card({ title, actions, className = '', bodyClassName = '', children }) {
  return (
    <section className={`panel flex min-h-0 flex-col p-2 ${className}`}>
      {(title || actions) && (
        <header className="flex min-h-11 items-center justify-between gap-3 px-3 pb-1">
          <h2 className="text-lg">{title}</h2>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={`surface min-h-0 flex-1 p-4 ${bodyClassName}`}>{children}</div>
    </section>
  )
}
