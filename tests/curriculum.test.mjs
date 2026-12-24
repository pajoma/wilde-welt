import assert from 'node:assert/strict'
import test from 'node:test'
import data from '../content/curriculum.json' with { type: 'json' }
import { parseCurriculum } from '../packages/content-schema/curriculum.ts'
import {
  evaluate,
  selectNext,
  solution,
} from '../packages/learning-engine/practice.ts'

const goals = parseCurriculum(data)
test('all phases build toward grade four and cover the five strands', () => {
  assert.deepEqual([...new Set(goals.map((g) => g.stage))], [2, 4])
  for (const stage of [2, 4]) {
    assert.deepEqual(
      [
        ...new Set(goals.filter((g) => g.stage === stage).map((g) => g.area)),
      ].sort(),
      ['data', 'measures', 'numbers', 'patterns', 'space'],
    )
  }
  for (const goal of goals) {
    assert.deepEqual(
      goal.tasks.map((t) => t.mode),
      ['discover', 'vary', 'reason', 'transfer'],
    )
    assert.equal(new Set(goal.tasks.map((t) => t.question)).size, 4)
    for (const task of goal.tasks) {
      const answer = solution(task)
      const candidates = task.options ?? [answer - 1, answer, answer + 1]
      for (const value of candidates) {
        const result = evaluate(task, value)
        assert.equal(result.correct, value === answer, task.id)
        assert.equal(
          result.message,
          value === answer ? task.outcome : task.hint,
        )
      }
      assert.equal(evaluate(task, null).correct, false)
      assert.ok(task.question.includes('?') && task.outcome && task.hint)
    }
  }
})
test('input, comparison, remainder and invalid calculations', () => {
  assert.equal(solution({ answer: [417, '%', 4] }), 1)
  assert.equal(solution({ answer: [417, 'div', 4] }), 104)
  assert.equal(solution({ answer: [4, '-', 4] }), 0)
  assert.throws(() => solution({ answer: [3, '/', 2] }))
  assert.throws(() => solution({ answer: [2, '/', 0] }))
  assert.throws(() => solution({ answer: [2, '-', 3] }))
  assert.throws(() => solution({ answer: [3, '?', 5] }))
  assert.equal(solution(goals[0].tasks[0]), 5)
})
test('data errors identify file and field', () => {
  for (const change of [
    (a, b) => {
      a.id = b.id
    },
    (a) => {
      a.options = ['A', 'A']
    },
    (a) => {
      a.answer = 'missing option'
    },
    (a) => {
      a.mode = 'drag'
    },
    (a) => {
      a.answer = [1, '/', 0]
    },
    (a) => {
      a.hint = ''
    },
  ]) {
    const copy = structuredClone(data)
    change(...copy.phases[0].goals[0].tasks)
    assert.throws(() => parseCurriculum(copy), /curriculum.json.*tasks/)
  }
})
test('choose by learning goal, revisit assisted work, then transfer and advance', () => {
  const [a, b, c, d] = goals[0].tasks
  const tried = (task, assisted = false) => ({ id: task.id, assisted })
  const history = [tried(a, true), tried(b)]
  assert.equal(selectNext(goals, []).id, a.id)
  assert.equal(selectNext(goals, history.slice(0, 1)).id, b.id)
  assert.equal(selectNext(goals, history).id, a.id)
  history.push(tried(a))
  assert.equal(selectNext(goals, history).id, c.id)
  history.push(tried(c))
  assert.equal(selectNext(goals, history).id, d.id)
  history.push(tried(d))
  assert.equal(selectNext(goals, history).id, goals[1].tasks[0].id)
  assert.equal(
    selectNext(goals, [], goals.at(-1).id).id,
    goals.at(-1).tasks[0].id,
  )
  assert.throws(() => selectNext(goals, [], 'unknown'))
  const done = goals.flatMap((g) => g.tasks.map((t) => tried(t)))
  assert.notEqual(selectNext(goals, done).id, done.at(-1).id)
})

test('repeat mistakes, hint and resume never become independent evidence', async () => {
  const { startPractice, respond, currentExercise } = await import(
    '../apps/web/practice.ts'
  )
  let state = startPractice('book')
  for (const answer of [4, 6, 6]) state = respond(state, answer)
  assert.equal(state.errors, 3)
  assert.equal(state.hint, true)
  assert.equal(state.history.length, 0)
  const restored = JSON.parse(JSON.stringify(state))
  const finished = respond(restored, 5)
  assert.deepEqual(finished.history, [{ id: state.id, assisted: true }])
  assert.equal(respond(finished, 5), finished)
  const next = startPractice('book', finished.history)
  assert.equal(currentExercise(next).task.mode, 'vary')
  assert.equal(respond(next, 8).history.at(-1).assisted, false)
  assert.equal(
    respond({ ...next, hint: true }, 8).history.at(-1).assisted,
    true,
  )
})

test('repeat with changed numbers after support, with all basic facts available', () => {
  const goal = goals.find((g) => g.id === 'add-ten')
  const initial = goal.tasks[0]
  const practice = selectNext(
    goals,
    [{ id: initial.id, assisted: true }],
    goal.id,
  )
  assert.equal(practice.mode, 'practice')
  assert.notDeepEqual(practice.answer, initial.answer)
  const repetitions = goals.flatMap((g) => g.repetitions)
  const facts = new Set()
  for (const task of repetitions) {
    const [a, op, b] = task.answer
    facts.add([a, op, b].join(' '))
    const answer = solution(task)
    assert.ok(!/[{}]/.test(task.question + task.hint + task.outcome))
    assert.equal(evaluate(task, answer + 1).message, task.hint)
    assert.equal(evaluate(task, answer).message, task.outcome)
    assert.ok(task.outcome.includes(String(answer)))
    assert.equal(
      answer,
      op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b,
    )
  }
  for (let a = 0; a <= 10; a++)
    for (let b = 0; b <= 10; b++) {
      assert.ok(facts.has([a, '+', b].join(' ')))
      assert.ok(facts.has([a + b, '-', b].join(' ')))
      if (a && b) {
        assert.ok(facts.has([a, '*', b].join(' ')))
        assert.ok(facts.has([a * b, '/', b].join(' ')))
      }
    }
})

test('every exercise supports a retry and guided resolution, even at zero', async () => {
  const { startPractice, respond, currentExercise } = await import(
    '../apps/web/practice.ts'
  )
  const seen = new Set()
  for (const goal of goals)
    for (const task of [...goal.tasks, ...goal.repetitions]) {
      const state = { ...startPractice('station'), id: task.id }
      const answer = solution(task)
      const wrong =
        task.options?.find((value) => value !== answer) ?? answer + 1
      const retry = respond(state, wrong)
      assert.equal(retry.hint, true)
      assert.equal(retry.solved, false)
      assert.equal(currentExercise(retry).task.hint, task.hint)
      const assisted = respond(retry, answer)
      assert.equal(assisted.solved, true)
      assert.equal(assisted.history[0].assisted, true)
      assert.equal(currentExercise(assisted).task.outcome, task.outcome)
      assert.equal(respond(state, answer).history[0].assisted, false)
      assert.ok(!seen.has(task.id))
      seen.add(task.id)
    }
})
test('continuous help still reaches the final investigation without immediate repeats', () => {
  const history = []
  const required = new Set(goals.flatMap((g) => g.tasks.map((t) => t.id)))
  for (let i = 0; i < 4800 && required.size; i++) {
    const next = selectNext(goals, history)
    assert.notEqual(next.id, history.at(-1)?.id)
    required.delete(next.id)
    history.push({ id: next.id, assisted: true })
  }
  assert.equal(required.size, 0)
})
