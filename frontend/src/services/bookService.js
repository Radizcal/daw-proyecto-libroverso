import apiClient from './apiClient'

// Obtener todos los libros del catálogo.
export const getBooks = async () => {
  const response = await apiClient.get('/books')

  return response.data
}

// Crear un libro.
export const createBook = async (bookData) => {
  const response = await apiClient.post('/books', bookData)

  return response.data
}

// Actualizar un libro.
export const updateBook = async (id, bookData) => {
  const response = await apiClient.put(`/books/${id}`, bookData)

  return response.data
}

// Eliminar un libro.
export const deleteBook = async (id) => {
  await apiClient.delete(`/books/${id}`)
}
