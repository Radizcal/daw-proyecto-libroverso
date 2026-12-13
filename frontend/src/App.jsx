import { useState } from 'react'
import { AuthProvider, useAuth } from './services/AuthContext'
import LoginPage from './pages/LoginPage'
import CatalogPage from './pages/CatalogPage'
import MyLibraryPage from './pages/MyLibraryPage'
import ReadingSessionsPage from './pages/ReadingSessionsPage'
import CharacterPage from './pages/CharacterPage'
import ShopPage from './pages/ShopPage'
import AdminBooksPage from './pages/AdminBooksPage'
import AdminUserBooksPage from './pages/AdminUserBooksPage'
import './App.css'

function AppContent() {
  const { user, loading, signIn, signOut } = useAuth()
  const [activeSection, setActiveSection] = useState('catalog')

  if (loading) {
    return <main className="loading-page"><p>Comprobando sesión...</p></main>
  }

  if (!user) {
    return <LoginPage onLogin={signIn} />
  }

  return (
    <main className="home-page">
      <header className="app-header">
        <h1>Libroverso</h1>
        <button onClick={signOut}>Cerrar sesión</button>
      </header>

      <section className="welcome-section">
        <h2>¡Bienvenido/a, {user.name}!</h2>
        <p>Tu aventura de lectura comienza aquí.</p>
      </section>

      <nav className="section-nav" aria-label="Secciones principales">
        <button
          className={activeSection === 'catalog' ? 'active' : ''}
          onClick={() => setActiveSection('catalog')}
        >
          Catálogo
        </button>

        <button
          className={activeSection === 'library' ? 'active' : ''}
          onClick={() => setActiveSection('library')}
        >
          Mi biblioteca
        </button>

        <button
          className={activeSection === 'sessions' ? 'active' : ''}
          onClick={() => setActiveSection('sessions')}
        >
          Sesiones de lectura
        </button>

        <button
          className={activeSection === 'character' ? 'active' : ''}
          onClick={() => setActiveSection('character')}
        >
          Mi personaje
        </button>

        <button
          className={activeSection === 'shop' ? 'active' : ''}
          onClick={() => setActiveSection('shop')}
        >
          Tienda mágica
        </button>

        {user.role === 'admin' && (
          <>
            <button
              className={activeSection === 'admin' ? 'active' : ''}
              onClick={() => setActiveSection('admin')}
            >
              Administración del catálogo
            </button>

            <button
              className={activeSection === 'admin-user-books' ? 'active' : ''}
              onClick={() => setActiveSection('admin-user-books')}
            >
              Bibliotecas de usuarios
            </button>
          </>
        )}
      </nav>

      {activeSection === 'catalog' && <CatalogPage />}
      {activeSection === 'library' && <MyLibraryPage />}
      {activeSection === 'sessions' && <ReadingSessionsPage />}
      {activeSection === 'character' && <CharacterPage />}
      {activeSection === 'shop' && <ShopPage />}

      {activeSection === 'admin' && user.role === 'admin' && (
        <AdminBooksPage />
      )}

      {activeSection === 'admin-user-books' && user.role === 'admin' && (
        <AdminUserBooksPage />
      )}
    </main>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
