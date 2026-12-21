import type { ReactNode } from 'react'

export function FieldNote({ children }: { children: ReactNode }) {
  return <article className="note">{children}</article>
}
