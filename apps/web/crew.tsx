import type { ReactNode } from 'react'

const portraits = {
  deck: '/max.webp',
  buoy: '/max-buoy.webp',
  studio: '/max-studio.webp',
  camera: '/max-camera.webp',
  discovery: '/max-discovery.webp',
}

export function Speech({
  nora = false,
  pose = 'deck',
  children,
}: {
  nora?: boolean
  pose?: keyof typeof portraits
  children: ReactNode
}) {
  const name = nora ? 'Dr. Nora' : 'Max'
  return (
    <div className="conversation">
      <div className="speaker">
        <img src={nora ? '/nora.webp' : portraits[pose]} alt={name} />
      </div>
      <div className="bubble" aria-live="polite">
        <small>
          {name} · {nora ? 'Forschungsstation' : 'Meeresbiologe'}
        </small>
        {children}
      </div>
    </div>
  )
}

const patterns = [
  [0, 0.1, 0.26, 0.88, 0.98, 1.14],
  [0, 0.16, 0.32, 0.48, 0.64, 0.8],
  [0, 0.1, 0.65, 0.75, 1.25, 1.35],
]
const rhythms = [
  'Tack-tack-tack … tack-tack-tack',
  'Tack tack tack tack tack tack',
  'Tack-tack … tack-tack … tack-tack',
]
export function Signal({ pattern }: { pattern: number }) {
  return (
    <div className="signal">
      <svg viewBox="0 0 300 36" aria-hidden="true">
        <title>Rhythmus</title>
        <path d="M0 18H300" stroke="currentColor" opacity=".5" />
        {patterns[pattern]?.map((offset) => (
          <path
            key={offset}
            d="M0 18l3 -4 3 19 3 -32 3 26 3 -12 3 3"
            transform={`translate(${offset * 200} 0)`}
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
        ))}
      </svg>
      <p>{rhythms[pattern]}</p>
    </div>
  )
}
let current: AudioContext | undefined
export function playSound(volume: number, pattern = 0) {
  if (!window.AudioContext) return
  if (current?.state === 'running') void current.close()
  const audio = new AudioContext()
  current = audio
  for (const offset of patterns[pattern] ?? []) {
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
  setTimeout(() => {
    if (audio.state !== 'closed') void audio.close()
  }, 1700)
}
