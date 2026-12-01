import { useCallback, useEffect, useState } from 'react'
import { requestApi } from '../api.js'
import { fetchCurrentUser } from '../auth.js'
import AdministradorScreen from '../screens/AdministradorScreen.jsx'
import CatalogoScreen from '../screens/CatalogoScreen.jsx'
import CreateAccountScreen from '../screens/CreateAccountScreen.jsx'
import LoginScreen from '../screens/LoginScreen.jsx'
import MisPrestamosScreen from '../screens/MisPrestamosScreen.jsx'
import SolicitarPrestamoScreen from '../screens/SolicitarPrestamoScreen.jsx'
import '../auth.css'
import '../library.css'

const SESSION_TOKEN_KEY = 'biblioteca-utr:session-token'
const catalogPath = '/catalogo'
const adminPath = '/administrador'
const screens = [
  { path: catalogPath, adminCanOpen: false, filePath: '/CatalogoScreen', title: 'Catálogo', Component: CatalogoScreen },
  { path: '/solicitar-prestamo', adminCanOpen: false, filePath: '/SolicitarPrestamoScreen', title: 'Solicitar préstamo', Component: SolicitarPrestamoScreen },
  { path: '/mis-prestamos', filePath: '/MisPrestamosScreen', title: 'Mis préstamos', Component: MisPrestamosScreen },
  { path: adminPath, filePath: '/AdministradorScreen', title: 'Administrador', Component: AdministradorScreen, admin: true },
]

function getInitialPath() {
  const { pathname, hash } = window.location
  const path = pathname.replace(/\/+$/, '') || '/'
  const previousPath = path === '/' && hash ? '/' + hash.slice(1) : path
  if (previousPath === '/login' || previousPath === '/registro') return previousPath

  const filePath = path.replace(/\.jsx?$/, '')
  return screens.find((entry) => entry.path === previousPath || entry.filePath === filePath)?.path ?? '/'
}

function getSavedToken() {
  try {
    return localStorage.getItem(SESSION_TOKEN_KEY)
  } catch {
    return null
  }
}

function saveToken(token) {
  try {
    if (token) localStorage.setItem(SESSION_TOKEN_KEY, token)
    else localStorage.removeItem(SESSION_TOKEN_KEY)
  } catch {
    // El acceso sigue disponible si el navegador bloquea el almacenamiento.
  }
}

function LibraryHeader({ screen, user, onLogout }) {
  const isAdmin = user.rol === 'ADMIN'
  const isAdminPage = screen.admin && isAdmin
  return (
    <header className="library-header">
      <a className="library-brand" href={isAdmin ? adminPath : catalogPath}>
        Biblioteca UTR{isAdminPage ? ' — Administrador' : ''}
      </a>
      <nav aria-label="Biblioteca UTR">
        {!isAdmin && (
          <a href={catalogPath} aria-current={screen.path === catalogPath ? 'page' : undefined}>Inicio</a>
        )}
        <a href="/mis-prestamos" aria-current={screen.path === '/mis-prestamos' ? 'page' : undefined}>Mis préstamos</a>
        {isAdmin && (
          <a href="/administrador" aria-current={screen.admin ? 'page' : undefined}>Administrador</a>
        )}
        <button type="button" onClick={onLogout}>Cerrar sesión</button>
      </nav>
    </header>
  )
}

export default function AppNavigator() {
  const [path] = useState(getInitialPath)
  const [savedToken] = useState(getSavedToken)
  const [session, setSession] = useState(null)
  const [restoring, setRestoring] = useState(Boolean(savedToken))
  const [authError, setAuthError] = useState('')
  const isRegister = path === '/registro'
  const requestedScreen = screens.find((entry) => entry.path === path)
  const isAdmin = session?.user.rol === 'ADMIN'
  const defaultScreen = screens.find((entry) => entry.path === (isAdmin ? adminPath : catalogPath))
  const screen = isAdmin && requestedScreen?.adminCanOpen === false
    ? defaultScreen
    : requestedScreen ?? defaultScreen
  const authTitle = isRegister ? 'Crear cuenta' : 'Iniciar sesión'
  const pageTitle = session ? screen.title : authTitle
  const token = session?.token

  useEffect(() => {
    const { pathname, search, hash } = window.location
    const target = session ? screen.path : path
    const query = session && requestedScreen !== screen ? '' : search
    if (pathname !== target || search !== query || hash) {
      window.history.replaceState(window.history.state, '', target + query)
    }
    document.title = pageTitle + ' | Biblioteca UTR'
  }, [path, pageTitle, requestedScreen, screen, session])

  useEffect(() => {
    if (!savedToken) return

    const controller = new AbortController()
    async function restoreSession() {
      try {
        const user = await fetchCurrentUser(savedToken, controller.signal)
        if (controller.signal.aborted) return

        if (user) {
          setSession({ token: savedToken, user })
        } else {
          saveToken(null)
          setAuthError('Tu sesión terminó. Vuelve a iniciar sesión.')
        }
      } catch (error) {
        if (!controller.signal.aborted) setAuthError(error.message)
      } finally {
        if (!controller.signal.aborted) setRestoring(false)
      }
    }

    restoreSession()
    return () => controller.abort()
  }, [savedToken])

  const request = useCallback(async (apiPath, options) => {
    try {
      return await requestApi(apiPath, { ...options, token })
    } catch (error) {
      if (!options?.signal?.aborted && error.status === 401 && !error.code?.startsWith('APP_TOKEN_')) {
        saveToken(null)
        setSession(null)
        setAuthError('Tu sesión terminó. Vuelve a iniciar sesión.')
      }
      throw error
    }
  }, [token])

  function handleLogin(newSession) {
    saveToken(newSession.token)
    setAuthError('')
    setSession(newSession)
  }

  function handleLogout() {
    saveToken(null)
    window.location.replace('/login')
  }

  if (session) {
    const { Component } = screen
    const forbidden = screen.admin && session.user.rol !== 'ADMIN'

    return (
      <>
        <LibraryHeader screen={screen} user={session.user} onLogout={handleLogout} />
        {forbidden ? (
          <main className="library-page">
            <h1>Acceso restringido</h1>
            <p role="alert">403 · Esta pantalla requiere una cuenta de administrador.</p>
            <a className="library-button" href="/catalogo">Volver al catálogo</a>
          </main>
        ) : (
          <Component request={request} user={session.user} />
        )}
      </>
    )
  }

  return (
    <>
      <header className="top-bar">Biblioteca UTR</header>
      <main className={isRegister ? 'auth-main register' : 'auth-main'}>
        <section className="auth-card" aria-labelledby="auth-title">
          <h1 id="auth-title">{authTitle}</h1>
          {authError && <p className="feedback error" role="alert">{authError}</p>}
          {restoring ? (
            <p className="auth-content" role="status">Verificando tu sesión…</p>
          ) : isRegister ? (
            <CreateAccountScreen />
          ) : (
            <LoginScreen onLogin={handleLogin} />
          )}
        </section>
      </main>
    </>
  )
}
