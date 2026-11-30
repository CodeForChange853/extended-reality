import { Link } from 'react-router-dom'
import { useUser } from '../lib/auth.js'
import { canAccess, ROLES } from '../nav.js'
import Card from './ui/Card.jsx'
import Icon from './ui/Icon.jsx'

export default function RequireRole({ path, children }) {
  const user = useUser()
  if (!user) return null
  if (canAccess(user.role, path)) return children

  return (
    <Card title="Access restricted" className="h-full" bodyClassName="grid place-items-center text-center">
      <div className="flex flex-col items-center gap-3 py-12">
        <span className="grid size-16 place-items-center rounded-2xl bg-danger-soft text-danger">
          <Icon name="lock" className="size-9" />
        </span>
        <p className="font-cond text-xl font-bold tracking-wide text-strong uppercase">
          Not available for your role
        </p>
        <p>
          You are signed in as {ROLES[user.role]}. This page is limited to other roles.
        </p>
        <Link to="/" className="font-semibold text-accent-deep underline underline-offset-4">
          Back to Home
        </Link>
      </div>
    </Card>
  )
}
