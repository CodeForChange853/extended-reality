import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { hasSignedOut, useUser } from '../lib/auth.js'

export default function RequireUser() {
  const user = useUser()
  const location = useLocation()

  if (!user) {
    const state = hasSignedOut() ? null : { from: location.pathname }
    return <Navigate to="/login" replace state={state} />
  }
  return <Outlet context={{ user }} />
}
