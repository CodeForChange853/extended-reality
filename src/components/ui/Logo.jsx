export default function Logo({ className = 'size-14' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M8 20v-8a4 4 0 0 1 4-4h8M44 8h8a4 4 0 0 1 4 4v8M56 44v8a4 4 0 0 1-4 4h-8M20 56h-8a4 4 0 0 1-4-4v-8"
        fill="none"
        className="stroke-accent"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="11" className="fill-strong" />
      <circle cx="32" cy="32" r="4" className="fill-card" />
    </svg>
  )
}
