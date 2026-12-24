import curriculum from '../../content/curriculum.json' with { type: 'json' }
import { parseCurriculum } from '../../packages/content-schema/curriculum.ts'
import {
  type Completion,
  evaluate,
  selectNext,
} from '../../packages/learning-engine/practice.ts'

export const goals = parseCurriculum(curriculum)
export const phases = curriculum.phases
const exercises = new Map(
  goals.flatMap((goal) =>
    [...goal.tasks, ...goal.repetitions].map(
      (task) => [task.id, { goal, task }] as const,
    ),
  ),
)
export type Practice = {
  from: 'station' | 'book'
  focus: string
  id: string
  history: Completion[]
  solved: boolean
  hint: boolean
  errors: number
}

export function startPractice(
  from: Practice['from'],
  history: Completion[] = [],
  focus = '',
): Practice {
  const task = selectNext(goals, history, focus)
  return {
    from,
    focus,
    history,
    id: task.id,
    hint: false,
    solved: false,
    errors: 0,
  }
}

export function currentExercise(state: Practice) {
  const current = exercises.get(state.id)
  if (!current) throw new Error('Unknown exercise')
  return current
}

export function respond(state: Practice, answer: number | string): Practice {
  if (state.solved) return state
  const { task } = currentExercise(state)
  if (!evaluate(task, answer).correct)
    return { ...state, errors: state.errors + 1, hint: true }
  return {
    ...state,
    solved: true,
    history: [...state.history, { id: task.id, assisted: state.hint }],
  }
}
