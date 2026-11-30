/**
 * Connection and offline-cache status. "Cached" is reported only once a service
 * worker has stored the whole app and controls this page.
 */
import { useSyncExternalStore } from 'react'

const SIMULATE_KEY = 'xrfa:simulate-offline'
const listeners = new Set()

const read = () => {
  try {
    return sessionStorage.getItem(SIMULATE_KEY) === '1'
  } catch {
    return false
  }
}

/** The service worker exists only in the built app. */
export const cacheSupported = import.meta.env.PROD && 'serviceWorker' in (globalThis.navigator ?? {})

let status = {
  online: globalThis.navigator?.onLine ?? true,
  simulated: read(),
  cacheReady: false,
}

function update(change) {
  status = { ...status, ...change }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setSimulatedOffline(simulated) {
  try {
    sessionStorage.setItem(SIMULATE_KEY, simulated ? '1' : '0')
  } catch {
    // The in-memory setting still applies
  }
  update({ simulated })
}

export function useConnection() {
  const current = useSyncExternalStore(subscribe, () => status)
  return { ...current, offline: current.simulated || !current.online }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => update({ online: true }))
  window.addEventListener('offline', () => update({ online: false }))
  if (cacheSupported) {
    const { serviceWorker } = navigator
    const check = () =>
      serviceWorker.ready.then(() => update({ cacheReady: Boolean(serviceWorker.controller) }))
    serviceWorker.addEventListener('controllerchange', check)
    check()
  }
}
