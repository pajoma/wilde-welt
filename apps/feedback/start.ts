import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { askCodex } from './codex.ts'
import { feedbackServer } from './server.ts'

const keyPath = '.env.feedback.key'
if (!existsSync(keyPath))
  writeFileSync(keyPath, randomBytes(24).toString('base64url') + '\n', {
    mode: 0o600,
    flag: 'wx',
  })
const secret = readFileSync(keyPath, 'utf8').trim()
if (secret.length < 24) throw Error('Invalid feedback key')
const handle = feedbackServer(process.cwd(), secret, askCodex)
const server = await createServer({
  root: 'apps/web',
  mode: 'feedback',
  configFile: false,
  server: {
    host: '127.0.0.1',
    port: 5188,
    strictPort: true,
    cors: false,
    watch: { ignored: ['**/.env.feedback.*'] },
  },
  plugins: [
    {
      name: 'feedback',
      configureServer(vite) {
        vite.middlewares.use('/__feedback', (req, res) => {
          void handle(req, res)
        })
      },
    },
  ],
})
await server.listen()
server.printUrls()
console.log('Feedback-Schlüssel in .env.feedback.key im Projektstamm')
