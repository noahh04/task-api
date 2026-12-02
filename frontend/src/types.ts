export type Task = {
  id: number
  title: string
  priority: number
  description: string | null
  due_date: string | null
  completed: boolean
}
