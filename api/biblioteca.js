import { libraryRoutes } from '../server/libraryRoutes.js'

const defaultOrigin = 'https://proyecto-idgs9-v1.onrender.com'

function error(status, code, message, headers) {
  return Response.json({ code, message }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  })
}

export default {
  async fetch(request) {
    const url = new URL(request.url)
    const rewrittenPath = url.searchParams.get('__biblioteca_path')
    const path = url.pathname === '/api/biblioteca' && rewrittenPath
      ? '/api/' + rewrittenPath
      : url.pathname
    url.searchParams.delete('__biblioteca_path')

    const route = libraryRoutes.find(([pattern]) => pattern.test(path))
    if (!route) return error(404, 'NOT_FOUND', 'Ruta no disponible.')

    const method = request.method
    if (!route[1].includes(method)) {
      return error(405, 'METHOD_NOT_ALLOWED', 'Método no permitido.', { Allow: route[1].join(', ') })
    }

    const teamToken = process.env.API_TOKEN?.trim()
    if (!teamToken) return error(503, 'APP_TOKEN_MISSING', 'Falta configurar el token del equipo.')

    const headers = new Headers({ Accept: 'application/json', 'x-api-token': teamToken })
    const authorization = request.headers.get('authorization')
    if (authorization) headers.set('Authorization', authorization)

    try {
      const target = new URL(path + url.search, process.env.API_URL || defaultOrigin)
      if (target.protocol !== 'https:') throw new Error('La API debe usar HTTPS.')
      const body = method === 'GET' ? undefined : await request.text()
      if (body !== undefined) headers.set('Content-Type', 'application/json')
      const upstream = await fetch(target, {
        method,
        headers,
        body,
        redirect: 'manual',
        signal: AbortSignal.timeout(50_000),
      })

      if (upstream.status >= 300 && upstream.status < 400) {
        return error(502, 'API_UNAVAILABLE', 'La API devolvió una redirección inesperada.')
      }

      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          'Content-Type': upstream.headers.get('content-type') || 'application/json',
          'Cache-Control': 'no-store',
        },
      })
    } catch {
      return error(502, 'API_UNAVAILABLE', 'No se pudo conectar con la API de Biblioteca UTR.')
    }
  },
}
