import { createServer } from 'vite'
import { askCodex } from './codex.ts'
import { feedbackServer } from './server.ts'

const handle = feedbackServer(process.cwd(), askCodex)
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
