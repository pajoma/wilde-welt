export function choose(allowed: readonly string[], suggested?: string): string {
  const fallback = allowed[0]
  if (!fallback) throw new Error('No eligible task')
  return suggested && allowed.includes(suggested) ? suggested : fallback
}
