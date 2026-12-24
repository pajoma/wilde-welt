import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reply } from '../packages/ai/index.ts'
import { attempt, expedition } from '../packages/mission-engine/arctic.ts'

test('linked recordings and variants', () => {
  for (const [index, answers] of [
    [0, [7, 5, 2]],
    [1, [8, 7, 3]],
  ]) {
    const tasks = expedition(index)
    assert.deepEqual(
      tasks.map((t) => t.left),
      index ? [5, 8, 7] : [4, 7, 5],
    )
    tasks.forEach((t, i) => {
      for (let n = 0; n <= 10; n++) {
        const a = attempt(t, n, 0, false)
        assert.equal(
          a.result,
          n === answers[i] ? 'exact' : n < answers[i] ? 'short' : 'extra',
        )
        assert.equal(a.assisted, false)
      }
      assert.equal(attempt(t, answers[i], 2, false).assisted, true)
      assert.equal(attempt(t, answers[i], 0, true).assisted, true)
    })
  }
})
test('optional provider fails closed', async () => {
  const fail = () => {
    throw Error()
  }
  assert.equal(await reply(false, 'deck', fail), 'local')
  for (const fn of [fail, () => '7', () => 'Weltrekord', () => 'reveal']) {
    assert.equal(await reply(true, 'deck', fn), 'local')
  }
  assert.equal(await reply(true, 'deck', () => 'listen'), 'listen')
})
test('disabled and stalled providers', async () => {
  let called = false
  await reply(false, 'deck', () => {
    called = true
  })
  assert.equal(called, false)
  assert.equal(await reply(true, 'deck', () => new Promise(() => {})), 'local')
})
test('round data links changing numbers and questions to the curriculum', async () => {
  const { wording } = await import('../packages/mission-engine/arctic.ts')
  const { goals } = await import('../apps/web/practice.ts')
  for (const round of [0, 1, 2]) {
    const tasks = expedition(round)
    for (const [index, task] of tasks.entries()) {
      const text = wording(task, index)
      assert.ok(goals.some((goal) => goal.id === text.goal))
      assert.ok(text.question.includes(String(task.left)))
      assert.ok(text.question.includes(String(task.right)))
      assert.ok(
        text.result.includes(
          String(
            [
              [7, 5, 2],
              [8, 7, 3],
            ][round % 2][index],
          ),
        ),
      )
    }
  }
})
