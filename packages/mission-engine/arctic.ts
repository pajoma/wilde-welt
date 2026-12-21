import sample from '../../content/missions/import.json' with { type: 'json' }
import { parseTask } from '../content-schema/index.ts'
import { solve } from '../learning-engine/index.ts'
import type { Task } from '../shared/index.ts'
import { check } from './index.ts'

export function expedition(variant: number) {
  const alternate = variant % 2 === 1
  const load = parseTask(alternate ? { ...sample, left: 5 } : sample)
  const sort = parseTask({
    id: 'sort',
    operation: 'subtract',
    left: solve(load),
    right: alternate ? 1 : 2,
  })
  const match = parseTask({
    id: 'match',
    operation: 'subtract',
    left: solve(sort),
    right: alternate ? 4 : 3,
  })
  return [load, sort, match] as const
}
export function attempt(
  task: Task,
  answer: number,
  errors: number,
  hint: boolean,
) {
  return {
    task,
    answer,
    result: check(task, answer),
    assisted: hint || errors > 0,
  }
}
