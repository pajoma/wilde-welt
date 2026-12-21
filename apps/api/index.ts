import { createServer } from 'node:http'

createServer((request, response) => {
  const health = request.method === 'GET' && request.url === '/health'
  response.writeHead(health ? 200 : 404, { 'Content-Type': 'application/json' })
  response.end(JSON.stringify({ ok: health }))
}).listen(3000, '127.0.0.1')
