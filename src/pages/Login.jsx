import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Scenery, { SkyScenery } from '../components/svg/Scenery.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import Logo from '../components/ui/Logo.jsx'
import ThemeToggle from '../components/ui/ThemeToggle.jsx'
import { DEMO_PASSWORD } from '../data/seed.js'
import { signIn, signInAs, useUser } from '../lib/auth.js'
import { canAccess } from '../nav.js'

const DEMO_ROLES = [
  { role: 'technician', label: 'Technician', text: 'Guides, calls and job logs', icon: 'ar' },
  { role: 'supervisor', label: 'Supervisor', text: 'Oversight and reports', icon: 'chart' },
  { role: 'admin', label: 'System Admin', text: 'Assets, manuals and data', icon: 'box' },
]

const FIELD =
  'mt-1 w-full rounded-[10px] border-[1.5px] border-line bg-field px-3 py-2.5 text-strong placeholder:text-faint focus:border-accent'

export default function Login() {
  const user = useUser()
  const navigate = useNavigate()
  const from = useLocation().state?.from
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (user) {
    return <Navigate to={canAccess(user.role, from) ? from : '/'} replace />
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!signIn(email, password)) setError('Email or password is incorrect.')
  }

  const handleDemo = (role) => {
    if (!signInAs(role)) {
      setError('That demo account is missing. Clear this site’s data and reload.')
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 py-8">
      <Scenery />
      <ThemeToggle className="absolute top-4 right-4 bg-card" />
      <div className="flex items-center gap-4">
        <Logo />
        <div>
          <h1 className="text-3xl leading-none sm:text-4xl">
            XR <span className="text-accent">FieldAssist</span>
          </h1>
          <p className="mt-1 font-cond text-xs font-medium tracking-[0.3em] text-muted uppercase sm:text-sm">
            Guide · Repair · Train · Report
          </p>
        </div>
      </div>
      <SkyScenery className="hidden h-14 w-full max-w-xl sm:block [@media(max-height:800px)]:hidden" />

      <div className="panel w-full max-w-3xl p-2">
        <div className="surface grid gap-6 p-5 md:grid-cols-2 md:p-7">
          <section>
            <h2 className="text-lg">One-click demo</h2>
            <div className="mt-3 space-y-3">
              {DEMO_ROLES.map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => handleDemo(demo.role)}
                  className="surface flex w-full items-center gap-3 px-3 py-3 text-left transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lift"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-deep">
                    <Icon name={demo.icon} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-cond text-base font-bold tracking-wide text-strong uppercase">
                      {demo.label}
                    </span>
                    <span className="block text-sm text-muted">{demo.text}</span>
                  </span>
                  <Icon name="right" className="size-5 text-faint" />
                </button>
              ))}
            </div>
          </section>

          <form onSubmit={handleSubmit} className="flex flex-col md:border-l-[1.5px] md:border-line md:pl-6">
            <h2 className="text-lg">Sign in</h2>
            <label className="mt-3 block text-sm font-semibold text-strong">
              Email
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="technician@fieldassist.demo"
                className={FIELD}
              />
            </label>
            <label className="mt-3 block text-sm font-semibold text-strong">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={FIELD}
              />
            </label>
            <p role="alert" className="min-h-6 py-1 text-sm text-danger">
              {error}
            </p>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
            <p className="mt-3 text-[13px] text-muted">
              Demo password: <span className="font-mono text-strong">{DEMO_PASSWORD}</span>. Prototype
              sign-in runs in this browser only.
            </p>
          </form>
        </div>
      </div>
    </main>
  )
}
