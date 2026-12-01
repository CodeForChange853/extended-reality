import { toggleTheme, useTheme } from '../../lib/theme.js'
import Icon from './Icon.jsx'

/** Shows the theme it switches to: a sun while dark, a moon while light. */
export default function ThemeToggle({ className = '' }) {
  const dark = useTheme() === 'dark'
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      className={`grid size-10 shrink-0 place-items-center rounded-[10px] border-[1.5px] border-line text-strong-2 transition-colors hover:border-line-strong ${className}`}
    >
      <Icon name={dark ? 'sun' : 'moon'} className="size-5" />
      <span className="sr-only">{label}</span>
    </button>
  )
}
