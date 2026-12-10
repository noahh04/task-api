import { Link } from 'react-router'
import type { Task } from './types'
import { useEffect, useState } from 'react'


export default function AufgabenSeite() {

    const [tasks, setTasks] = useState<Task[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)


useEffect(() => {
  async function loadTasks() {
    try {
      const response = await fetch('/api/tasks/?limit=100')

      if (!response.ok) {
        throw new Error('Die Anfrage ist fehlgeschlagen.')
      }

      const data: Task[] = await response.json()
      setTasks(data.sort((a, b) => a.priority - b.priority))
    } catch {
      setError('Aufgaben konnten nicht geladen werden. Läuft die FastAPI?')
    } finally {
      setIsLoading(false)
    }
  }

  void loadTasks()
}, [])

  return (

    <main>

        <h1>Meine Aufgaben</h1>

        {isLoading && <p>Aufgaben werden geladen…</p>}

        {!isLoading && error && <p role="alert">{error}</p>}

        {!isLoading && !error && tasks.length === 0 && (
            <p>Du hast gerade keine Aufgaben.</p>
        )}

        {!isLoading && !error && tasks.length > 0 && (
            <ul>
                {tasks.map((aufgabe) => (
                    <li key={aufgabe.id}>{aufgabe.title}</li>
                ))}
            </ul>
        )}
        
        <Link to="/">Klicke hier, um zurück zur Übersicht zu gelangen</Link>

    </main>
  )
}