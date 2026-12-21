import type { Task } from '../shared/index.ts'

export function inRange(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 10
  )
}

export function solve({ left, right, operation }: Task) {
  const result = operation === 'add' ? left + right : left - right
  if (![left, right, result].every(inRange))
    throw new RangeError('Outside 0–10')
  return result
}
