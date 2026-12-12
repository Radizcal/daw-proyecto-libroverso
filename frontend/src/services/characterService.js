import apiClient from './apiClient'

// Obtener los datos del personaje del usuario.
export const getCharacter = async () => {
  const response = await apiClient.get('/character')

  return response.data
}
