import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { reply } from '../../packages/ai/index.ts'
import { nextMode } from '../../packages/game-engine/index.ts'
import { solve } from '../../packages/learning-engine/index.ts'
import {
  archive,
  attempt,
  expedition,
  wording,
} from '../../packages/mission-engine/arctic.ts'
import { playSound, Signal, Speech } from './crew.tsx'
import { Equipment } from './Equipment.tsx'
import { consequence } from './feedback.ts'
import { type Game, initial, persist } from './save.ts'
import './station.css'
import { PracticePanel } from './PracticePanel.tsx'
import { type Practice, phases, startPractice } from './practice.ts'

const DeveloperChat =
  import.meta.env.DEV && import.meta.env.MODE === 'feedback'
    ? lazy(() => import('./DeveloperChat.tsx'))
    : null

const numbers = Array.from({ length: 11 }, (_, i) => i)
const symbols = ['★', '⚓', '☀', '❄']

function App({ start, failed }: { start: Game; failed: boolean }) {
  const [g, set] = useState(start)
  const [warning, warn] = useState(failed)
  const [focusGoal, chooseGoal] = useState(start.practice?.focus ?? '')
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
  }, [scene, step, solved, g.practice?.id, g.practice?.solved])
  function read() {
    const voice = new SpeechSynthesisUtterance(
      Array.from(
        panel.current?.querySelectorAll(
          'h1,p:not(details:not([open]) p),figcaption,a,.choices button',
        ) ?? [],
      )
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
  function savePractice(practice: Practice) {
    update({ scene: 'practice', practice })
  }
  function openPractice(focus?: string) {
    const from =
      scene === 'book'
        ? 'book'
        : scene === 'station'
          ? 'station'
          : (g.practice?.from ?? 'station')
    dialog.current?.close()
    savePractice(
      focus === undefined && g.practice
        ? { ...g.practice, from }
        : startPractice(from, g.practice?.history, focus),
    )
  }
  const reset = { errors: 0, solved: false, hint: false, selected: [] }
  const words = wording(task, step)
  const missed = errors > 0 && !solved && previous
  const delta = missed ? Math.abs(previous.answer - total) : 0
  const short = missed && missed.result === 'short'
  const showCount = missed && step === 0 ? previous.answer : 0
  const { target, times } = archive(g.round)
  const showGrid = hint || model || guided || solved
  const limit = step ? left : total
  return (
    <div
      className={
        home
          ? 'station'
          : scene === 'practice'
            ? 'deck expedition task-1'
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
        {scene === 'practice' && g.practice && (
          <PracticePanel
            key={g.practice.id}
            state={g.practice}
            save={savePractice}
            leave={() => update({ scene: g.practice?.from ?? 'station' })}
          />
        )}
        {scene === 'station' && (
          <>
            <small>✦ &nbsp; Spitzbergen · Expedition 01</small>
            <h1>
              Das Geheimnis <br />
              unter dem Eis
            </h1>
            <Speech nora>
              <p>
                Wer schwimmt unter dem Eis? Max hört ein Klopfen. Findest du mit
                ihm heraus, wer da ist?
              </p>
            </Speech>
            <button
              type="button"
              className="primary"
              onClick={() => update({ scene: 'badge' })}
            >
              Los geht’s →
            </button>
            <button type="button" onClick={() => openPractice()}>
              Forscherfragen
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
                    ? 'Hörst du das Klopfen? Die Kamera unter dem Eis macht Bilder. Welches Bild passt zum Klopfen? Uns fehlt die Uhrzeit!'
                    : 'Da klopft etwas unter dem Schiff! Mach das Mikrofon an.')}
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
                        ? 'Ein Mikrofon hängt im Wasser. Damit hören wir die Geräusche im Meer.'
                        : 'Hör dir mit Max die Aufnahmen an.',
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
                Die Boje schwimmt im Meer. Sie nimmt die Geräusche auf und merkt
                sich die Uhrzeit. So finden wir das Bild zum Klopfen.
              </p>
              <p>
                Hol alle Aufnahmen auf den Computer. Ist er voll, bleibt der
                Rest auf der Boje. Vielleicht ist das Klopfen genau da!
              </p>
            </Speech>
            <div className="instrument">
              <Equipment kind="buoy">Boje → Computer</Equipment>
              <button
                type="button"
                className="primary"
                onClick={() => update({ scene: 'task' })}
              >
                Platz schaffen →
              </button>
            </div>
          </>
        )}
        {scene === 'task' && (
          <>
            <h1>
              {['Platz schaffen', 'Was bleibt übrig?', 'Bilder suchen'][step]}
            </h1>
            <Speech
              pose={step === 0 ? 'buoy' : step === 1 ? 'studio' : 'camera'}
              nora={Boolean(!solved && (hint || missed || guided))}
            >
              {!solved && (
                <p>{missed || hint ? words.reminder : words.question}</p>
              )}
              <div>
                {solved ? (
                  <p>
                    {errors ? 'Du bist drangeblieben! ' : ''}
                    {words.result}
                  </p>
                ) : guided ? (
                  <p>
                    Wir zählen zusammen. {words.tip}{' '}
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
                      <p>{showGrid ? words.tip : words.strategy}</p>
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
                    'Plätze auf dem Computer',
                    'Wie viele Aufnahmen bleiben übrig?',
                    'Fehlende Bilder',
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
                        aria-label={'Kästchen ' + (i + 1)}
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
                  {['Aufnahmen prüfen', 'Bilder holen', 'Klopfen hören'][step]}{' '}
                  →
                </button>
              ) : guided ? (
                <button
                  type="button"
                  className="primary"
                  onClick={() => submit(total)}
                >
                  Mit Nora weiter →
                </button>
              ) : model ? (
                <>
                  <p>Tippe auf die Kästchen, die du zählst.</p>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => submit(selected.length)}
                  >
                    Prüfen ({selected.length})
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
                  'Wo klingt das Klopfen gleich? Hör genau hin. Tippe auf die Uhrzeit.'}
              </p>
            </Speech>
            <div className="instrument archive">
              <button type="button" onClick={() => playSound(g.volume, target)}>
                ▶ Unser Klopfen
              </button>
              <Signal pattern={target} />
              {times.slice(0, total).map((time, i) => (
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
                            'Das klingt anders. Hör noch mal hin. Wann macht das Klopfen Pause?',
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
                  {g.symbol} {g.name} · Seite 1
                </small>
              )}
              <h1>{book ? 'Narwal' : 'Narwale!'}</h1>
              {book ? (
                <p>
                  Spitzbergen · {g.time} Uhr im Spiel. Du hast die Kopie
                  gefunden! Jetzt steht die Aufnahme nur einmal im Buch. Wie
                  viele Tiere da waren, wissen wir noch nicht.
                </p>
              ) : (
                <Speech pose="discovery">
                  <p>
                    Um {g.time} Uhr war ein Narwal vor der Kamera! Hier siehst
                    du Narwale in Kanada. Siehst du links den langen Zahn? Ob
                    ein Narwal geklopft hat, wissen wir noch nicht.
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
                  <button type="button" onClick={() => openPractice()}>
                    Forscherfragen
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
                  `Die Aufnahme von ${g.time} Uhr steht schon im Buch. Welche hat die gleiche Uhrzeit? Das ist die Kopie.`}
              </p>
            </Speech>
            <div className="row">
              <button
                type="button"
                onClick={() =>
                  say('Schau noch mal. Im Buch steht ' + g.time + '.')
                }
              >
                ▥ {times[1 - target]}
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
        {(scene === 'station' || scene === 'book' || scene === 'practice') && (
          <>
            <p>
              Forscherfragen mit Hilfe ·{' '}
              {g.practice?.history.filter((event) => event.assisted).length ??
                0}
            </p>
            <label>
              Lernziel für Forscherfragen
              <select
                value={focusGoal}
                onChange={(event) => chooseGoal(event.target.value)}
              >
                <option value="">Automatischer Lernpfad</option>
                {phases.map((phase) => (
                  <optgroup key={phase.id} label={phase.title}>
                    {phase.goals.map((goal) => (
                      <option key={goal.id} value={goal.id}>
                        {goal.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => openPractice(focusGoal)}>
              Forscherfragen starten
            </button>
          </>
        )}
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
        {scene !== 'station' && scene !== 'practice' && (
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
