import data from '../../content/missions/arctic.json' with { type: 'json' }
import { parseTask } from '../content-schema/index.ts'
import { solve } from '../learning-engine/index.ts'
import type { Task } from '../shared/index.ts'
import { check } from './index.ts'

export function archive(variant: number) {
  const round = data.rounds[variant % data.rounds.length]
  if (data.version !== 1 || !round)
    throw new RangeError('content/missions/arctic.json · rounds')
  return { ...round, times: data.times }
}
export function expedition(variant: number) {
  const round = archive(variant)
  const load = parseTask(round.load)
  const sort = parseTask({
    ...data.steps[1],
    left: solve(load),
    right: round.copies,
  })
  const match = parseTask({
    ...data.steps[2],
    left: solve(sort),
    right: round.images,
  })
  if (
    round.target < 0 ||
    round.target >= solve(match) ||
    !round.times[round.target] ||
    solve(match) > round.times.length
  )
    throw new RangeError('content/missions/arctic.json · target')
  return [load, sort, match] as const
}
export function wording(task: Task, index: number) {
  const step = data.steps[index]
  if (!step) throw new RangeError('content/missions/arctic.json · steps')
  const { left, right } = task
  const fill = (text: string) =>
    text
      .replaceAll('{left}', String(left))
      .replaceAll('{right}', String(right))
      .replaceAll('{total}', String(solve(task)))
      .replaceAll('{copies}', right === 1 ? '1 Kopie' : right + ' Kopien')
  return {
    goal: step.goal,
    question: fill(step.question),
    reminder: fill(step.reminder),
    strategy: fill(step.strategy),
    tip: step.tip,
    result: fill(step.result),
  }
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
