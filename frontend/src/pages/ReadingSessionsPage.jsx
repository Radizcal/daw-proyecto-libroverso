import { useEffect, useState } from 'react'
import { getMyBooks } from '../services/userBookService'
import {
  getReadingSessions,
  addReadingSession,
} from '../services/readingSessionService'

export default function ReadingSessionsPage() {
  const [myBooks, setMyBooks] = useState([])
  const [sessions, setSessions] = useState([])
  const [selectedBook, setSelectedBook] = useState('')
  const [pagesRead, setPagesRead] = useState('')
  const [readAt, setReadAt] = useState(
    new Date().toLocaleDateString('en-CA')
  )
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = async () => {
    const [library, readingSessions] = await Promise.all([
      getMyBooks(),
      getReadingSessions(),
    ])

    setMyBooks(library)
    setSessions(readingSessions)
  }

  useEffect(() => {
    const load = async () => {
      try {
        await loadData()
      } catch {
        setError('No se han podido cargar las sesiones de lectura.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedBook || !pagesRead || Number(pagesRead) < 1) {
      setError('Selecciona un libro e indica las páginas leídas.')
      return
    }

    setSaving(true)

    try {
      await addReadingSession({
        user_book_id: Number(selectedBook),
        pages_read: Number(pagesRead),
        read_at: readAt,
      })

      await loadData()
      setPagesRead('')
      setSuccess('¡Tu sesión de lectura se ha registrado correctamente!')
        } catch (error) {
      if (error.response?.status === 409) {
        setError(
          'No puedes registrar más páginas de las que tiene este libro.'
        )
      } else {
        setError(
          error.response?.data?.detail ||
          error.response?.data?.message ||
          'No se ha podido registrar la sesión.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="page-message">Cargando sesiones de lectura...</p>
  }

  return (
    <section className="sessions-section">
      <h2>Mis sesiones de lectura</h2>
      <p className="sessions-intro">
        Cada página cuenta en tu aventura literaria.
      </p>

      <form className="sessions-form" onSubmit={handleSubmit}>
        <h3>Registrar una sesión</h3>

        <label htmlFor="session-book">Libro leído</label>
        <select
          id="session-book"
          value={selectedBook}
          onChange={(event) => setSelectedBook(event.target.value)}
        >
          <option value="">Selecciona un libro de tu biblioteca</option>
          {myBooks.map((userBook) => (
            <option key={userBook.id} value={userBook.id}>
              {userBook.book.title}
            </option>
          ))}
        </select>

        <label htmlFor="pages-read">Páginas leídas</label>
        <input
          id="pages-read"
          type="number"
          min="1"
          step="1"
          value={pagesRead}
          onChange={(event) => setPagesRead(event.target.value)}
          placeholder="Ej. 25"
        />

        <label htmlFor="read-at">Fecha de lectura</label>
        <input
          id="read-at"
          type="date"
          value={readAt}
          onChange={(event) => setReadAt(event.target.value)}
          required
        />

        <button type="submit" disabled={saving || myBooks.length === 0}>
          {saving ? 'Registrando...' : 'Registrar lectura'}
        </button>

        {myBooks.length === 0 && (
          <p>Añade primero un libro a tu biblioteca.</p>
        )}
      </form>

      {error && <p className="error-message" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}

      <div className="sessions-list">
        <h3>Historial de lectura</h3>

        {sessions.length === 0 ? (
          <p>Todavía no has registrado ninguna sesión.</p>
        ) : (
          sessions.map((session) => (
            <article className="session-card" key={session.id}>
              <h4>{session.user_book.book.title}</h4>
              <p>{session.pages_read} páginas leídas</p>
              <p>
                {new Date(session.read_at).toLocaleDateString('es-ES')}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
