import { useSyncExternalStore } from 'react'
import { isMuted, playSound, setMuted, subscribeMuted } from '../lib/sound.js'
import Icon from './ui/Icon.jsx'

export default function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted)
  const label = muted ? 'Turn sound on' : 'Mute sound'

  const toggle = () => {
    setMuted(!muted)
    // Confirms that sound is back
    if (muted) playSound('place')
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      className={`grid size-10 shrink-0 place-items-center rounded-[10px] border-[1.5px] border-line transition-colors hover:border-line-strong ${
        muted ? 'text-faint' : 'text-accent-deep'
      }`}
    >
      <Icon name={muted ? 'mute' : 'sound'} className="size-5" />
    </button>
  )
}
