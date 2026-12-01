export class ApiError extends Error {
  constructor(status, data) {
    const validation = Array.isArray(data?.errors) ? data.errors[0]?.mensaje : null
    const message = data?.code === 'APP_TOKEN_MISSING'
      ? 'Falta configurar el token del equipo en el servidor web.'
      : validation || data?.message || 'No se pudo completar la solicitud.'
    super(message)
    this.status = status
    this.code = data?.code
  }
}

export async function requestApi(path, { method = 'GET', body, token, signal } = {}) {
  const timeout = AbortSignal.timeout(60_000)
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = 'Bearer ' + token

  let response
  try {
    response = await fetch('/api' + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch {
    throw new Error('No se pudo conectar con la API. Intenta de nuevo.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, data)
  if (data === null) throw new Error('La API no devolvió datos válidos.')
  return data
}
