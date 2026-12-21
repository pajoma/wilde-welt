export function choose(allowed: readonly string[], suggested?: string): string {
  const fallback = allowed[0]
  if (!fallback) throw new Error('No eligible task')
  return suggested && allowed.includes(suggested) ? suggested : fallback
}

export async function reply(
  enabled: boolean,
  scene: string,
  provider: (scene: string) => unknown,
) {
  if (!enabled) return 'local'
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const suggestion = await Promise.race([
      provider(scene),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), 1000)
      }),
    ])
    return suggestion === 'listen' && scene === 'deck' ? 'listen' : 'local'
  } catch {
    return 'local'
  } finally {
    clearTimeout(timer)
  }
}
