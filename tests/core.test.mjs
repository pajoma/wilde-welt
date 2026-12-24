import assert from 'node:assert/strict'
import test from 'node:test'
import arctic from '../content/missions/arctic.json' with { type: 'json' }
import { choose } from '../packages/ai/index.ts'
import { parseTask } from '../packages/content-schema/index.ts'
import { nextMode } from '../packages/game-engine/index.ts'
import { solve } from '../packages/learning-engine/index.ts'
import { check } from '../packages/mission-engine/index.ts'

test('import requires seven slots', () => {
  const task = parseTask(arctic.rounds[0].load)
  assert.equal(check(task, 6), 'short')
  assert.equal(check(task, 8), 'extra')
  assert.equal(check(task, 7), 'exact')
  assert.throws(() => check(task, 7.1))
  assert.throws(() =>
    parseTask({ ...arctic.rounds[0].load, operation: 'multiply' }),
  )
  assert.throws(() => parseTask({ ...arctic.rounds[0].load, left: -1 }))
})

test('all pairs in the first number range', () => {
  for (let left = 0; left <= 10; left++) {
    for (let right = 0; right <= 10; right++) {
      for (const operation of ['add', 'subtract']) {
        const task = { id: 'check', left, right, operation }
        const result = operation === 'add' ? left + right : left - right
        if (result < 0 || result > 10) assert.throws(() => parseTask(task))
        else assert.equal(solve(parseTask(task)), result)
      }
    }
  }
})

test('repeat errors replace guessing with support', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(nextMode), [
    'input',
    'input',
    'model',
    'guided',
    'guided',
  ])
})

test('selection accepts only known candidates', () => {
  assert.equal(choose(['a', 'b'], 'unknown'), 'a')
  assert.equal(choose(['a', 'b'], 'b'), 'b')
  assert.throws(() => choose([]))
})
