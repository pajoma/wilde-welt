import { createRoot } from 'react-dom/client'
import sample from '../../content/missions/import.json'
import { parseTask } from '../../packages/content-schema/index.ts'
import { FieldNote } from '../../packages/ui/index.tsx'
import './station.css'

const task = parseTask(sample)
const root = document.getElementById('root')
if (!root) throw new Error('Missing root')
createRoot(root).render(
  <main>
    <header>Wilde Welt <span>Expedition 01 · Arktis</span></header>
    <FieldNote>
      <small>Funkpost von Max · Spitzbergen</small>
      <h1>Das Geheimnis unter dem Eis</h1>
      <p>Hör mal, da knackt etwas zwischen den Wellen. Wir haben am Morgen
        {' '}{task.left} Aufnahmen gemacht und am Abend noch {task.right}.
        Wie viele Plätze brauchen wir auf dem Gerät?</p>
      <footer>Vorschau · Die Expedition ist in Vorbereitung.</footer>
    </FieldNote>
  </main>,
)
