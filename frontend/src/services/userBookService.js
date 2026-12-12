import apiClient from './apiClient'

// Consultar los libros de mi biblioteca.
export const getMyBooks = async () => {
  const response = await apiClient.get('/my-books')

  return response.data
}

// Añadir un libro a mi biblioteca.
export const addBookToLibrary = async (data) => {
  const response = await apiClient.post('/my-books', data)

  return response.data
}

// Actualizar un libro de mi biblioteca.
export const updateMyBook = async (id, data) => {
  const response = await apiClient.put(`/my-books/${id}`, data)

  return response.data
}

// Eliminar un libro de mi biblioteca.
export const removeMyBook = async (id) => {
  await apiClient.delete(`/my-books/${id}`)
}
