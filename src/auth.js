import { requestApi } from './api.js'

export async function submitAuth(action, credentials, signal) {
  const data = await requestApi('/auth/' + action, { method: 'POST', body: credentials, signal })
  if (action === 'login' && (!data.token || !data.user)) {
    throw new Error('La API no devolvió una sesión válida.')
  }
  return data
}

export async function fetchCurrentUser(token, signal) {
  try {
    const { user } = await requestApi('/auth/me', { token, signal })
    if (!user) throw new Error('La API no devolvió un usuario válido.')
    return user
  } catch (error) {
    if ((error.status === 401 || error.status === 403) && !error.code?.startsWith('APP_TOKEN_')) {
      return null
    }
    throw error
  }
}
