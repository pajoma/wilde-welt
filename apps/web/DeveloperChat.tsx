import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Task } from '../../packages/shared/index.ts'
import type { Game } from './save.ts'
import './developer.css'

type Entry = {
  id: string
  text: string
  answer: string
  context: { scene: string }
  status?: string
  attached: boolean
}
type State = {
  history: Entry[]
  busy: boolean
  proposal: null | {
    id: string
    edits: { file: string; before: string; after: string }[]
  }
}
type Props = { game: Game; task: Task; dial: number }
function screen({ game, task, dial }: Props) {
  const { scene, round, step, errors, solved, hint, listening, discovered } =
    game
  const width = innerWidth,
    height = innerHeight
  return {
    scene,
    round,
    listening,
    discovered,
    width,
    height,
    orientation: width > height ? 'landscape' : 'portrait',
    ...(scene === 'task'
      ? {
          step: step + 1,
          exercise: task.id,
          left: task.left,
          right: task.right,
          errors,
          solved,
          hint,
          dial,
          selectedCount: game.selected.length,
        }
      : {}),
  }
}

export default function DeveloperChat(props: Props) {
  const [open, toggle] = useState(false)
  const [key, setKey] = useState('')
  const [state, setState] = useState<State>()
  const [draft, write] = useState('')
  const [image, attach] = useState('')
  const [error, warn] = useState('')
  const [loading, setLoading] = useState('')
  const [size, resize] = useState([innerWidth, innerHeight])
  const log = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController | null>(null)
  useEffect(() => {
    const change = () => {
      resize([innerWidth, innerHeight])
      attach('')
    }
    window.addEventListener('resize', change)
    return () => window.removeEventListener('resize', change)
  }, [])
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [state, open, loading])
  async function send(action: string, id?: string) {
    if (loading) return
    setLoading(action)
    warn('')
    const controller = new AbortController()
    request.current = controller
    try {
      const response = await fetch('/__feedback', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + key.trim(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          action === 'chat'
            ? { action, text: draft, image, screen: screen(props) }
            : { action, id },
        ),
        signal: controller.signal,
      })
      const result = await response.json()
      if (!response.ok) {
        if (response.status === 401) setState(undefined)
        throw Error(result.error)
      }
      setState(result)
      if (action === 'chat') {
        write('')
        attach('')
      }
    } catch (e) {
      warn(
        controller.signal.aborted
          ? 'Anfrage abgebrochen.'
          : e instanceof Error
            ? e.message
            : 'Keine Verbindung.',
      )
    } finally {
      setLoading('')
      request.current = null
    }
  }
  async function capture() {
    setLoading('capture')
    warn('')
    try {
      const { toJpeg } = await import('html-to-image')
      const game = document.getElementById('root')
      if (!game) throw Error()
      const jpeg = await toJpeg(game, {
        quality: 0.82,
        pixelRatio: Math.min(1, 1280 / innerWidth),
        filter: (node) => node.tagName !== 'DIALOG',
      })
      if (jpeg.length > 2400000) throw Error()
      attach(jpeg)
    } catch {
      warn('Bild nicht verfügbar. Du kannst ohne Bild senden.')
    } finally {
      setLoading('')
    }
  }
  function close() {
    toggle(false)
    attach('')
  }
  const pending = state?.proposal
  const busy = Boolean(loading)
  if (!open)
    return (
      <button
        type="button"
        aria-label="Feedback"
        title="Feedback"
        onClick={() => toggle(true)}
      >
        <svg
          aria-hidden="true"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ verticalAlign: 'middle' }}
        >
          <title>Feedback</title>
          <path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3Z" />
          <path d="M7 9h9M7 13h6" />
        </svg>
      </button>
    )
  return createPortal(
    <div className="dev-feedback">
      <section aria-label="Codex Feedback">
        <div className="dev-top">
          <strong>Codex · m1</strong>
          {state && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setKey('')
                setState(undefined)
                write('')
                attach('')
                warn('')
              }}
            >
              Sperren
            </button>
          )}
          <button type="button" aria-label="Feedback schließen" onClick={close}>
            ×
          </button>
        </div>
        <div className="dev-context">
          {props.game.scene}{' '}
          {props.game.scene === 'task' && '· ' + props.task.id} ·{' '}
          {size.join(' × ')}
        </div>
        {!state ? (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              void send('state')
            }}
          >
            <h2>Entwicklerchat</h2>
            <p>
              Nur für Erwachsene mit Testdaten. Codex erhält deine Nachricht,
              den Spielzustand ohne Spitznamen und den UI-Quelltext.
            </p>
            <label>
              Schlüssel aus <code>.env.feedback.key</code>
              <input
                type="password"
                autoComplete="off"
                required
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
            </label>
            <button type="submit" className="dev-send" disabled={busy}>
              Entsperren
            </button>
          </form>
        ) : (
          <>
            <div className="dev-log" ref={log}>
              {!state.history.length && (
                <p>
                  Was möchtest du an dieser Szene ändern? Vorschläge kannst du
                  vor dem Übernehmen prüfen.
                </p>
              )}
              {state.history.map((entry) => (
                <article key={entry.id}>
                  <strong>
                    Du · {entry.context.scene}
                    {entry.attached ? ' · mit Bild' : ''}
                  </strong>
                  <p>{entry.text}</p>
                  <strong>Codex</strong>
                  <p>{entry.answer}</p>
                  {entry.status && <b>{entry.status}</b>}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => send('remove', entry.id)}
                  >
                    Beitrag löschen
                  </button>
                </article>
              ))}
              {pending && (
                <div className="dev-review">
                  <strong>Änderungen prüfen</strong>
                  {pending.edits.map((edit) => (
                    <div key={edit.file + edit.before}>
                      <p>{edit.file}</p>
                      <pre className="old">{edit.before}</pre>
                      <pre className="new">{edit.after}</pre>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="dev-send"
                    disabled={busy}
                    onClick={() => send('apply', pending.id)}
                  >
                    Auf m1 übernehmen
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => send('discard', pending.id)}
                  >
                    Verwerfen
                  </button>
                </div>
              )}
            </div>
            {state.busy ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => send('state')}
              >
                Codex arbeitet · Aktualisieren
              </button>
            ) : (
              !pending && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    void send('chat')
                  }}
                >
                  {image && (
                    <>
                      <img src={image} alt="Vorschau der Szene" />
                      <p>Auch sichtbare Namen werden mitgesendet.</p>
                    </>
                  )}
                  <textarea
                    aria-label="Nachricht"
                    placeholder="Was soll sich ändern?"
                    required
                    maxLength={4000}
                    value={draft}
                    disabled={busy}
                    onChange={(e) => write(e.target.value)}
                  />
                  <div className="dev-actions">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => (image ? attach('') : capture())}
                    >
                      {image ? 'Bild entfernen' : 'Szene anhängen'}
                    </button>
                    {loading === 'chat' ? (
                      <button
                        type="button"
                        onClick={() => request.current?.abort()}
                      >
                        Abbrechen
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="dev-send"
                        disabled={busy || !draft.trim()}
                      >
                        Senden
                      </button>
                    )}
                  </div>
                  {state.history.length > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (confirm('Lokalen Verlauf und Vorschläge löschen?'))
                          void send('clear')
                      }}
                    >
                      Verlauf löschen
                    </button>
                  )}
                </form>
              )
            )}
          </>
        )}
        {loading && (
          <p role="status">
            {loading === 'chat' ? 'Codex arbeitet …' : 'Bitte warten …'}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </div>,
    document.body,
  )
}
