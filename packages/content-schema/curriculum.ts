import {
  type Exercise,
  type Goal,
  solution,
} from '../learning-engine/practice.ts'

function requireField(value: unknown, path: string): asserts value {
  if (!value) throw new TypeError('content/curriculum.json · ' + path)
}
function record(value: unknown, path: string) {
  requireField(
    value && typeof value === 'object' && !Array.isArray(value),
    path,
  )
  return value as Record<string, unknown>
}
function label(value: unknown, path: string) {
  requireField(typeof value === 'string' && value.trim(), path)
  return value
}
const modes = ['discover', 'vary', 'reason', 'transfer']
export function parseCurriculum(value: unknown): Goal[] {
  const source = record(value, 'root')
  requireField(source.version === 1, 'version')
  requireField(Array.isArray(source.phases) && source.phases.length, 'phases')
  const round = record(source.round, 'round')
  requireField(round.questions === 10, 'round.questions')
  requireField(round.perWeek === 3, 'round.perWeek')
  const ids = new Set<string>()
  function unique(value: unknown, path: string) {
    const id = label(value, path + '.id')
    requireField(/^[a-z][a-z0-9-]*$/.test(id) && !ids.has(id), path + '.id')
    ids.add(id)
    return id
  }
  const goals: Goal[] = []
  for (const [i, item] of source.phases.entries()) {
    const root = 'phases[' + i + ']'
    const phase = record(item, root)
    const phaseId = unique(phase.id, root)
    requireField(
      typeof phase.weeks === 'number' &&
        Number.isInteger(phase.weeks) &&
        phase.weeks >= 1 &&
        phase.weeks <= 40,
      root + '.weeks',
    )
    const title = label(phase.title, root + '.title')
    requireField(phase.stage === 2 || phase.stage === 4, root + '.stage')
    requireField(
      Array.isArray(phase.goals) && phase.goals.length,
      root + '.goals',
    )
    for (const [j, g] of phase.goals.entries()) {
      const path = root + '.goals[' + j + ']'
      const goal = record(g, path)
      const id = unique(goal.id, path)
      requireField(
        ['numbers', 'space', 'measures', 'patterns', 'data'].includes(
          typeof goal.area === 'string' ? goal.area : '',
        ),
        path + '.area',
      )
      requireField(
        typeof goal.nrwPage === 'number' &&
          Number.isInteger(goal.nrwPage) &&
          goal.nrwPage >= 85 &&
          goal.nrwPage <= 94,
        path + '.nrwPage',
      )
      requireField(
        Array.isArray(goal.tasks) && goal.tasks.length === modes.length,
        path + '.tasks',
      )
      const tasks = goal.tasks.map((entry: unknown, k: number) => {
        const field = path + '.tasks[' + k + ']'
        const task = record(entry, field)
        unique(task.id, field)
        requireField(task.mode === modes[k], field + '.mode')
        for (const key of ['question', 'hint', 'outcome'])
          label(task[key], field + '.' + key)
        if (typeof task.answer === 'string') {
          const options = task.options
          requireField(
            Array.isArray(options) &&
              options.length >= 2 &&
              options.length <= 3 &&
              options.every((o) => typeof o === 'string' && o.trim()) &&
              new Set(options).size === options.length &&
              options.includes(task.answer),
            field + '.options',
          )
        } else {
          requireField(task.options === undefined, field + '.options')
          try {
            solution(task as Exercise)
          } catch {
            requireField(false, field + '.answer')
          }
        }
        return task as Exercise
      })
      const repetitions: Exercise[] = []
      if (goal.practice !== undefined) {
        const field = path + '.practice'
        const bank = record(goal.practice, field)
        const op = bank.operation
        requireField(
          op === '+' || op === '-' || op === '*' || op === '/',
          field + '.operation',
        )
        requireField(
          Array.isArray(bank.pairs) && bank.pairs.length,
          field + '.pairs',
        )
        for (const [index, pair] of bank.pairs.entries()) {
          const location = field + '.pairs[' + index + ']'
          requireField(Array.isArray(pair) && pair.length === 2, location)
          const [a, b] = pair
          const exerciseId = unique(id + '-practice-' + a + '-' + b, location)
          const answer: Exercise['answer'] = [a, op, b]
          let result: number | string
          try {
            result = solution({ answer })
          } catch {
            throw new RangeError('content/curriculum.json · ' + location)
          }
          function fill(key: string) {
            const text = label(bank[key], field + '.' + key)
              .replaceAll('{a}', String(a))
              .replaceAll('{b}', String(b))
              .replaceAll('{result}', String(result))
            requireField(!/[{}]/.test(text), field + '.' + key)
            return text
          }
          repetitions.push({
            id: exerciseId,
            mode: 'practice',
            answer,
            question: fill('question'),
            hint: fill('hint'),
            outcome: fill('outcome'),
          })
        }
      }
      goals.push({
        repetitions,
        id,
        stage: phase.stage,
        phaseId,
        phase: title,
        title: label(goal.title, path + '.title'),
        activity: label(goal.activity, path + '.activity'),
        area: goal.area as Goal['area'],
        nrwPage: goal.nrwPage,
        tasks,
      })
    }
  }
  return goals
}
