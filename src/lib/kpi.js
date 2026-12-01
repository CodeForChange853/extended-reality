/** Key figures from job logs. Ratios are 0 to 1, and null when there is nothing to measure. */

const sum = (items, pick) => items.reduce((total, item) => total + pick(item), 0)

/** Share of checklist steps completed without a mistake, across all logs. */
export function accuracy(logs) {
  const steps = sum(logs, (log) => log.stepsTotal)
  if (!steps) return null
  return (steps - sum(logs, (log) => Math.min(log.mistakes, log.stepsTotal))) / steps
}

export function averageDuration(logs) {
  return logs.length ? sum(logs, (log) => log.durationSec) / logs.length : null
}

export function firstVisitFixRate(logs) {
  return logs.length ? logs.filter((log) => log.firstVisitFix).length / logs.length : null
}

export function summarize(logs) {
  return {
    count: logs.length,
    accuracy: accuracy(logs),
    avgDurationSec: averageDuration(logs),
    fixRate: firstVisitFixRate(logs),
  }
}

/** Correct picks as a share of all picks across practice runs. */
function pickAccuracy(runs) {
  const correct = sum(runs, (run) => run.correct)
  const picks = correct + sum(runs, (run) => run.wrong)
  return picks ? correct / picks : null
}

export function usageCounts({ events, trainingAttempts, benchRuns = [] }) {
  const count = (type) => events.filter((event) => event.type === type).length

  return {
    guidesOpened: count('guide_opened'),
    guidesCompleted: count('guide_completed'),
    expertCalls: count('call_started'),
    vrAttempts: trainingAttempts.length,
    vrAccuracy: pickAccuracy(trainingAttempts),
    benchRuns: benchRuns.length,
    benchAccuracy: pickAccuracy(benchRuns),
  }
}
