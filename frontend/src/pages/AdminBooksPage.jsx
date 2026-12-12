import { useEffect, useState } from 'react'
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
} from '../services/bookService'

export default function AdminBooksPage() {
  const [books, setBooks] = useState([])
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [totalPages, setTotalPages] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadBooks = async () => {
    try {
      setError('')
      const data = await getBooks()
      setBooks(data)
    } catch {
      setError('No se ha podido cargar el catálogo de libros.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  const resetForm = () => {
    setTitle('')
    setAuthor('')
    setTotalPages('')
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    const bookData = {
      title: title.trim(),
      author: author.trim(),
      total_pages: Number(totalPages),
    }

    try {
      if (editingId) {
        await updateBook(editingId, bookData)
        setSuccess('Libro actualizado correctamente.')
      } else {
        await createBook(bookData)
        setSuccess('Libro creado correctamente.')
      }

      resetForm()
      await loadBooks()
    } catch (error) {
      if (error.response?.status === 422) {
        const errors = error.response.data.errors
        const firstError = Object.values(errors || {})[0]
        setError(firstError?.[0] || 'Comprueba los datos del formulario.')
      } else if (error.response?.status === 403) {
        setError('No tienes permiso para realizar esta operación.')
      } else {
        setError('No se ha podido guardar el libro.')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (book) => {
    setEditingId(book.id)
    setTitle(book.title)
    setAuthor(book.author)
    setTotalPages(String(book.total_pages))
    setError('')
    setSuccess('')
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      '¿Seguro que quieres eliminar este libro del catálogo?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteBook(id)
      setBooks((currentBooks) =>
        currentBooks.filter((book) => book.id !== id)
      )
      setSuccess('Libro eliminado correctamente.')

      if (editingId === id) {
        resetForm()
      }
    } catch (error) {
      if (error.response?.status === 403) {
        setError('No tienes permiso para eliminar libros.')
      } else {
        setError('No se ha podido eliminar el libro.')
      }
    }
  }

  if (loading) {
    return <section className="admin-section"><p>Cargando catálogo...</p></section>
  }

  return (
    <section className="admin-section">
      <h2>Administración del catálogo</h2>
      <p>Gestiona los libros disponibles en Libroverso.</p>

      <form className="admin-book-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Editar libro' : 'Añadir un libro'}</h3>

        <label htmlFor="book-title">Título</label>
        <input
          id="book-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
        />

        <label htmlFor="book-author">Autor</label>
        <input
          id="book-author"
          type="text"
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          maxLength={150}
          required
        />

        <label htmlFor="book-pages">Número de páginas</label>
        <input
          id="book-pages"
          type="number"
          value={totalPages}
          onChange={(event) => setTotalPages(event.target.value)}
          min="1"
          step="1"
          required
        />

        {error && <p className="error-message" role="alert">{error}</p>}
        {success && <p className="success-message" role="status">{success}</p>}

        <div className="admin-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? 'Guardando...'
              : editingId
                ? 'Guardar cambios'
                : 'Añadir libro'}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <h3>Libros del catálogo</h3>

      {books.length === 0 ? (
        <p>No hay libros en el catálogo.</p>
      ) : (
        <div className="admin-book-list">
          {books.map((book) => (
            <article className="admin-book-card" key={book.id}>
              <div>
                <h4>{book.title}</h4>
                <p>{book.author}</p>
                <p>{book.total_pages} páginas</p>
              </div>

              <div className="admin-book-actions">
                <button type="button" onClick={() => handleEdit(book)}>
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(book.id)}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
