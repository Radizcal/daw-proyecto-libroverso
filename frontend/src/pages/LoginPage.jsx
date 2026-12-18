import { useState } from 'react'

export default function LoginPage({ onLogin }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await onLogin({ login, password })
    } catch (error) {
      let message = 'No se ha podido iniciar sesión. Comprueba tus datos.'

      if (error.response?.status === 401) {
        message = 'El correo electrónico o nombre de usuario, o la contraseña, no son correctos.'
      } else {
        message =
          error.response?.data?.detail ||
          error.response?.data?.message ||
          message
      }

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <h1>Libroverso</h1>
        <p>Tu aventura de lectura comienza aquí.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login">Correo electrónico o nombre de usuario</label>
          <input
            id="login"
            type="text"
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            required
            autoComplete="username"
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
          />

          {error && <p className="error-message" role="alert">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </main>
  )
}
