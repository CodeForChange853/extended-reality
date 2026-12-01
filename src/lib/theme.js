/**
 * Dark ("Black Stage", the default) or light ("Blush"). The choice is stored apart
 * from the app data, so resetting the demo keeps it. index.html reads the same key
 * to set the theme before the first paint.
 */
import { useSyncExternalStore } from 'react'

export const THEME_KEY = 'xrfa:theme'
/** Browser toolbar colour, matching --color-bg in theme.css */
export const BAR_COLORS = { dark: '#0d0a0f', light: '#fdeef4' }

const listeners = new Set()

function read() {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

let theme = read()

function apply() {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[theme])
}

function show(next) {
  theme = next
  apply()
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getTheme = () => theme

export function toggleTheme() {
  const next = theme === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    // Blocked storage: the choice lasts until the page is closed
  }
  show(next)
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme)
}

apply()

if (typeof window !== 'undefined') {
  // Follow a change made in another tab
  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key === THEME_KEY) show(read())
  })
}
