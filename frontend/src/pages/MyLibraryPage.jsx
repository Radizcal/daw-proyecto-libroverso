import { useEffect, useState } from 'react'
import { getBooks } from '../services/bookService'
import {
  getMyBooks,
  addBookToLibrary,
  updateMyBook,
  removeMyBook,
} from '../services/userBookService'

const statusLabels = {
  reading: 'Leyendo',
  paused: 'En pausa',
  completed: 'Completado',
}

export default function MyLibraryPage() {
  const [books, setBooks] = useState([])
  const [myBooks, setMyBooks] = useState([])
  const [selectedBook, setSelectedBook] = useState('')
  const [status, setStatus] = useState('reading')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadLibrary = async () => {
    const [catalog, library] = await Promise.all([
      getBooks(),
      getMyBooks(),
    ])

    setBooks(catalog)
    setMyBooks(library)
  }

  useEffect(() => {
    const loadData = async () => {
      try {
        await loadLibrary()
      } catch {
        setError('No se ha podido cargar tu biblioteca.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleAddBook = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedBook) {
      setError('Debes seleccionar un libro.')
      return
    }

    setSaving(true)

    try {
      await addBookToLibrary({
        book_id: Number(selectedBook),
        status,
      })

      await loadLibrary()
      setSelectedBook('')
      setStatus('reading')
      setSuccess('El libro se ha añadido a tu biblioteca.')
        } catch (error) {
      if (error.response?.status === 409) {
        setError('Este libro ya está en tu biblioteca.')
      } else {
        setError(
          error.response?.data?.detail ||
          error.response?.data?.message ||
          'No se ha podido añadir el libro.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (id, newStatus) => {
    setError('')
    setSuccess('')

    try {
      await updateMyBook(id, { status: newStatus })
      await loadLibrary()
      setSuccess('El estado de lectura se ha actualizado.')
    } catch {
      setError('No se ha podido actualizar el estado.')
    }
  }

  const handleRemoveBook = async (id) => {
    setError('')
    setSuccess('')

    try {
      await removeMyBook(id)
      await loadLibrary()
      setSuccess('El libro se ha eliminado de tu biblioteca.')
    } catch {
      setError('No se ha podido eliminar el libro.')
    }
  }

  if (loading) {
    return <p className="page-message">Cargando tu biblioteca...</p>
  }

  return (
    <section className="library-section">
      <h2>Mi biblioteca</h2>
      <p className="library-intro">
        Organiza tus lecturas y sigue el progreso de tu aventura literaria.
      </p>

      <form className="library-form" onSubmit={handleAddBook}>
        <h3>Añadir un libro</h3>

        <label htmlFor="book-select">Selecciona un libro</label>
        <select
          id="book-select"
          value={selectedBook}
          onChange={(event) => setSelectedBook(event.target.value)}
        >
          <option value="">Elige un libro del catálogo</option>
          {books.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title}
            </option>
          ))}
        </select>

        <label htmlFor="book-status">Estado de lectura</label>
        <select
          id="book-status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="reading">Leyendo</option>
          <option value="paused">En pausa</option>
          <option value="completed">Completado</option>
        </select>

        <button type="submit" disabled={saving}>
          {saving ? 'Añadiendo...' : 'Añadir a mi biblioteca'}
        </button>
      </form>

      {error && <p className="error-message" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}

      <div className="library-list">
        {myBooks.length === 0 ? (
          <p>Todavía no tienes libros en tu biblioteca.</p>
        ) : (
          myBooks.map((userBook) => (
            <article className="library-card" key={userBook.id}>
              <h3>{userBook.book.title}</h3>
              <p>Autor: {userBook.book.author}</p>
              <p>{userBook.book.total_pages} páginas</p>

              <label htmlFor={`status-${userBook.id}`}>
                Estado de lectura
              </label>
              <select
                id={`status-${userBook.id}`}
                value={userBook.status}
                onChange={(event) =>
                  handleStatusChange(userBook.id, event.target.value)
                }
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="remove-button"
                onClick={() => handleRemoveBook(userBook.id)}
              >
                Eliminar de mi biblioteca
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
