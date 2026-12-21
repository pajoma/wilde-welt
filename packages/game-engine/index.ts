export function nextMode(errors: number) {
  if (!Number.isInteger(errors) || errors < 0)
    throw new RangeError('Invalid attempt count')
  if (errors >= 3) return 'guided'
  return errors === 2 ? 'model' : 'input'
}
