import apiClient, { getCsrfCookie } from './apiClient'

// Iniciar sesión.
export const login = async (credentials) => {
  await getCsrfCookie()

  const response = await apiClient.post('/login', credentials)

  return response.data.user
}

// Consultar el usuario autenticado.
export const getCurrentUser = async () => {
  const response = await apiClient.get('/user')

  return response.data.user
}

// Cerrar sesión.
export const logout = async () => {
  await apiClient.post('/logout')
}
