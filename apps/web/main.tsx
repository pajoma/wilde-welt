import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { reply } from '../../packages/ai/index.ts'
import { nextMode } from '../../packages/game-engine/index.ts'
import { solve } from '../../packages/learning-engine/index.ts'
import { attempt, expedition } from '../../packages/mission-engine/arctic.ts'
import { playSound, Signal, Speech } from './crew.tsx'
import { Equipment } from './Equipment.tsx'
import { consequence } from './feedback.ts'
import { type Game, initial, persist } from './save.ts'
import './station.css'

const DeveloperChat =
  import.meta.env.DEV && import.meta.env.MODE === 'feedback'
    ? lazy(() => import('./DeveloperChat.tsx'))
    : null

const numbers = Array.from({ length: 11 }, (_, i) => i)
const symbols = ['★', '⚓', '☀', '❄']

function App({ start, failed }: { start: Game; failed: boolean }) {
  const [g, set] = useState(start)
  const [warning, warn] = useState(failed)
  const [dial, setDial] = useState(0)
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
  const home =
    scene === 'station' ||
    scene === 'badge' ||
    scene === 'explain' ||
    scene === 'book'
  const book = scene === 'book'
  const previous = g.history.at(-1)
  const saving = useRef(false)
  async function update(change: Partial<Game>) {
    if (saving.current) return
    const value = { ...g, ...change }
    if (
      change.scene ||
      change.listening ||
      change.history ||
      change.selected ||
      change.hint
    ) {
      saving.current = true
      await persist(value).catch(() => warn(true))
      saving.current = false
    } else persist(value).catch(() => warn(true))
    set(value)
    if (change.scene) {
      say('')
      setDial(0)
    }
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
    `Die Boje hat morgens ${left} Aufnahmen gemacht und abends ${right}. Jede Aufnahme braucht einen Platz auf dem Bordcomputer. Den Rest lassen wir für die Bilder frei. Wie viele Plätze brauchst du für die Aufnahmen?`,
    `Wir wollen jeden Moment nur einmal ins Buch eintragen. Im Archiv ${right === 1 ? 'ist' : 'sind'} ${right === 1 ? 'eine Kopie' : right + ' Kopien'}. Wie viele der ${left} Dateien sind Originale?`,
    `Was schwamm beim Klopfen unter dem Eis? Zu ${right} der ${left} Aufnahmen haben wir schon Bilder. Wie viele Bilder fehlen noch?`,
  ]
  const reminders = [
    `Morgens ${left} Aufnahmen, abends ${right}. Wie viele Plätze brauchst du?`,
    `${left} Dateien, davon ${right === 1 ? 'eine Kopie' : right + ' Kopien'}. Wie viele sind Originale?`,
    `Zu ${right} von ${left} Aufnahmen haben wir schon Bilder. Wie viele fehlen?`,
  ]
  const strategies = [
    'Starte bei der Zahl vom Morgen. Zähle die vom Abend dazu.',
    'Lass die Kopien weg. Ziehe sie von allen Dateien ab.',
    'Zu manchen Aufnahmen gibt es schon Bilder. Ziehe diese Zahl von allen Aufnahmen ab.',
  ]
  const tips = [
    'Beginne bei den blauen Dateien. Zähle die gelben dazu.',
    'Lass die durchgestrichenen Kopien weg. Zähle die übrigen Dateien.',
    'Lass die Häkchen weg. Zähle die Fragezeichen.',
  ]
  const results = [
    `Alle ${total} Aufnahmen sind an Bord! Jetzt können wir nach dem Klopfen suchen. Moment … Das klingt doch doppelt!`,
    `${total} verschiedene Aufnahmen bleiben. Jetzt können wir jeder genau ein Bild der Eiskamera zuordnen.`,
    `Es fehlten noch ${total} Bilder. Jetzt sind sie da! Finde das Klopfen, dann sehen wir das Bild von genau diesem Moment.`,
  ]
  const missed = errors > 0 && !solved && previous
  const delta = missed ? Math.abs(previous.answer - total) : 0
  const short = missed && missed.result === 'short'
  const showCount = missed && step === 0 ? previous.answer : 0
  const target = g.round % 2
  const showGrid = hint || model || guided || solved
  const limit = step ? left : total
  return (
    <div
      className={
        home
          ? 'station'
          : scene === 'task'
            ? 'deck expedition task-' + step
            : 'deck'
      }
    >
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
          {DeveloperChat && (
            <Suspense fallback={null}>
              <DeveloperChat game={g} task={task} dial={dial} />
            </Suspense>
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
        className={
          'scene-' +
          scene +
          (book ? ' spread' : scene === 'badge' ? '' : ' stage')
        }
      >
        {scene === 'station' && (
          <>
            <small>✦ &nbsp; Spitzbergen · Expedition 01</small>
            <h1>
              Das Geheimnis <br />
              unter dem Eis
            </h1>
            <Speech nora>
              <p>
                Welches Tier schwimmt unter dem Eis? Max hat etwas klopfen
                gehört. Er braucht dich am Funkgerät!
              </p>
            </Speech>
            <button
              type="button"
              className="primary"
              onClick={() => update({ scene: 'badge' })}
            >
              Expedition starten →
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
            <h1>Ahoi, {g.name}!</h1>
            <Speech nora={Boolean(message)}>
              <p>
                {message ||
                  (g.listening
                    ? 'Hörst du das Klopfen? Die Kamera unter dem Eis macht ständig Bilder. Ich möchte sehen, wer da vorbeischwamm. Die Uhrzeit fehlt bei dieser Hörprobe!'
                    : 'Da! Direkt unter dem Schiff. Ist das nur das Eis? Schalte das Mikrofon an.')}
              </p>
            </Speech>
            <div className="instrument">
              <Equipment kind="hydrophone">
                Unterwassermikrofon · Boje 01
              </Equipment>
              {g.listening && <Signal pattern={target} />}
              <button
                type="button"
                className={g.listening ? undefined : 'primary'}
                onClick={() => {
                  playSound(g.volume, target)
                  say('')
                  update({ listening: true })
                }}
              >
                {g.listening ? '▶ Noch einmal hören' : '▶ Mikrofon einschalten'}
              </button>
              {g.chat && (
                <button
                  type="button"
                  onClick={async () =>
                    say(
                      (await reply(true, 'deck', () => 'listen')) === 'listen'
                        ? 'Mit einem Unterwassermikrofon hören wir ins Meer.'
                        : 'Schau mit Max die Dateien an.',
                    )
                  }
                >
                  KI-Demo · Wie hört ihr unter Wasser?
                </button>
              )}
              {g.listening && (
                <button
                  type="button"
                  className="primary"
                  onClick={() => update({ scene: 'transfer' })}
                >
                  Wie finden wir die Uhrzeit? →
                </button>
              )}
            </div>
          </>
        )}
        {scene === 'transfer' && (
          <>
            <h1>Wann hat es geklopft?</h1>
            <Speech pose="buoy">
              <p>
                Auf der Boje steht bei jeder Aufnahme die Uhrzeit. Lade die
                Aufnahmen auf den Bordcomputer. Dort können wir das Klopfen
                suchen und das Bild von genau dieser Uhrzeit ansehen.
              </p>
              <p>
                Lass Platz für alle Aufnahmen! Passt eine nicht mehr auf den
                Computer, bleibt sie auf der Boje. Genau die fehlende Aufnahme
                könnte das Klopfen enthalten.
              </p>
            </Speech>
            <div className="instrument">
              <Equipment kind="buoy">Boje → Bordcomputer</Equipment>
              <button
                type="button"
                className="primary"
                onClick={() => update({ scene: 'task' })}
              >
                Speicher aufteilen →
              </button>
            </div>
          </>
        )}
        {scene === 'task' && (
          <>
            <h1>
              {['Platz schaffen', 'Kopien aussortieren', 'Bilder suchen'][step]}
            </h1>
            <Speech
              pose={step === 0 ? 'buoy' : step === 1 ? 'studio' : 'camera'}
              nora={Boolean(!solved && (hint || missed || guided))}
            >
              {!solved && (
                <p>{missed || hint ? reminders[step] : questions[step]}</p>
              )}
              <div>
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
                        {previous.answer}{' '}
                        {short ? 'ist zu wenig' : 'ist zu viel'}.{' '}
                        {consequence(step, Boolean(short), delta)}
                      </p>
                    )}
                    {(hint || missed) && (
                      <p>{showGrid ? tips[step] : strategies[step]}</p>
                    )}
                  </>
                )}
              </div>
            </Speech>
            <div className={'instrument device-' + step}>
              <Equipment
                kind={
                  step === 0 ? 'computer' : step === 1 ? 'headphones' : 'camera'
                }
              >
                {
                  [
                    'Speicher · Plätze reservieren',
                    'Tonarchiv · Originale behalten',
                    'Funkgerät · Bilder anfordern',
                  ][step]
                }
              </Equipment>
              {step === 0 && (missed || solved) && !guided && (
                <div className="transfer" role="status">
                  <span>
                    An Bord ·{' '}
                    {missed ? Math.min(previous.answer, total) : total}
                  </span>
                  <span>
                    {missed && !short ? 'Leer' : 'Auf der Boje'} · {delta}
                  </span>
                </div>
              )}
              {showGrid && (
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
              )}{' '}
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
                  Weiter ·{' '}
                  {
                    [
                      'Archiv öffnen',
                      'Kamera verbinden',
                      'Signale vergleichen',
                    ][step]
                  }{' '}
                  →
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
              ) : step === 1 ? (
                <div className="dial">
                  <output>{dial}</output>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    aria-label="Originale behalten"
                    value={dial}
                    onChange={(e) => setDial(e.target.valueAsNumber)}
                  />
                  <button
                    type="button"
                    className="primary"
                    onClick={() => submit(dial)}
                  >
                    Originale sichern
                  </button>
                  <button
                    type="button"
                    aria-label="Hilfe"
                    onClick={() => update({ hint: true })}
                  >
                    ?
                  </button>
                </div>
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
              {step === 0 && !solved && !errors && !hint && (
                <button
                  type="button"
                  onClick={() => update({ scene: 'transfer' })}
                >
                  Warum alle Aufnahmen?
                </button>
              )}
            </div>
          </>
        )}
        {scene === 'time' && (
          <>
            <h1>Eine Spur im Eis</h1>
            <Speech pose="camera">
              <p>
                {message ||
                  'Welche Aufnahme klingt wie unser Signal? Tippe auf die passende Uhrzeit.'}
              </p>
            </Speech>
            <div className="instrument archive">
              <button type="button" onClick={() => playSound(g.volume, target)}>
                ▶ Unser Signal
              </button>
              <Signal pattern={target} />
              {['09:12', '12:48', '15:30'].slice(0, total).map((time, i) => (
                <div className="record" key={time}>
                  <button
                    type="button"
                    onClick={() => playSound(g.volume, i)}
                    aria-label={'Ton ' + (i + 1)}
                  >
                    ▶
                  </button>
                  <Signal pattern={i} />
                  <button
                    type="button"
                    onClick={() =>
                      i === target
                        ? update({ time, scene: 'photo' })
                        : say(
                            'Das ist ein anderer Rhythmus. Achte auf die Pausen. Hör noch einmal hin.',
                          )
                    }
                  >
                    {time}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        {(scene === 'photo' || book) && (
          <>
            <figure>
              <img
                src="/sighting.webp"
                alt="Mehrere Narwale an der Wasseroberfläche. Links ragt ein langer Stoßzahn aus dem Wasser."
              />
              <figcaption>
                Vergleichsfoto · Nordkanada
                <br />
                Dr. Kristin Laidre · UW / NOAA
              </figcaption>
            </figure>
            <section>
              {book && (
                <small>
                  {g.symbol} {g.name} · Basiskarte 01
                </small>
              )}
              <h1>{book ? 'Narwal' : 'Narwale!'}</h1>
              {book ? (
                <p>
                  Spitzbergen · {g.time} Uhr im Spiel. Du hast die Kopie
                  erkannt. So zählen wir jede Aufnahme nur einmal. Wie viele
                  Tiere bei uns waren, wissen wir noch nicht.
                </p>
              ) : (
                <Speech pose="discovery">
                  <p>
                    Um {g.time} Uhr hat unsere Kamera einen Narwal entdeckt! Auf
                    diesem Foto aus Kanada siehst du links einen Stoßzahn. Ob
                    das Klopfen von einem Narwal kam, wissen wir noch nicht.
                  </p>
                </Speech>
              )}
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
                        listening: false,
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
            <h1>Was ist doppelt?</h1>
            <Speech nora>
              <p>
                {message ||
                  `Ich möchte die Aufnahme nur einmal ins Buch eintragen. Das Original von ${g.time} ist schon da. Zeigst du mir die Kopie?`}
              </p>
            </Speech>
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
        {scene !== 'station' && (
          <button
            type="button"
            onClick={() => {
              dialog.current?.close()
              update({
                ...reset,
                step: 0,
                round: 0,
                scene: 'station',
                time: '',
                listening: false,
              })
            }}
          >
            Expedition neu starten
          </button>
        )}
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
