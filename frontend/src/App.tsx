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


        

        <footer className="page-footer">Taskflow <span>·</span> Deine Aufgaben, an einem Ort.</footer>
      </main>
    </div>
  )
}

export default App
