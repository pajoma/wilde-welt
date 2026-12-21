import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const files = [
  'main.tsx',
  'station.css',
  'crew.tsx',
  'feedback.ts',
  'DeveloperChat.tsx',
  'developer.css',
] as const
export type FileName = (typeof files)[number]
export type Sources = Record<FileName, string>
export type Edit = { file: FileName; before: string; after: string }
export type Answer = { answer: string; edits: Edit[] }
export type Ask = (
  prompt: string,
  image: string,
  signal: AbortSignal,
) => Promise<Answer>

const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['answer', 'edits'],
  properties: {
    answer: { type: 'string' },
    edits: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['file', 'before', 'after'],
        properties: {
          file: { type: 'string', enum: files },
          before: { type: 'string' },
          after: { type: 'string' },
        },
      },
    },
  },
}

export const askCodex: Ask = async (prompt, image, signal) => {
  const dir = await mkdtemp(join(tmpdir(), 'wilde-feedback-'))
  try {
    const args = [
      'exec',
      '--ephemeral',
      '--ignore-user-config',
      '--no-subagents',
      '--disable',
      'apps',
      '--disable',
      'plugins',
      '--disable',
      'shell_tool',
      '--disable',
      'unified_exec',
      '--sandbox',
      'read-only',
      '--skip-git-repo-check',
      '--output-schema',
      'schema.json',
      '--output-last-message',
      'answer.json',
    ]
    await writeFile(join(dir, 'schema.json'), JSON.stringify(schema))
    if (image) {
      await writeFile(
        join(dir, 'scene.jpg'),
        Buffer.from(image.split(',')[1] ?? '', 'base64'),
      )
      args.push('--image', 'scene.jpg')
    }
    await new Promise<void>((resolve, reject) => {
      const child = spawn('codex', [...args, '-'], {
        cwd: dir,
        stdio: ['pipe', 'ignore', 'ignore'],
        signal,
        timeout: 150000,
        killSignal: 'SIGKILL',
      })
      child.stdin.on('error', () => {})
      child.on('error', reject)
      child.on('close', (code) =>
        code === 0 ? resolve() : reject(new Error('CLI failed')),
      )
      child.stdin.end(prompt)
    })
    return JSON.parse(await readFile(join(dir, 'answer.json'), 'utf8'))
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

export function preview(sources: Sources, edits: Edit[]) {
  const result = { ...sources }
  if (!Array.isArray(edits) || edits.length > 20) throw Error('Invalid edits')
  for (const edit of edits) {
    const { file, before, after } = edit
    if (
      !files.includes(file) ||
      typeof before !== 'string' ||
      !before.trim() ||
      typeof after !== 'string' ||
      before === after
    )
      throw Error('Invalid edit')
    const original = result[file]
    if (original.split(before).length !== 2) throw Error('Ambiguous edit')
    result[file] = original.replace(before, () => after)
  }
  return result
}
