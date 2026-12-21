import { inRange, solve } from '../learning-engine/index.ts'
import type { Task } from '../shared/index.ts'

export function check(task: Task, answer: number) {
  if (!inRange(answer)) throw new RangeError('Invalid answer')
  const delta = answer - solve(task)
  return delta === 0 ? 'exact' : delta < 0 ? 'short' : 'extra'
}
