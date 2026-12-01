import { useEffect, useState } from 'react'
import Logo from './Logo.jsx'

const MIN_MS = 700

export default function Loader() {
  const [done, setDone] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    let active = true
    const wait = new Promise((resolve) => setTimeout(resolve, MIN_MS))
    Promise.all([wait, document.fonts.ready]).then(() => {
      if (!active) return
      setDone(true)
      // Entrance animations wait for this (styles/landing.css)
      document.documentElement.dataset.ready = ''
    })
    return () => {
      active = false
    }
  }, [])

  if (gone) return null

  return (
    <div
      role="status"
      onTransitionEnd={() => done && setGone(true)}
      className={`fixed inset-0 z-50 grid place-items-center bg-bg transition-opacity duration-500 print:hidden ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className="absolute inset-0 bg-[linear-gradient(90deg,#d6c6af4d_1px,transparent_1px),linear-gradient(#d6c6af4d_1px,transparent_1px)] [mask-image:radial-gradient(circle,#000_0,transparent_62%)] bg-[size:28px_28px]"
        aria-hidden="true"
      />
      <div className="relative flex flex-col items-center">
        <Logo className="size-20" />
        <p className="mt-4 font-cond text-3xl font-bold tracking-wide text-strong uppercase">
          XR <span className="text-accent">FieldAssist</span>
        </p>
        <div className="relative mt-5 h-2 w-56 overflow-hidden rounded bg-track">
          <span
            className={`absolute inset-0 origin-left bg-linear-to-b from-accent-top to-accent-bottom transition-transform duration-500 ${
              done ? 'scale-x-100' : 'scale-x-75'
            }`}
          />
          <span className="absolute inset-y-0 left-0 w-1/3 animate-shine bg-linear-to-r from-transparent via-white/50 to-transparent" />
        </div>
        <p className="mt-3 font-cond text-sm font-medium tracking-[0.16em] text-faint uppercase">
          Loading workbench
        </p>
      </div>
    </div>
  )
}
