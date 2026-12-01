import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { signOut } from '../lib/auth.js'
import { resetData } from '../lib/store.js'
import { ROLES } from '../nav.js'
import SoundToggle from './SoundToggle.jsx'
import Icon from './ui/Icon.jsx'
import ThemeToggle from './ui/ThemeToggle.jsx'

const ICON_BUTTON =
  'grid size-10 shrink-0 place-items-center rounded-[10px] border-[1.5px] transition-colors'

export default function UserMenu({ user }) {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)

  const handleSignOut = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  const handleReset = () => {
    if (!confirming) return setConfirming(true)
    resetData()
    setConfirming(false)
  }

  return (
    <div className="surface flex h-[72px] shrink-0 items-center gap-2 px-3">
      <div className="mr-1 min-w-0">
        <p className="truncate font-cond text-[15px] leading-tight font-bold tracking-wide text-strong uppercase">
          {user.name}
        </p>
        <p className="text-[13px] leading-tight text-accent-deep">{ROLES[user.role]}</p>
      </div>
      <SoundToggle />
      {user.role === 'admin' && (
        <button
          type="button"
          onClick={handleReset}
          onBlur={() => setConfirming(false)}
          title="Reset demo data"
          className={`${ICON_BUTTON} ${
            confirming
              ? '!w-auto border-danger bg-danger px-3 font-cond text-sm font-semibold text-bg uppercase'
              : 'border-line text-strong-2 hover:border-line-strong'
          }`}
        >
          {confirming ? 'Confirm reset' : <Icon name="reset" className="size-5" />}
          {!confirming && <span className="sr-only">Reset demo data</span>}
        </button>
      )}
      <ThemeToggle />
      <NavLink
        to="/about"
        title="About this prototype"
        className={({ isActive }) =>
          `${ICON_BUTTON} ${isActive ? 'border-accent/50 bg-accent-soft text-accent-deep' : 'border-line text-strong-2 hover:border-line-strong'}`
        }
      >
        <Icon name="info" className="size-5" />
        <span className="sr-only">About this prototype</span>
      </NavLink>
      <button
        type="button"
        onClick={handleSignOut}
        title="Sign out"
        className={`${ICON_BUTTON} border-line text-strong-2 hover:border-line-strong`}
      >
        <Icon name="logout" className="size-5" />
        <span className="sr-only">Sign out</span>
      </button>
    </div>
  )
}
