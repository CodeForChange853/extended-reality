const VARIANTS = {
  primary:
    'bg-linear-to-b from-accent-top to-accent-bottom text-white shadow-[0_6px_18px_-6px_#ff3d9acc] hover:-translate-y-px',
  ghost: 'border-[1.5px] border-line bg-card text-strong-2 hover:border-line-strong',
  success: 'bg-success text-bg hover:-translate-y-px',
  danger: 'bg-danger text-bg hover:-translate-y-px',
}

export default function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-4 font-cond text-[15px] font-semibold tracking-wide uppercase transition active:translate-y-px disabled:opacity-45 disabled:hover:translate-y-0 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
