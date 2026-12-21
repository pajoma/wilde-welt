export type Task = Readonly<{
  id: string
  operation: 'add' | 'subtract'
  left: number
  right: number
}>
