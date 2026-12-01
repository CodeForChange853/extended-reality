/**
 * The only module that reads or writes app data. State lives in localStorage and
 * changes made in other tabs arrive through the "storage" event.
 */
import { useSyncExternalStore } from 'react'
import { createSeed, upgradeData } from '../data/seed.js'

export const STORAGE_KEY = 'xrfa:data'
const SCHEMA_VERSION = 1

export class StorageFullError extends Error {
  constructor() {
    super('Browser storage is full or blocked. Remove old photos or reset the demo data.')
    this.name = 'StorageFullError'
  }
}

let state = null
const listeners = new Set()

function persist(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.version === SCHEMA_VERSION) {
      const current = upgradeData(saved)
      if (current !== saved) persist(current)
      return current
    }
  } catch {
    // Missing or unreadable data falls through to a fresh seed
  }
  const seeded = createSeed()
  persist(seeded)
  return seeded
}

const emit = () => listeners.forEach((listener) => listener())

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getData() {
  state ??= load()
  return state
}

/** Apply `recipe(data) => nextData`. Throws StorageFullError and keeps the old data on failure. */
export function updateData(recipe) {
  const next = recipe(getData())
  if (!persist(next)) throw new StorageFullError()
  state = next
  emit()
}

export function resetData() {
  updateData(() => createSeed())
}

export function useData() {
  return useSyncExternalStore(subscribe, getData)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return
    state = null
    emit()
  })
}
