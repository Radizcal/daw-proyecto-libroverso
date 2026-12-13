import apiClient from './apiClient'

// Obtener todas las relaciones entre usuarios y libros.
export const getAllUserBooks = async () => {
  const response = await apiClient.get('/admin/user-books')

  return response.data
}

// Actualizar el estado de una relación usuario-libro.
export const updateUserBookStatus = async (id, status) => {
  const response = await apiClient.patch(
    `/admin/user-books/${id}/status`,
    { status }
  )

  return response.data
}