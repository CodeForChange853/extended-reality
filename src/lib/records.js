/**
 * Rules for changing app data. Each function takes the current data and returns the
 * next data, or throws a RecordError with a message that can be shown to the user.
 * Use with store.updateData.
 */
import { BENCH_JOBS } from '../data/bench.js'
import { EQUIPMENT } from '../data/equipment.js'
import { starsFor } from './bench.js'

export class RecordError extends Error {
  constructor(message) {
    super(message)
    this.name = 'RecordError'
  }
}

export const newId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

function require_(condition, message) {
  if (!condition) throw new RecordError(message)
}

const trimmed = (value) => String(value ?? '').trim()

const upsert = (list, item) =>
  list.some((entry) => entry.id === item.id)
    ? list.map((entry) => (entry.id === item.id ? item : entry))
    : [...list, item]

const withoutKey = (object, key) =>
  Object.fromEntries(Object.entries(object ?? {}).filter(([name]) => name !== key))

/* ---------- jobs ---------- */

export const activeJobFor = (data, userId) => data.activeJobs?.[userId] ?? null

export function startJob(data, userId, assetId, now = new Date()) {
  require_(data.assets.some((asset) => asset.id === assetId), 'Choose the equipment first.')
  require_(!activeJobFor(data, userId), 'A job is already running.')
  return {
    ...data,
    activeJobs: { ...data.activeJobs, [userId]: { assetId, startedAt: now.toISOString() } },
  }
}

export function cancelJob(data, userId) {
  return { ...data, activeJobs: withoutKey(data.activeJobs, userId) }
}

export function completeJob(data, userId, form, now = new Date()) {
  const job = activeJobFor(data, userId)
  require_(job, 'Start the job timer first.')
  require_(data.assets.some((asset) => asset.id === job.assetId), 'That equipment no longer exists.')
  require_(form.consent === true, 'Privacy consent is required before submitting.')

  const stepsTotal = Number(form.stepsTotal)
  const mistakes = Number(form.mistakes)
  require_(Number.isInteger(stepsTotal) && stepsTotal >= 1 && stepsTotal <= 100, 'Steps must be a whole number from 1 to 100.')
  require_(Number.isInteger(mistakes) && mistakes >= 0 && mistakes <= stepsTotal, 'Mistakes must be from 0 up to the number of steps.')

  const log = {
    id: newId('log'),
    userId,
    assetId: job.assetId,
    manualId: data.manuals.find((manual) => manual.assetId === job.assetId)?.id ?? null,
    createdAt: now.toISOString(),
    durationSec: Math.max(1, Math.round((now - new Date(job.startedAt)) / 1000)),
    stepsTotal,
    mistakes,
    firstVisitFix: Boolean(form.firstVisitFix),
    notes: trimmed(form.notes).slice(0, 1000),
    photo: form.photo ?? null,
    consent: true,
  }

  return { ...cancelJob(data, userId), jobLogs: [log, ...data.jobLogs] }
}

/* ---------- guides and usage ---------- */

const MAX_EVENTS = 500

export function logEvent(data, type, userId, manualId = null, now = new Date()) {
  const event = { id: newId('ev'), type, userId, manualId, createdAt: now.toISOString() }
  return { ...data, events: [...data.events, event].slice(-MAX_EVENTS) }
}

/** Record a completed guide and, unless a job is running, time it from when it opened. */
export function finishGuide(data, userId, manualId, startedAt) {
  const manual = data.manuals.find((item) => item.id === manualId)
  require_(manual, 'That guide no longer exists.')
  const logged = logEvent(data, 'guide_completed', userId, manualId)
  return activeJobFor(data, userId) ? logged : startJob(logged, userId, manual.assetId, startedAt)
}

export function saveTrainingAttempt(data, userId, { correct, wrong, durationSec }, now = new Date()) {
  const counts = [correct, wrong]
  require_(counts.every((n) => Number.isInteger(n) && n >= 0) && correct + wrong > 0, 'That score is not valid.')
  const attempt = {
    id: newId('vr'),
    userId,
    createdAt: now.toISOString(),
    correct,
    wrong,
    durationSec: Math.max(0, Math.round(durationSec) || 0),
  }
  return { ...data, trainingAttempts: [...data.trainingAttempts, attempt] }
}

export function saveBenchRun(data, userId, { jobId, correct, wrong, durationSec }, now = new Date()) {
  const counts = [correct, wrong]
  require_(BENCH_JOBS[jobId], 'That repair job no longer exists.')
  require_(counts.every((n) => Number.isInteger(n) && n >= 0) && correct + wrong > 0, 'That score is not valid.')
  const run = {
    id: newId('bench'),
    userId,
    jobId,
    createdAt: now.toISOString(),
    correct,
    wrong,
    stars: starsFor(wrong),
    durationSec: Math.max(0, Math.round(durationSec) || 0),
  }
  // Data saved before the Repair Bench existed has no list yet
  return { ...data, benchRuns: [...(data.benchRuns ?? []), run] }
}

/* ---------- assets ---------- */

export function saveAsset(data, input) {
  const asset = {
    id: input.id || newId('a'),
    tag: trimmed(input.tag).toUpperCase(),
    name: trimmed(input.name),
    category: trimmed(input.category) || 'General',
    location: trimmed(input.location),
    status: input.status || 'operational',
    visual: input.visual,
  }
  require_(asset.tag && asset.name && asset.location, 'Asset tag, name and location are required.')
  require_(EQUIPMENT[asset.visual], 'Choose a 3D model.')
  require_(
    !data.assets.some((item) => item.id !== asset.id && item.tag === asset.tag),
    `Asset tag ${asset.tag} is already used.`,
  )

  // Steps that pointed at a part the new model lacks lose their highlight
  const manuals = data.manuals.map((manual) =>
    manual.assetId === asset.id
      ? {
          ...manual,
          steps: manual.steps.map((step) =>
            EQUIPMENT[asset.visual].parts[step.partId] ? step : { ...step, partId: null },
          ),
        }
      : manual,
  )

  return { ...data, assets: upsert(data.assets, asset), manuals }
}

export function deleteAsset(data, assetId) {
  require_(!data.jobLogs.some((log) => log.assetId === assetId), 'This equipment has job history, so it cannot be deleted.')
  require_(!data.manuals.some((manual) => manual.assetId === assetId), 'Delete this equipment’s manuals first.')
  require_(
    !Object.values(data.activeJobs ?? {}).some((job) => job.assetId === assetId),
    'A job is running on this equipment.',
  )
  return { ...data, assets: data.assets.filter((asset) => asset.id !== assetId) }
}

/* ---------- manuals ---------- */

export function saveManual(data, input) {
  const asset = data.assets.find((item) => item.id === input.assetId)
  require_(asset, 'Choose the equipment this manual belongs to.')

  const steps = (input.steps ?? []).map((step) => ({
    id: step.id || newId('s'),
    partId: EQUIPMENT[asset.visual].parts[step.partId] ? step.partId : null,
    title: trimmed(step.title),
    instruction: trimmed(step.instruction),
  }))
  const tools = Array.isArray(input.tools) ? input.tools : String(input.tools ?? '').split(',')

  const manual = {
    id: input.id || newId('m'),
    assetId: asset.id,
    title: trimmed(input.title),
    icon: input.icon || 'book',
    summary: trimmed(input.summary),
    safety: trimmed(input.safety),
    tools: tools.map(trimmed).filter(Boolean),
    steps,
  }
  require_(manual.title, 'Give the manual a title.')
  require_(steps.length > 0, 'Add at least one step.')
  require_(steps.every((step) => step.title && step.instruction), 'Every step needs a title and an instruction.')

  return { ...data, manuals: upsert(data.manuals, manual) }
}

export function deleteManual(data, manualId) {
  return { ...data, manuals: data.manuals.filter((manual) => manual.id !== manualId) }
}
