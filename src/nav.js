export const ROLES = {
  technician: 'Technician',
  supervisor: 'Supervisor',
  admin: 'System Admin',
}

const EVERYONE = ['technician', 'supervisor', 'admin']
const OVERSIGHT = ['supervisor', 'admin']

/** Navigation and page permissions: `roles` is the single source of truth for both. */
export const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: 'home', roles: EVERYONE },
  { path: '/manuals', label: 'Manuals', icon: 'book', roles: EVERYONE },
  { path: '/ar-guide', label: 'AR Guide', icon: 'ar', roles: EVERYONE },
  { path: '/expert-call', label: 'Expert', icon: 'headset', roles: ['technician', 'supervisor'] },
  { path: '/vr-training', label: 'VR Lab', icon: 'goggles', roles: EVERYONE },
  { path: '/repair-bench', label: 'Bench', icon: 'wrench', roles: EVERYONE },
  { path: '/task-log', label: 'Task Log', icon: 'clipboard', roles: EVERYONE },
  { path: '/dashboard', label: 'Dashboard', icon: 'chart', roles: OVERSIGHT },
  { path: '/assets', label: 'Assets', icon: 'box', roles: ['admin'] },
  { path: '/reports', label: 'Reports', icon: 'report', roles: OVERSIGHT },
  // Opened from the header, to keep the side menu to the working pages
  { path: '/about', label: 'About', icon: 'info', roles: EVERYONE, inMenu: false },
]

/** The page each role starts on after signing in. */
const LANDING = { technician: '/', supervisor: '/dashboard', admin: '/assets' }

export function canAccess(role, path) {
  return NAV_ITEMS.some((item) => item.path === path && item.roles.includes(role))
}

export function navFor(role) {
  return NAV_ITEMS.filter((item) => item.inMenu !== false && item.roles.includes(role))
}

/**
 * Where to go after signing in: the page that was asked for if the role may open it,
 * otherwise the role's own start page. Everyone arrives at "/", so it is not a request.
 */
export function destinationFor(role, requested) {
  if (requested !== '/' && canAccess(role, requested)) return requested
  return LANDING[role] ?? '/'
}
