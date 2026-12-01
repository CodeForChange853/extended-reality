/**
 * Daily local snapshots plus a downloadable backup file. Snapshots leave photos out
 * to save storage, so they protect records, not images.
 */
import { EQUIPMENT } from '../data/equipment.js'
import { ROLES } from '../nav.js'
import { dayKey } from './format.js'

export const BACKUP_KEY = 'xrfa:backups'
const KEEP = 3
const APP_ID = 'xr-fieldassist'

export const withoutPhotos = (data) => ({
  ...data,
  jobLogs: data.jobLogs.map((log) => ({ ...log, photo: null })),
})

/** Newest first. Returns the same list when today is already saved, unless `replace`. */
export function addSnapshot(snapshots, data, now = new Date(), replace = false) {
  const date = dayKey(now)
  if (!replace && snapshots.some((snapshot) => snapshot.date === date)) return snapshots
  const entry = { date, createdAt: now.toISOString(), data: withoutPhotos(data) }
  return [entry, ...snapshots.filter((snapshot) => snapshot.date !== date)].slice(0, KEEP)
}

export function listSnapshots() {
  try {
    const saved = JSON.parse(localStorage.getItem(BACKUP_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** Save today's snapshot. Returns false when storage refuses it. */
export function saveSnapshot(data, { replace = false } = {}) {
  const current = listSnapshots()
  const next = addSnapshot(current, data, new Date(), replace)
  if (next === current) return true
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(next))
    return true
  } catch {
    return false
  }
}

export const createBackupFile = (data, now = new Date()) =>
  JSON.stringify({ app: APP_ID, exportedAt: now.toISOString(), data }, null, 2)

const isText = (value) => typeof value === 'string' && value.length > 0
const isCount = (value) => Number.isFinite(value) && value >= 0
const isList = (value, check) =>
  Array.isArray(value) && value.every((item) => item && isText(item.id) && check(item))

function isValidData(data) {
  return (
    data?.version === 1 &&
    isList(data.users, (user) => Object.hasOwn(ROLES, user.role) && isText(user.name) && isText(user.email) && isText(user.password)) &&
    data.users.some((user) => user.role === 'admin') &&
    isList(data.assets, (asset) => isText(asset.name) && isText(asset.tag) && Object.hasOwn(EQUIPMENT, asset.visual)) &&
    isList(data.manuals, (manual) => isText(manual.title) && Array.isArray(manual.tools) && isList(manual.steps, (step) => isText(step.title))) &&
    isList(
      data.jobLogs,
      (log) =>
        isCount(log.durationSec) &&
        isCount(log.stepsTotal) &&
        isCount(log.mistakes) &&
        isText(log.createdAt) &&
        !Number.isNaN(Date.parse(log.createdAt)) &&
        (log.photo === null || String(log.photo).startsWith('data:image/')),
    ) &&
    isList(data.events, (event) => isText(event.type)) &&
    isList(data.trainingAttempts, (attempt) => isCount(attempt.correct) && isCount(attempt.wrong)) &&
    // Absent in backups made before the Repair Bench existed
    (data.benchRuns === undefined ||
      isList(data.benchRuns, (run) => isText(run.jobId) && isText(run.createdAt) && isCount(run.correct) && isCount(run.wrong)))
  )
}

/** Read a backup file's text. Throws when it is not a usable XR FieldAssist backup. */
export function parseBackup(text) {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (file?.app !== APP_ID || !isValidData(file.data)) {
    throw new Error('That file is not a complete XR FieldAssist backup.')
  }
  return file.data
}

/** Keep photos still held in `current` for logs that the restored copy has without one. */
export function keepPhotos(restored, current) {
  const photos = new Map(current.jobLogs.map((log) => [log.id, log.photo]))
  return {
    ...restored,
    jobLogs: restored.jobLogs.map((log) => ({ ...log, photo: log.photo ?? photos.get(log.id) ?? null })),
  }
}
