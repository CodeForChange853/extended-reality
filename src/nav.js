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
  { path: '/manuals', label: 'Manuals', icon: 'book', phase: 3, roles: EVERYONE },
  { path: '/ar-guide', label: 'AR Guide', icon: 'ar', phase: 3, roles: EVERYONE },
  { path: '/expert-call', label: 'Expert', icon: 'headset', phase: 4, roles: ['technician', 'supervisor'] },
  { path: '/vr-training', label: 'VR Lab', icon: 'goggles', phase: 5, roles: EVERYONE },
  { path: '/task-log', label: 'Task Log', icon: 'clipboard', phase: 2, roles: EVERYONE },
  { path: '/dashboard', label: 'Dashboard', icon: 'chart', phase: 2, roles: OVERSIGHT },
  { path: '/assets', label: 'Assets', icon: 'box', phase: 2, roles: ['admin'] },
  { path: '/reports', label: 'Reports', icon: 'report', phase: 2, roles: OVERSIGHT },
]

export function canAccess(role, path) {
  return NAV_ITEMS.some((item) => item.path === path && item.roles.includes(role))
}

export function navFor(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}
