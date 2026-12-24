import { Link } from 'react-router'
import type { Task } from './types'
import { useEffect, useState } from 'react'


export default function AufgabenSeite() {

    const API_URL = `${import.meta.env.VITE_API_BASE_URL ?? '/api'}/tasks/?limit=100`

    const [tasks, setTasks] = useState<Task[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const[title, setTitle] = useState('')
    const[priority, setPriority] = useState(1)
    const[description, setDescription] = useState('')
    const[status, setStatus] = useState<boolean>(false)
    const[due_date, setDueDate] = useState('')
    const [showForm, setShowForm] = useState(false)
    const[editTaskId, setEditTaskId] = useState <number | null>(null)
    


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


    async function handleSubmit(event:React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const response = await fetch('/api/tasks/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          priority,
          description: description || null,
          due_date: due_date || null,
        }),
      })

      if (!response.ok) {
        throw new Error(`Die Aufgabe konnte nicht gespeichert werden. Status: ${response.status}`)
      }

      const tasksResponse = await fetch(API_URL)

      if (!tasksResponse.ok) {
        throw new Error('Die Aufgabe wurde gespeichert, aber die Liste konnte nicht neu geladen werden.')
      }

      const updatedTasks: Task[] = await tasksResponse.json()
      setTasks(updatedTasks.sort((first, second) => first.priority - second.priority))

      setShowForm(false)
      setTitle('')
      setPriority(1)
      setDescription('')
      setDueDate('')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Ein unbekannter Fehler ist aufgetreten.')
    }
  }


  async function handleUpdate(event:React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const response = await fetch(`/api/tasks/${editTaskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          priority,
          description: description || null,
          due_date: due_date || null,
          completed: status,
        }),
      })

      if (!response.ok) {
        throw new Error(`Die Aufgabe konnte nicht bearbeitet werden. Status: ${response.status}`)
      }

      const tasksResponse = await fetch(API_URL)

      if (!tasksResponse.ok) {
        throw new Error('Die Aufgabe wurde geändert, aber die Liste konnte nicht neu geladen werden.')
      }

      const updatedTasks: Task[] = await tasksResponse.json()
      setTasks(updatedTasks.sort((first, second) => first.priority - second.priority))

      setShowForm(false)
      setTitle('')
      setPriority(1)
      setDescription('')
      setDueDate('')
      setStatus(false)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Ein unbekannter Fehler ist aufgetreten.')
    }
  }



  return (

    <main>

      <section> {/*Aufgaben erstellen*/}

        <div className="section-heading">
        <div><h2 id="task-heading">Deine Aufgabenliste</h2><p>Nach Priorität sortiert</p></div>
        <span className="task-count">{isLoading ? 'Lade Aufgaben …' : `${tasks.length} ${tasks.length === 1 ? 'Aufgabe' : 'Aufgaben'}`}</span>

          <button 
            className="primary-button"
            type="button" 
            title="Überleg nicht so viel klick einfach"
            onClick={() => setShowForm(true)}>
            <span aria-hidden="true">＋</span> Neue Aufgabe
          </button>
        </div>
        
          {showForm && (
            <div className="modal-overlay" onClick={() => setShowForm(false)}>
            {/* e.stopPropagation() verhindert, dass ein Klick ins Fenster selbst es schließt */}
              <div className="modal-fenster" onClick={(e) => e.stopPropagation()}>

                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap:'12px'}}>
                  <h2 style={{margin: 0}}>Neue Aufgabe anlegen</h2>

                </div>

                <form onSubmit={handleSubmit}>
                  <label htmlFor="task-title">Titel</label>
                  <input id="task-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} /> <br />
                  <label htmlFor="task-priority">Priorität</label>
                  <input id="task-priority" type="number" value={priority} onChange={(event) => setPriority(Number(event.target.value))} /> <br />
                  <label htmlFor="task-description">Beschreibung</label>
                  <input id="task-description" type="text" value={description} onChange={(event) => setDescription(event.target.value)} /> <br />
                  <label htmlFor="task-due_date">Fälligkeitsdatum</label>
                  <input id="task-due_date" type="date" value={due_date} onChange={(event) => setDueDate(event.target.value)} /> <br />
                  <button type="submit">Speichern</button>
                  <button type="button" onClick={() => setShowForm(false)}> Abbrechen </button>
                </form>

              </div>
            </div>
          )}
        </section>



        <section className="task-section" aria-labelledby="task-heading"> {/*Aufgaben Ansicht*/}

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
                  <span className="task-check" aria-hidden="true">{task.completed ? '✓' : 'X'}</span>
                  <div className="task-copy">
                    <h3>{task.title}</h3>
                    <p>{task.description || 'Keine Beschreibung'}</p>
                  </div>
                  <span className={`status-pill ${task.completed ? 'status-done' : 'status-open'}`}>{task.completed ? 'Erledigt' : 'Offen'}</span>
                  <span className="due-date">{formatDueDate(task.due_date)}</span>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => {
                      setEditTaskId(task.id)
                      setTitle(task.title)
                      setPriority(task.priority)
                      setDescription(task.description ?? '')
                      setDueDate(task.due_date ?? '')
                      setStatus(task.completed)
                      setShowForm(true)
                    }}
                  >
                    Bearbeiten
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>




        <section> {/*Aufgaben updaten*/}
        {showForm && (
          <div className="modal-overlay" onClick={() => setShowForm(false)}>
            {/* e.stopPropagation() verhindert, dass ein Klick ins Fenster selbst es schließt */}
              <div className="modal-fenster" onClick={(e) => e.stopPropagation()}>

                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap:'12px'}}></div>

                <form onSubmit={handleUpdate}>
                  <label htmlFor="edit-title">Titel</label>
                  <input
                    id="edit-title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                  /> <br />

                  <label htmlFor="edit-priority">Priorität</label>
                  <input
                    id="edit-priority"
                    type="number"
                    value={priority}
                    onChange={(event) => setPriority(Number(event.target.value))}
                  /> <br />

                  <label htmlFor="edit-description">Beschreibung</label>
                  <input
                    id="edit-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  /> <br />

                  <label htmlFor="edit-due-date">Fälligkeitsdatum</label>
                  <input
                    id="edit-due-date"
                    type="date"
                    value={due_date}
                    onChange={(event) => setDueDate(event.target.value)}
                  /> <br />

                  <label htmlFor="edit-status">Erledigt?</label>
                  <select
                    id="edit-status"
                    value={status ? 'ja' : 'nein'}
                    onChange={(event) => setStatus(event.target.value === 'ja')}
                  >
                    <option value="nein">Nein</option>
                    <option value="ja">Ja</option>
                  </select>
                  <br />

                  <button type="submit">Änderungen speichern</button>
                  <button type="button" onClick={() => setShowForm(false)}>
                    Abbrechen
                  </button>
                </form>
              </div>
            </div>
        )}
        </section>

        <nav> 
           <Link to="/" className="primary-button" type="button" title="Zurück zur Übersicht"><span aria-hidden="true"></span> Übersicht</Link>
        </nav>
       
    </main>
  )
}