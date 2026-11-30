/**
 * Demo sign-in. The session is kept per tab (sessionStorage), so two tabs can
 * show two roles at once. This runs in the browser and is not real security.
 */
import { useSyncExternalStore } from 'react'
import { getData, useData } from './store.js'

const SESSION_KEY = 'xrfa:session'
const listeners = new Set()

function readSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

let sessionUserId = readSession()
let signedOut = false

function setSession(userId) {
  sessionUserId = userId
  try {
    if (userId) sessionStorage.setItem(SESSION_KEY, userId)
    else sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // The in-memory session still works when storage is blocked
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function startSession(user) {
  if (user) {
    signedOut = false
    setSession(user.id)
  }
  return user ?? null
}

export function signIn(email, password) {
  const wanted = email.trim().toLowerCase()
  return startSession(
    getData().users.find((user) => user.email === wanted && user.password === password),
  )
}

/** One-click demo sign-in: the first account with that role. */
export function signInAs(role) {
  return startSession(getData().users.find((user) => user.role === role))
}

export function signOut() {
  signedOut = true
  setSession(null)
}

/** True after a deliberate sign-out, so the next user does not inherit the last page. */
export function hasSignedOut() {
  return signedOut
}

export function useUser() {
  const userId = useSyncExternalStore(subscribe, () => sessionUserId)
  const { users } = useData()
  return users.find((user) => user.id === userId) ?? null
}
