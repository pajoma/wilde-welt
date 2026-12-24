import { useState } from 'react'
import {
  type Exercise,
  solution,
} from '../../packages/learning-engine/practice.ts'
import { roundProgress } from '../../packages/learning-engine/rounds.ts'
import { Speech } from './crew.tsx'
import {
  currentExercise,
  type Practice,
  respond,
  startPractice,
} from './practice.ts'
import './practice.css'

function calculation(task: Exercise) {
  if (!Array.isArray(task.answer)) return null
  const [a, op, b] = task.answer
  if (op === 'div' || op === '%')
    return a + ' : ' + b + ' = ' + Math.floor(a / b) + ' Rest ' + (a % b)
  const symbol = { '+': '+', '-': '−', '*': '·', '/': ':' }[op]
  return [a, symbol, b, '=', solution(task)].join(' ')
}

function NumberPad({ submit }: { submit: (value: number) => void }) {
  const [digits, write] = useState('')
  return (
    <>
      <output aria-label="Deine Zahl">{digits || '?'}</output>
      <div className="digits">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() =>
              write(
                (digits === '0' ? '' : digits).concat(String(n)).slice(0, 7),
              )
            }
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          aria-label="Letzte Ziffer löschen"
          onClick={() => write(digits.slice(0, -1))}
        >
          ⌫
        </button>
      </div>
      <button
        className="primary"
        type="button"
        disabled={!digits}
        onClick={() => {
          submit(Number(digits))
          write('')
        }}
      >
        Prüfen
      </button>
    </>
  )
}

export function PracticePanel({
  state,
  save,
  leave,
}: {
  state: Practice
  save: (value: Practice) => void
  leave: () => void
}) {
  const { goal, task } = currentExercise(state)
  const { solved, hint, errors } = state
  const progress = roundProgress(state)
  const equation = solved && calculation(task)
  function submit(value: number | string) {
    save(respond(state, value))
  }
  return (
    <>
      <h1>Forscherfragen</h1>
      <Speech nora={hint} pose="studio">
        <p className="question">{task.question}</p>
        {solved ? (
          <p>
            <b>
              {errors ? 'Du bist drangeblieben! ' : ''}
              {task.outcome}
            </b>
          </p>
        ) : (
          hint && (
            <p className="notice">
              {errors > 0 ? 'Versuch es noch einmal. ' : ''}
              {task.hint}
            </p>
          )
        )}
      </Speech>
      <section className="instrument practice">
        <small>
          {progress.complete
            ? 'Runde geschafft!'
            : 'Frage ' + progress.question + ' von 10'}{' '}
          · Runde {progress.round} von 3
        </small>
        {solved ? (
          <>
            <p className="answer">{solution(task)}</p>
            {equation && <p>{equation}</p>}
            <details>
              <summary>Zum Ausprobieren</summary>
              <p>{goal.activity}</p>
            </details>
            <button
              type="button"
              className="primary"
              onClick={() =>
                save(startPractice(state.from, state.history, state.focus))
              }
            >
              {progress.complete ? 'Neue Runde starten →' : 'Nächste Frage →'}
            </button>
          </>
        ) : (
          <>
            {task.options ? (
              <div className="choices">
                {task.options.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => submit(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            ) : (
              <NumberPad submit={submit} />
            )}
            {!hint && (
              <button
                type="button"
                onClick={() => save({ ...state, hint: true })}
              >
                Hilfe
              </button>
            )}
            {errors >= 2 && (
              <button type="button" onClick={() => submit(solution(task))}>
                Lösung mit Nora ansehen
              </button>
            )}
          </>
        )}
        <button type="button" onClick={leave}>
          Zurück {state.from === 'book' ? 'zum Buch' : 'zur Station'}
        </button>
      </section>
    </>
  )
}
