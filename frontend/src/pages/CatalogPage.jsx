import { useEffect, useState } from 'react'
import { getBooks } from '../services/bookService'

export default function CatalogPage() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadBooks = async () => {
      try {
        const data = await getBooks()
        setBooks(data)
      } catch {
        setError('No se ha podido cargar el catálogo de libros.')
      } finally {
        setLoading(false)
      }
    }

    loadBooks()
  }, [])

  if (loading) {
    return <p className="page-message">Cargando libros...</p>
  }

  if (error) {
    return <p className="error-message">{error}</p>
  }

  return (
    <section className="catalog-section">
      <h2>Catálogo de libros</h2>

      {books.length === 0 ? (
        <p>No hay libros disponibles.</p>
      ) : (
        <div className="book-list">
          {books.map((book) => (
            <article className="book-card" key={book.id}>
              <h3>{book.title}</h3>
              <p>Autor: {book.author}</p>
              <p>{book.total_pages} páginas</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
