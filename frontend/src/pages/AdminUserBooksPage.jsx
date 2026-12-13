import { useEffect, useState } from 'react'
import {
  getAllUserBooks,
  updateUserBookStatus,
} from '../services/adminUserBookService'

const statusLabels = {
  reading: 'Leyendo',
  paused: 'Pausado',
  completed: 'Completado',
}

const formatDate = (date) => {
  if (!date) return 'No indicada'

  return new Date(date).toLocaleDateString('es-ES')
}

export default function AdminUserBooksPage() {
  const [userBooks, setUserBooks] = useState([])
  const [draftStatuses, setDraftStatuses] = useState({})
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadUserBooks = async () => {
    try {
      setError('')
      const data = await getAllUserBooks()
      setUserBooks(data)
    } catch {
      setError('No se han podido cargar las bibliotecas de los usuarios.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUserBooks()
  }, [])

  const handleStatusChange = (id, status) => {
    setDraftStatuses((current) => ({
      ...current,
      [id]: status,
    }))
    setSuccess('')
    setError('')
  }

  const handleSaveStatus = async (userBook) => {
    const newStatus = draftStatuses[userBook.id]

    if (!newStatus || newStatus === userBook.status) return

    setSavingId(userBook.id)
    setError('')
    setSuccess('')

    try {
      const updatedUserBook = await updateUserBookStatus(
        userBook.id,
        newStatus
      )

      setUserBooks((current) =>
        current.map((item) =>
          item.id === userBook.id ? updatedUserBook : item
        )
      )

      setDraftStatuses((current) => {
        const updated = { ...current }
        delete updated[userBook.id]
        return updated
      })

      setSuccess('Estado de lectura actualizado correctamente.')
    } catch (error) {
      if (error.response?.status === 403) {
        setError('No tienes permiso para modificar esta relación.')
      } else if (error.response?.status === 422) {
        setError('El estado seleccionado no es válido.')
      } else {
        setError('No se ha podido actualizar el estado de lectura.')
      }
    } finally {
      setSavingId(null)
    }
  }

  if (loading) {
    return (
      <section className="admin-section">
        <p role="status">Cargando bibliotecas de usuarios...</p>
      </section>
    )
  }

  return (
    <section className="admin-section">
      <h2>Bibliotecas de usuarios</h2>
      <p>
        Consulta las relaciones entre usuarios y libros y administra
        sus estados de lectura.
      </p>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="success-message" role="status">
          {success}
        </p>
      )}

      <h3>Relaciones usuario-libro</h3>

      {userBooks.length === 0 ? (
        <p>No hay libros en las bibliotecas de los usuarios.</p>
      ) : (
        <div className="admin-user-book-list">
          {userBooks.map((userBook) => {
            const selectedStatus =
              draftStatuses[userBook.id] ?? userBook.status

            const isSaving = savingId === userBook.id

            return (
              <article
                className="admin-user-book-card"
                key={userBook.id}
              >
                <div className="admin-user-book-info">
                  <h4>{userBook.book?.title ?? 'Libro no disponible'}</h4>

                  <p>
                    <strong>Autor:</strong>{' '}
                    {userBook.book?.author ?? 'No disponible'}
                  </p>

                  <p>
                    <strong>Usuario:</strong>{' '}
                    {userBook.user?.name ?? 'Usuario no disponible'}
                  </p>

                  <p>
                    <strong>Correo:</strong>{' '}
                    {userBook.user?.email ?? 'No disponible'}
                  </p>

                  <p>
                    <strong>Inicio:</strong>{' '}
                    {formatDate(userBook.started_at)}
                  </p>

                  <p>
                    <strong>Finalización:</strong>{' '}
                    {formatDate(userBook.completed_at)}
                  </p>
                </div>

                <div className="admin-user-book-controls">
                  <label htmlFor={`status-${userBook.id}`}>
                    Estado de lectura
                  </label>

                  <select
                    id={`status-${userBook.id}`}
                    value={selectedStatus}
                    onChange={(event) =>
                      handleStatusChange(userBook.id, event.target.value)
                    }
                    disabled={isSaving}
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleSaveStatus(userBook)}
                    disabled={
                      isSaving || selectedStatus === userBook.status
                    }
                  >
                    {isSaving ? 'Guardando...' : 'Guardar estado'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
