import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { hasSignedOut, useUser } from '../lib/auth.js'
import Landing from '../pages/Landing.jsx'

export default function RequireUser() {
  const user = useUser()
  const location = useLocation()

  if (!user) {
    // The front door. Any other address asks for a sign-in first.
    if (location.pathname === '/') return <Landing />
    const state = hasSignedOut() ? null : { from: location.pathname }
    return <Navigate to="/login" replace state={state} />
  }
  return <Outlet context={{ user }} />
}
