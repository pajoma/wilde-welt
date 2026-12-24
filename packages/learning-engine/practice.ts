import { scheduledTask } from './rounds.ts'
export type Exercise = {
  id: string
  mode: 'discover' | 'vary' | 'reason' | 'transfer' | 'practice'
  question: string
  hint: string
  outcome: string
  answer:
    | number
    | string
    | [number, '+' | '-' | '*' | '/' | 'div' | '%', number]
  options?: string[]
}
export type Goal = {
  id: string
  phaseId: string
  phase: string
  stage: 2 | 4
  area: 'numbers' | 'space' | 'measures' | 'patterns' | 'data'
  nrwPage: number
  title: string
  activity: string
  tasks: Exercise[]
  repetitions: Exercise[]
}
export type Completion = { id: string; assisted: boolean }

function natural(n: number) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 1000000)
    throw new RangeError('Outside 0–1000000')
  return n
}

export function solution({
  answer,
}: Pick<Exercise, 'answer'>): number | string {
  if (typeof answer === 'string') return answer
  if (typeof answer === 'number') return natural(answer)
  if (!Array.isArray(answer) || answer.length !== 3)
    throw new TypeError('Expected calculation')
  const [a, op, b] = answer
  natural(a)
  natural(b)
  switch (op) {
    case '+':
      return natural(a + b)
    case '-':
      return natural(a - b)
    case '*':
      return natural(a * b)
    case '/':
      return natural(a / b)
    case 'div':
      return natural(Math.floor(a / b))
    case '%':
      return natural(a % b)
    default:
      throw new TypeError('Unknown operation')
  }
}

export function evaluate(task: Exercise, value: unknown) {
  const correct = value === solution(task)
  return { correct, message: correct ? task.outcome : task.hint }
}

export function selectNext(
  goals: Goal[],
  history: Completion[],
  focus?: string,
) {
  if (!focus) return scheduledTask(goals, history)
  const goal = goals.find((g) => g.id === focus)
  if (!goal) throw new RangeError('Unknown goal')
  const last = new Map<string, number>()
  const independent = new Set<string>()
  const attempts = new Map<string, number>()
  for (const [index, event] of history.entries()) {
    last.set(event.id, index)
    if (!event.assisted) independent.add(event.id)
    attempts.set(event.id, (attempts.get(event.id) ?? 0) + 1)
  }
  function leastRecent(tasks: Exercise[]) {
    return tasks.reduce((a, b) =>
      (last.get(a.id) ?? -1) <= (last.get(b.id) ?? -1) ? a : b,
    )
  }
  const previous = history.at(-1)

  if (
    previous?.assisted &&
    goal.tasks.some((t) => t.id === previous.id) &&
    goal.repetitions.length
  ) {
    return leastRecent(goal.repetitions)
  }
  // Revisit supported work after another case. Two supported completions
  // allow the child to move on without claiming mastery.
  const pending = goal.tasks.filter(
    (t) => !independent.has(t.id) && (attempts.get(t.id) ?? 0) < 2,
  )
  const next = pending.find((t) => t.id !== previous?.id)
  if (next) return next
  if (pending.length) return leastRecent(goal.tasks)
  if (
    goal.repetitions.length &&
    !goal.repetitions.some((t) => t.id === previous?.id)
  ) {
    return leastRecent(goal.repetitions)
  }
  return leastRecent(goal.tasks)
}
