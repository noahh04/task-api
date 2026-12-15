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



  function formatDueDate(value: string | null) {
  if (!value) return 'Kein Fälligkeitsdatum'

  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}


  return (

    <main>

        <section className="task-section" aria-labelledby="task-heading">
          <div className="section-heading">
            <div><h2 id="task-heading">Deine Aufgabenliste</h2><p>Nach Priorität sortiert</p></div>
            <span className="task-count">{isLoading ? 'Lade Aufgaben …' : `${tasks.length} ${tasks.length === 1 ? 'Aufgabe' : 'Aufgaben'}`}</span>
          </div>

          {isLoading && <div className="state-panel"><span className="spinner" /> Aufgaben werden geladen …</div>}
          {!isLoading && error && <div className="state-panel error-panel" role="alert">{error}</div>}
          {!isLoading && !error && tasks.length === 0 && (
            <div className="state-panel empty-panel">
              <span className="empty-icon">☷</span>
              <strong>Hier ist noch Platz für deine erste Aufgabe.</strong>
            </div>
          )}

          {!isLoading && !error && tasks.length > 0 && (
            <ul className="task-list">
              {tasks.map((task) => (
                <li className={`task-row${task.completed ? ' completed' : ''}`} key={task.id}>
                  <span className="priority" aria-label={`Priorität ${task.priority}`}>{String(task.priority).padStart(2, '0')}</span>
                  <span className="task-check" aria-hidden="true">{task.completed ? '✓' : ''}</span>
                  <div className="task-copy">
                    <h3>{task.title}</h3>
                    <p>{task.description || 'Keine Beschreibung'}</p>
                  </div>
                  <span className={`status-pill ${task.completed ? 'status-done' : 'status-open'}`}>{task.completed ? 'Erledigt' : 'Offen'}</span>
                  <span className="due-date">{formatDueDate(task.due_date)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <nav> 
           <Link to="/" className="primary-button" type="button" title="Zurück zur Übersicht"><span aria-hidden="true"></span> Übersicht</Link>
        </nav>
       
    </main>
  )
}