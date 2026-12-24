import type { attempt } from '../../packages/mission-engine/arctic.ts'
import type { Practice } from './practice.ts'
export const initial = {
  scene: 'station' as
    | 'practice'
    | 'station'
    | 'badge'
    | 'deck'
    | 'transfer'
    | 'task'
    | 'time'
    | 'photo'
    | 'explain'
    | 'book',
  practice: null as Practice | null,
  name: '',
  symbol: '★',
  round: 0,
  step: 0,
  errors: 0,
  hint: false,
  selected: [] as number[],
  history: [] as ReturnType<typeof attempt>[],
  solved: false,
  discovered: false,
  time: '',
  voice: 1,
  volume: 0.6,
  listening: false,
  chat: false,
}
export type Game = typeof initial
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('wilde-welt', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('arctic')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
export async function persist(value?: Game) {
  const database = await db
  return new Promise<Game>((resolve, reject) => {
    const tx = database.transaction('arctic', value ? 'readwrite' : 'readonly')
    const store = tx.objectStore('arctic')
    const request = value ? store.put(value, 'game') : store.get('game')
    tx.oncomplete = () => resolve(value ?? request.result ?? initial)
    tx.onabort = () => reject(tx.error)
  })
}
