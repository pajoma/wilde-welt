import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { once } from 'node:events'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { files, preview } from '../apps/feedback/codex.ts'
import { feedbackServer } from '../apps/feedback/server.ts'

const edit = {
  file: 'station.css',
  before: 'color: red;',
  after: 'color: blue;',
}
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'wilde-feedback-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  execFileSync('git', ['init', '-q', '-b', 'm1'], { cwd: root })
  const dir = join(root, 'apps', 'web')
  mkdirSync(dir, { recursive: true })
  for (const file of files) writeFileSync(join(dir, file), edit.before)
  return { root, style: join(dir, edit.file) }
}

async function start(t, root, ask) {
  const server = createServer(feedbackServer(root, 'test-key', ask))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port
  return async (body, headers = {}) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Origin: url,
        Authorization: 'Bearer test-key',
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
    })
    return { status: response.status, ...(await response.json()) }
  }
}

test('feedback authenticates, limits context and waits for review', async (t) => {
  const { root, style } = fixture(t)
  let calls = 0
  const send = await start(t, root, async (prompt, image) => {
    calls++
    assert.equal(image, '')
    assert.ok(!prompt.includes('SecretNickname'))
    assert.ok(prompt.includes('arctic-import'))
    return { answer: 'Test', edits: [edit] }
  })
  const message = {
    action: 'chat',
    text: 'Farbe ändern',
    screen: {
      scene: 'task',
      exercise: 'arctic-import',
      name: 'SecretNickname',
      width: 1024,
    },
  }
  assert.equal(
    (await send(message, { Authorization: 'Bearer wrong' })).status,
    401,
  )
  assert.equal(
    (await send(message, { Origin: 'https://example.org' })).status,
    403,
  )
  assert.equal(calls, 0)
  const response = await send(message)
  assert.equal(response.status, 200)
  assert.equal(readFileSync(style, 'utf8'), edit.before)
  assert.equal((await send({ action: 'apply', id: 'invalid' })).status, 409)
  const id = response.proposal.id
  const result = await send({ action: 'apply', id })
  assert.equal(result.history[0].status, 'Übernommen')
  assert.equal(readFileSync(style, 'utf8'), edit.after)
  assert.equal((await send({ action: 'apply', id })).status, 409)
  const fresh = await start(t, root, () => assert.fail())
  assert.equal((await fresh({ action: 'state' })).history.length, 1)
  assert.deepEqual((await fresh({ action: 'remove', id })).history, [])
  assert.equal(readFileSync(join(root, '.env.feedback.json'), 'utf8'), '[]')
})
test('feedback rejects stale source, invalid paths and ambiguous replacements', async (t) => {
  const { root, style } = fixture(t)
  const send = await start(t, root, async () => ({
    answer: 'Test',
    edits: [edit],
  }))
  const { proposal } = await send({
    action: 'chat',
    text: 'CSS',
    image: 'data:image/jpeg;base64,YQ==',
  })
  assert.ok(
    !readFileSync(join(root, '.env.feedback.json'), 'utf8').includes('base64'),
  )
  writeFileSync(style, 'local edits')
  assert.equal((await send({ action: 'apply', id: proposal.id })).status, 409)
  assert.equal(readFileSync(style, 'utf8'), 'local edits')
  assert.equal(
    (await send({ action: 'discard', id: proposal.id })).proposal,
    null,
  )
  assert.deepEqual((await send({ action: 'clear' })).history, [])
  assert.throws(() => preview({}, [{ ...edit, file: '../../outside' }]))
  assert.throws(() => preview({ [edit.file]: edit.before.repeat(2) }, [edit]))
  execFileSync('git', ['symbolic-ref', 'HEAD', 'refs/heads/other'], {
    cwd: root,
  })
  assert.equal((await send({ action: 'chat', text: 'test' })).status, 409)
})
