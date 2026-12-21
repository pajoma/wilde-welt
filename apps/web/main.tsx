import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { reply } from '../../packages/ai/index.ts'
import { nextMode } from '../../packages/game-engine/index.ts'
import { solve } from '../../packages/learning-engine/index.ts'
import { attempt, expedition } from '../../packages/mission-engine/arctic.ts'
import { type Game, initial, persist } from './save.ts'
import './station.css'

const numbers = Array.from({ length: 11 }, (_, i) => i)
const symbols = ['★', '⚓', '☀', '❄']
function playSound(volume: number) {
  const audio = new AudioContext()
  for (const offset of [0, 0.08, 0.28, 0.8, 0.86, 1.1]) {
    const click = audio.createOscillator()
    const gain = audio.createGain()
    const start = audio.currentTime + offset
    click.frequency.setValueAtTime(1100, start)
    click.frequency.exponentialRampToValueAtTime(140, start + 0.06)
    gain.gain.setValueAtTime(volume * 0.28, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)
    click.connect(gain).connect(audio.destination)
    click.start(start)
    click.stop(start + 0.2)
  }
  setTimeout(() => audio.close(), 1600)
}
function App({ start, failed }: { start: Game; failed: boolean }) {
  const [g, set] = useState(start)
  const [warning, warn] = useState(failed)
  const [message, say] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLElement>(null)
  const { scene, step, errors, solved, selected, hint } = g
  const tasks = expedition(g.round)
  const task = tasks[step] ?? tasks[0]
  const { left, right } = task
  const total = solve(task)
  const mode = nextMode(errors)
  const guided = mode === 'guided'
  const model = mode === 'model' && !solved
  const home = scene === 'station' || scene === 'badge'
  const book = scene === 'book'
  const previous = g.history.at(-1)
  const saving = useRef(false)
  async function update(change: Partial<Game>) {
    if (saving.current) return
    const value = { ...g, ...change }
    if (change.scene || change.history || change.selected || change.hint) {
      saving.current = true
      await persist(value).catch(() => warn(true))
      saving.current = false
    } else persist(value).catch(() => warn(true))
    set(value)
    if (change.scene) say('')
  }
  useEffect(() => {
    window.speechSynthesis?.cancel()
    panel.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [scene, step, solved])
  function read() {
    const voice = new SpeechSynthesisUtterance(
      Array.from(panel.current?.querySelectorAll('h1,p,figcaption,a') ?? [])
        .map((el) => el.textContent)
        .join('. '),
    )
    voice.volume = g.voice
    voice.lang = 'de-DE'
    speechSynthesis.cancel()
    speechSynthesis.speak(voice)
  }
  function submit(answer: number) {
    const event = attempt(task, answer, errors, hint)
    const exact = event.result === 'exact'
    update({
      history: [...g.history, event],
      solved: exact,
      errors: errors + Number(!exact),
      selected: [],
    })
  }
  const reset = { errors: 0, solved: false, hint: false, selected: [] }
  const questions = [
    `Morgens hören wir ${left} Aufnahmen, abends noch ${right}. Wie viele Plätze brauchst du für alle?`,
    `Von ${left} Dateien ${right === 1 ? 'ist 1 Datei doppelt' : 'sind ' + right + ' Kopien'}. Wie viele verschiedene Aufnahmen bleiben?`,
    `Zu ${right} von ${left} Aufnahmen haben wir Bilder. Wie viele Bilder fehlen noch?`,
  ]
  const tips = [
    'Beginne bei den blauen Dateien. Zähle die gelben dazu.',
    'Lass die durchgestrichenen Kopien weg. Zähle die übrigen Dateien.',
    'Lass die Häkchen weg. Zähle die Fragezeichen.',
  ]
  const results = [
    `Alle ${total} Dateien haben Platz. Jetzt prüfen wir, ob etwas doppelt ist.`,
    `${total} verschiedene Aufnahmen bleiben. Jetzt können wir die Bilder zuordnen.`,
    `Uns fehlen noch ${total} Bilder. Mit der Uhrzeit findest du das passende Bild.`,
  ]
  const missed = errors > 0 && !solved && previous
  const delta = missed ? Math.abs(previous.answer - total) : 0
  const short = missed && missed.result === 'short'
  const showCount = missed && step === 0 ? previous.answer : 0
  const limit = step ? left : total
  return (
    <div className={home ? 'station' : 'deck'}>
      <header>
        <span className="brand">
          <b>✥</b> Wilde Welt
        </span>
        <nav>
          {'speechSynthesis' in window && (
            <button type="button" onClick={read} aria-label="Vorlesen">
              ◖))
            </button>
          )}
          <button
            type="button"
            onClick={() => dialog.current?.showModal()}
            aria-label="Einstellungen"
          >
            ⚙
          </button>
        </nav>
      </header>
      {warning && (
        <aside>
          Speichern nicht möglich. Dein Fortschritt gilt nur bis zum Neuladen.
        </aside>
      )}
      <main
        ref={panel}
        tabIndex={-1}
        className={'scene-' + scene + (book ? ' spread' : '')}
      >
        {scene === 'station' && (
          <>
            <small>✦ &nbsp; Spitzbergen · Expedition 01</small>
            <h1>
              Das Geheimnis <br />
              unter dem Eis
            </h1>
            <p>
              <strong>Dr. Nora</strong> · Welches Tier hörst du unter dem Eis?
              Max braucht dich auf dem Forschungsschiff.
            </p>
            <button
              type="button"
              className="primary"
              onClick={() => update({ scene: 'badge' })}
            >
              Expedition starten　→
            </button>
          </>
        )}
        {scene === 'badge' && (
          <>
            <small>Forschungsstation · Nr. 001</small>
            <h1>Dein Ausweis</h1>
            <label>
              Dein Spitzname
              <input
                value={g.name}
                maxLength={14}
                placeholder="Eisfuchs"
                onChange={(e) => update({ name: e.target.value })}
              />
            </label>
            <p>Wähle dein Zeichen</p>
            <div className="row">
              {symbols.map((s) => (
                <button
                  type="button"
                  key={s}
                  aria-pressed={g.symbol === s}
                  onClick={() => update({ symbol: s })}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="primary"
              onClick={() =>
                update({ name: g.name.trim() || 'Eisfuchs', scene: 'deck' })
              }
            >
              An Bord gehen →
            </button>
          </>
        )}
        {scene === 'deck' && (
          <>
            <small>Max · Meeresbiologe</small>
            <h1>Ahoi, {g.name}!</h1>
            <p>
              Da knackt etwas unter dem Eis. Holst du die Aufnahmen auf mein
              Gerät?
            </p>
            <button type="button" onClick={() => playSound(g.volume)}>
              ▶ Geräusch anhören
            </button>
            {g.chat && (
              <>
                <button
                  type="button"
                  onClick={async () =>
                    say(
                      (await reply(true, 'deck', () => 'listen')) === 'listen'
                        ? 'Nora · Mit einem Unterwassermikrofon hören wir ins Meer.'
                        : 'Nora · Schau mit Max die Dateien an.',
                    )
                  }
                >
                  KI-Demo · Wie hört ihr unter Wasser?
                </button>
                <p>{message}</p>
              </>
            )}
            <button
              type="button"
              className="primary"
              onClick={() => update({ scene: 'task' })}
            >
              Aufnahmen öffnen →
            </button>
          </>
        )}
        {scene === 'task' && (
          <>
            <small>
              {guided || hint ? 'Dr. Nora' : 'Max'} · Auftrag {step + 1} von 3
            </small>
            <h1>
              {['Platz schaffen', 'Kopien aussortieren', 'Bilder suchen'][step]}
            </h1>
            <p>{questions[step]}</p>
            <div className="grid">
              {numbers.slice(0, 10).map((i) => {
                const removed = step > 0 && i < right
                const available = i < limit && !removed
                const marked = selected.includes(i)

                const content =
                  i >= limit
                    ? ''
                    : removed
                      ? step === 1
                        ? '✕'
                        : '✓'
                      : step === 2
                        ? '?'
                        : '▥'
                const style = removed
                  ? 'removed'
                  : available
                    ? step === 0 && i >= left
                      ? 'gold'
                      : 'file'
                    : ''
                const feedback =
                  (solved || guided) && available
                    ? ' counted'
                    : i < showCount && !model
                      ? ' allocated'
                      : ''
                return model && available ? (
                  <button
                    type="button"
                    key={i}
                    className={style + feedback}
                    aria-label={'Datei ' + (i + 1)}
                    aria-pressed={marked}
                    onClick={() =>
                      update({
                        selected: marked
                          ? selected.filter((n) => n !== i)
                          : [...selected, i],
                      })
                    }
                  >
                    {marked ? '✓' : content}
                  </button>
                ) : (
                  <span key={i} className={style + feedback}>
                    {content}
                  </span>
                )
              })}
            </div>
            <div aria-live="polite">
              {solved ? (
                <p>
                  {errors ? 'Du bist drangeblieben! ' : ''}
                  {results[step]}
                </p>
              ) : guided ? (
                <p>
                  Gehen wir es zusammen durch. {tips[step]}{' '}
                  <b>
                    {left} {step ? '−' : '+'} {right} = {total}
                  </b>
                </p>
              ) : (
                <>
                  {missed && (
                    <p className="notice">
                      {previous.answer} {short ? 'ist zu wenig' : 'ist zu viel'}
                      .{' '}
                      {step === 0
                        ? short
                          ? `${delta} übrig.`
                          : `${delta} leer.`
                        : short
                          ? 'Zähle noch einmal weiter.'
                          : 'Zähle nur die Felder ohne Häkchen oder Kreuz.'}
                    </p>
                  )}
                  {(hint || missed) && <p>{tips[step]}</p>}
                </>
              )}
            </div>
            {solved ? (
              <button
                type="button"
                className="primary"
                onClick={() =>
                  update({
                    ...reset,
                    step: step === 2 ? 2 : step + 1,
                    scene: step === 2 ? 'time' : 'task',
                  })
                }
              >
                Weiter →
              </button>
            ) : guided ? (
              <button
                type="button"
                className="primary"
                onClick={() => submit(total)}
              >
                Mit Nora abschließen →
              </button>
            ) : model ? (
              <>
                <p>Tippe jede passende Datei einmal an.</p>
                <button
                  type="button"
                  className="primary"
                  onClick={() => submit(selected.length)}
                >
                  Auswahl prüfen ({selected.length})
                </button>
              </>
            ) : (
              <div className="pad">
                {numbers.map((n) => (
                  <button type="button" key={n} onClick={() => submit(n)}>
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Hilfe"
                  onClick={() => update({ hint: true })}
                >
                  ?
                </button>
              </div>
            )}
          </>
        )}
        {scene === 'time' && (
          <>
            <small>Bildarchiv · Max</small>
            <h1>Eine Spur im Eis</h1>
            <p>Bei welcher Aufnahme möchtest du das Bild ansehen?</p>
            <div className="row">
              {['09:12', '12:48', '15:30'].slice(0, total).map((time) => (
                <button
                  type="button"
                  key={time}
                  onClick={() => update({ time, scene: 'photo' })}
                >
                  {time}
                </button>
              ))}
            </div>
          </>
        )}
        {(scene === 'photo' || book) && (
          <>
            <figure>
              <img
                src="/sighting.webp"
                alt="Narwal mit langem, gedrehtem Stoßzahn unter dem Eis"
              />
              <figcaption>Spitzbergen · {g.time} Uhr</figcaption>
            </figure>
            <section>
              <small>
                {book
                  ? g.symbol + ' ' + g.name + ' · Basiskarte 01'
                  : 'Max · Beobachtung'}
              </small>
              <h1>{book ? 'Narwal' : 'Ein Narwal!'}</h1>
              <p>
                {book
                  ? 'Du hast die Kopie erkannt. So zählen wir jede Aufnahme nur einmal. Wie viele Tiere es sind, wissen wir noch nicht.'
                  : 'Siehst du den langen Stoßzahn? Auf dem Bild erkenne ich einen Narwal. Schau, wie er unter dem Eis gleitet.'}
              </p>
              {book ? (
                <>
                  <a
                    href="https://npolar.no/en/species/narwhal/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Wie lang kann der Stoßzahn werden? ↗
                  </a>
                  <p>Polarinstitut · Englisch · online</p>
                  <button
                    type="button"
                    className="primary"
                    onClick={() =>
                      update({
                        ...reset,
                        scene: 'deck',
                        round: g.round + 1,
                        step: 0,
                      })
                    }
                  >
                    Neue Aufnahmen →
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="primary"
                  onClick={() => update({ scene: 'explain' })}
                >
                  Ins Forschungsbuch →
                </button>
              )}
            </section>
          </>
        )}
        {scene === 'explain' && (
          <>
            <small>Dr. Nora · Forschungsbuch</small>
            <h1>Was ist doppelt?</h1>
            <p>
              Warum legen wir Kopien weg? Das Original von {g.time} liegt schon
              im Buch. Tippe auf die Kopie.
            </p>
            <div className="row">
              <button
                type="button"
                onClick={() =>
                  say(
                    'Vergleiche die Uhrzeit mit dem Original von ' +
                      g.time +
                      '.',
                  )
                }
              >
                ▥ {g.time === '12:48' ? '09:12' : '12:48'}
              </button>
              <button
                type="button"
                onClick={() => {
                  say('')
                  update({ scene: 'book', discovered: true })
                }}
              >
                ▥ {g.time}
              </button>
            </div>
            <p role="status">{message}</p>
          </>
        )}
      </main>
      <dialog ref={dialog}>
        <h2>Einstellungen</h2>
        <label>
          Geräusch
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={g.volume}
            onChange={(e) => update({ volume: e.target.valueAsNumber })}
          />
        </label>
        <label>
          Vorlesen
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={g.voice}
            onChange={(e) => update({ voice: e.target.valueAsNumber })}
          />
        </label>
        <p>Elternbereich · nur auf diesem Gerät</p>
        <label>
          <input
            type="checkbox"
            checked={g.chat}
            onChange={() => update({ chat: !g.chat })}
          />{' '}
          KI-Textdemo mit Nora (simuliert)
        </label>
        <p>
          Versuche mit Hilfe ·{' '}
          {g.history.filter((a) => a.assisted && a.result === 'exact').length}
        </p>
        {g.discovered && <p>Forschungsbuch · 1 Entdeckung</p>}
        <button
          type="button"
          onClick={() => {
            window.speechSynthesis?.cancel()
            dialog.current?.close()
          }}
        >
          Schließen
        </button>
      </dialog>
    </div>
  )
}
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js')
const container = document.getElementById('root')
if (!container) throw Error('Missing root')
const root = createRoot(container)
persist()
  .then((start) => root.render(<App start={start} failed={false} />))
  .catch(() => root.render(<App start={initial} failed />))
