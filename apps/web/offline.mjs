import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('./dist/', import.meta.url).pathname
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => join(f.parentPath, f.name).slice(root.length))
const hash = createHash('sha256')
for (const file of files)
  hash.update(file).update(readFileSync(join(root, file)))
writeFileSync(
  join(root, 'sw.js'),
  `
const version='wilde-welt-${hash.digest('hex')}'
self.oninstall=e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(${JSON.stringify(files)})))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('wilde-welt-')&&key!==version)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(url.origin===location.origin&&e.request.method==='GET'){
 e.respondWith(caches.open(version).then(async cache=>await cache.match(url.pathname==='/'?'/index.html':url.href)??fetch(e.request)))
 }
}
`,
)
