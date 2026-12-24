import curriculum from '../../content/curriculum.json' with { type: 'json' }
import type { Completion, Exercise, Goal } from './practice.ts'

const { questions, perWeek } = curriculum.round
const weekSize = questions * perWeek
export const schedule = curriculum.phases.flatMap((phase, index) =>
  Array.from({ length: phase.weeks }, (_, week) => ({
    index,
    week,
    weeks: phase.weeks,
  })),
)

export function roundProgress({
  history,
  solved,
}: {
  history: Completion[]
  solved: boolean
}) {
  // The result screen belongs to the question just completed.
  const index = Math.max(0, history.length - Number(solved))
  const question = (index % questions) + 1
  return {
    week: Math.floor(index / weekSize) + 1,
    round: (Math.floor(index / questions) % perWeek) + 1,
    question,
    complete: solved && question === questions,
  }
}

export function scheduledTask(goals: Goal[], history: Completion[]) {
  const position = history.length
  const slot = position % questions
  const period = schedule[Math.floor(position / weekSize)]
  const last = new Map<string, number>()
  for (const [index, event] of history.entries()) last.set(event.id, index)
  const previous = history.at(-1)
  const recent = history.at(-2)
  const phase = period ? curriculum.phases[period.index] : undefined
  const current = phase ? goals.filter((g) => g.phaseId === phase.id) : goals
  if (!current[0]) throw new RangeError('No goals for learning week')
  const earlier = goals.slice(0, goals.indexOf(current[0]))
  // Space introductions across the phase. Start with enough material for a full round.
  const opened = period
    ? 2 + Math.floor(((current.length - 1) * period.week) / period.weeks)
    : current.length
  const active = current.slice(0, opened)
  const available = [...earlier, ...active]
  if (
    recent?.assisted &&
    recent.id !== previous?.id &&
    slot !== 0 &&
    slot !== 5
  ) {
    const retry = available
      .flatMap((g) => g.tasks)
      .find((t) => t.id === recent.id)
    if (
      retry &&
      history.slice(-questions).filter((e) => e.id === retry.id).length === 1
    )
      return retry
  }
  const inRound = new Set(history.slice(position - slot).map((e) => e.id))
  function eligible(t: Exercise) {
    return !inRound.has(t.id) && t.id !== previous?.id
  }
  function oldest(tasks: Exercise[]) {
    let best: Exercise | undefined
    for (const t of tasks) {
      if (!eligible(t)) continue
      if (!best || (last.get(t.id) ?? -1) < (last.get(best.id) ?? -1)) best = t
    }
    return best
  }
  // Alternate a new situation, consolidation and review. Prefer unused values.
  const introduce = active.flatMap((g) => g.tasks).find((t) => !last.has(t.id))
  if (
    introduce &&
    (position < questions || slot === 0 || slot === 5 || previous?.assisted)
  )
    return introduce
  const review = earlier.length > 0 && [1, 4, 8].includes(slot)
  const pool = review ? earlier : active
  const goalIndex = Math.floor(position / questions) + slot
  const rotated = pool
    .slice(goalIndex % pool.length)
    .concat(pool.slice(0, goalIndex % pool.length))
  const varied = oldest(rotated.flatMap((g) => g.repetitions))
  const core = oldest(
    rotated.flatMap((g) => g.tasks).filter((t) => last.has(t.id)),
  )
  const preferred = [3, 8].includes(slot) ? (core ?? varied) : (varied ?? core)
  const next =
    preferred ?? introduce ?? oldest(available.flatMap((g) => g.tasks))
  if (!next) throw new Error('Insufficient exercises for round')
  return next
}
