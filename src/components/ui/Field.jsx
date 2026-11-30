export const INPUT =
  'w-full rounded-[10px] border-[1.5px] border-line bg-white px-3 py-2 text-navy placeholder:text-faint focus:border-accent disabled:bg-bg-deep'

export default function Field({ label, hint, className = '', children }) {
  return (
    <label className={`block text-sm font-semibold text-navy ${className}`}>
      {label}
      <span className="mt-1 block font-normal">{children}</span>
      {hint && <span className="mt-1 block text-[13px] font-normal text-muted">{hint}</span>}
    </label>
  )
}
