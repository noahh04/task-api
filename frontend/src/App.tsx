import { use, useEffect, useState } from 'react'
import type { Task } from './types'
import './App.css'
import { Link } from 'react-router'



const API_URL = `${import.meta.env.VITE_API_BASE_URL ?? '/api'}/tasks/?limit=100`

function formatDueDate(value: string | null) {
  if (!value) return 'Kein Fälligkeitsdatum'

  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}



function App() {

  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const[title, setTitle] = useState('')
  const[priority, setPriority] = useState(1)
  const[description, setDescription] = useState('')
  const[due_date, setDueDate] = useState('')



  useEffect(() => {
    const controller = new AbortController()

    async function loadTasks() {
      try {
        const response = await fetch(API_URL, { signal: controller.signal })
        if (!response.ok) {
          throw new Error(`Der Server hat mit Status ${response.status} geantwortet.`)
        }

        const data: Task[] = await response.json()
        setTasks(data.sort((first, second) => first.priority - second.priority))
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.name === 'AbortError') return
        setError('Die Aufgaben konnten nicht geladen werden. Läuft die FastAPI unter 127.0.0.1:8000?')
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadTasks()
    return () => controller.abort()
  }, [])

  const openCount = tasks.filter((task) => !task.completed).length
  const completedCount = tasks.length - openCount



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



  return (
    <div className="app-shell">



      <aside className="sidebar">
        <a className="brand" href="#start" aria-label="Taskflow Startseite">
          <span className="brand-mark" aria-hidden="true">✓</span>
          <span>taskflow</span>
        </a>

        <p className="nav-label">MENÜ</p>
        <nav aria-label="Hauptnavigation">
          <Link to="/" className="nav-link active"><span aria-hidden="true">▦</span> Übersicht</Link>
          <Link to="/aufgaben" className="nav-link active"><span aria-hidden="true">☷</span> Meine Aufgaben</Link>
        </nav>

        <div className="sidebar-note">
          <span className="note-icon" aria-hidden="true">✦</span>
          <p>Keep working</p>
        </div>
        <div className="profile"><span className="avatar">T</span><span>Mein Bereich<br /><small>Persönlicher Bereich</small></span></div>
      </aside>





      <main className="main-content" id="start">
        <header className="topbar">
          <span className="breadcrumb">Workspace <span aria-hidden="true">/</span> Aufgaben</span>
          <span className="today-label">DEIN TASK-MANAGER</span>
        </header>



        <section className="page-heading" id="aufgaben">
          <div>
            <p className="eyebrow">Hi! 👋</p>
            <h1>Meine Aufgaben</h1>
            <p className="subtitle">Ein klarer Kopf beginnt mit einem guten Überblick.</p>
          </div>
          <button className="primary-button" type="button" title="Junge überleg nicht so viel klick einfach" onClick={() => setShowForm(true)}>
            <span aria-hidden="true">＋</span> Neue Aufgabe
          </button>
        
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



        <section className="summary-grid" aria-label="Aufgabenübersicht">
          <article className="summary-card">
            <span className="summary-icon open-icon" aria-hidden="true">◷</span>
            <div><p>Offen</p><strong>{isLoading ? '–' : openCount}</strong></div>
            <span className="card-caption">Aufgaben</span>
          </article>
          <article className="summary-card">
            <span className="summary-icon done-icon" aria-hidden="true">✓</span>
            <div><p>Erledigt</p><strong>{isLoading ? '–' : completedCount}</strong></div>
            <span className="card-caption">Aufgaben</span>
          </article>
          <article className="summary-card quote-card">
            <span className="summary-icon focus-icon" aria-hidden="true">✦</span>
            <div><p>Dein Fokus</p><strong>Eine Sache nach der anderen.</strong></div>
          </article>
        </section>




        <section className="task-section" aria-labelledby="task-heading">
          <div className="section-heading">
            <div><h2 id="task-heading">Deine Liste</h2><p>Nach Priorität sortiert</p></div>
            <span className="task-count">{isLoading ? 'Lade Aufgaben …' : `${tasks.length} ${tasks.length === 1 ? 'Aufgabe' : 'Aufgaben'}`}</span>
          </div>

          {isLoading && <div className="state-panel"><span className="spinner" /> Aufgaben werden geladen …</div>}
          {!isLoading && error && <div className="state-panel error-panel" role="alert">{error}</div>}
          {!isLoading && !error && tasks.length === 0 && (
            <div className="state-panel empty-panel"><span className="empty-icon">☷</span><strong>Hier ist noch Platz für deine erste Aufgabe.</strong><span>Deine Aufgaben erscheinen hier, sobald du sie über die API angelegt hast.</span></div>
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


        

        <footer className="page-footer">Taskflow <span>·</span> Deine Aufgaben, an einem Ort.</footer>
      </main>
    </div>
  )
}

export default App
