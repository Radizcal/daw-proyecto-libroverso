import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Interceptor para detectar sesiones caducadas.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.endsWith('/login')
    ) {
      window.dispatchEvent(new Event('auth:unauthorized'))
    }

    return Promise.reject(error)
  }
)

// Obtener la cookie CSRF antes de iniciar sesión.
export const getCsrfCookie = () => {
  return axios.get(
    `${import.meta.env.VITE_BACKEND_URL}/sanctum/csrf-cookie`,
    {
      withCredentials: true,
    }
  )
}

export default apiClient
