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
]

export function canAccess(role, path) {
  return NAV_ITEMS.some((item) => item.path === path && item.roles.includes(role))
}

export function navFor(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}
