import assert from 'node:assert/strict'
import test from 'node:test'
import {
  currentExercise,
  goals,
  respond,
  startPractice,
} from '../apps/web/practice.ts'
import { solution } from '../packages/learning-engine/practice.ts'
import {
  roundProgress,
  schedule,
  scheduledTask,
} from '../packages/learning-engine/rounds.ts'

test('three rounds per week, ten completions per round, retries do not consume slots', () => {
  let state = startPractice('station')
  for (let i = 0; i < 30; i++) {
    const { task } = currentExercise(state)
    state = respond(
      state,
      task.options?.find((o) => o !== solution(task)) ?? -1,
    )
    assert.equal(roundProgress(state).question, (i % 10) + 1)
    assert.equal(roundProgress(state).complete, false)
    state = respond(state, solution(task))
    assert.equal(roundProgress(state).complete, i % 10 === 9)
    assert.equal(roundProgress(state).round, 1 + Math.floor(i / 10))
    assert.equal(roundProgress(state).week, 1)
    state = startPractice('station', state.history)
  }
  assert.deepEqual(roundProgress(state), {
    week: 2,
    round: 1,
    question: 1,
    complete: false,
  })
})

test('four years of ten-question rounds introduce every core task at its intended stage', () => {
  assert.equal(schedule.length, 160)
  const history = []
  const seen = new Set()
  const byId = new Map(
    goals.flatMap((g) => [...g.tasks, ...g.repetitions].map((t) => [t.id, g])),
  )
  for (let i = 0; i < 4800; i++) {
    const task = scheduledTask(goals, history)
    const goal = byId.get(task.id)
    assert.ok(goal)
    assert.ok(goal.stage === 2 || i >= 2400)
    assert.notEqual(task.id, history.at(-1)?.id)
    assert.ok(
      !history.slice(i - (i % 10)).some((e) => e.id === task.id),
      task.id,
    )
    seen.add(task.id)
    history.push({ id: task.id, assisted: false })
  }
  for (const goal of goals)
    for (const task of goal.tasks) assert.ok(seen.has(task.id), task.id)
  assert.ok(byId.size >= 4800)
  assert.ok(seen.size > 2000)
  assert.ok(scheduledTask(goals, history))
})
