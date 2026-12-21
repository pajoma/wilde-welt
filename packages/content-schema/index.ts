import { inRange, solve } from '../learning-engine/index.ts'
import type { Task } from '../shared/index.ts'

export function parseTask(value: unknown): Task {
  if (!value || typeof value !== 'object') throw new TypeError('Expected task')
  const { id, left, right, operation } = value as Record<string, unknown>
  if (typeof id !== 'string' || !id.trim()) throw new TypeError('Invalid id')
  if (operation !== 'add' && operation !== 'subtract')
    throw new TypeError('Invalid operation')
  if (!inRange(left) || !inRange(right)) throw new TypeError('Invalid operands')
  const task: Task = { id, left, right, operation }
  solve(task)
  return task
}
