import apiClient from './apiClient'

// Consultar el historial de sesiones de lectura.
export const getReadingSessions = async () => {
  const response = await apiClient.get('/reading-sessions')

  return response.data
}

// Registrar una sesión de lectura.
export const addReadingSession = async (data) => {
  const response = await apiClient.post('/reading-sessions', data)

  return response.data
}
