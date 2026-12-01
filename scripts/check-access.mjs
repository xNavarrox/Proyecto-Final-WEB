import assert from 'node:assert/strict'

const accounts = [
  {
    role: 'USER',
    prefix: 'BIBLIOTECA_USER',
  },
  {
    role: 'ADMIN',
    prefix: 'BIBLIOTECA_ADMIN',
  },
].map(({ role, prefix }) => {
  const email = process.env[prefix + '_EMAIL']
  const password = process.env[prefix + '_PASSWORD']
  if (!email || !password) throw new Error('Configura ' + prefix + '_EMAIL y ' + prefix + '_PASSWORD.')
  return { role, email, password }
})

async function request(base, path, { token, body } = {}) {
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  return fetch(new URL('/api' + path, base), {
    method: body ? 'POST' : 'GET',
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  })
}

async function signIn(base, { role, email, password }) {
  const response = await request(base, '/auth/login', { body: { email, password } })
  assert.equal(response.status, 200, 'Inicio de sesión de ' + role)
  const data = await response.json()
  assert.ok(data.token, 'La API debe devolver un JWT')
  assert.equal(data.user?.rol, role, 'Rol de la cuenta de prueba')
  return data.token
}

const servers = process.argv.length > 2 ? process.argv.slice(2) : ['http://localhost:5173']

for (const base of servers) {
  const [user, admin] = await Promise.all(accounts.map((account) => signIn(base, account)))
  const [unauthorized, invalid, forbidden, allowed, catalog] = await Promise.all([
    request(base, '/books'),
    request(base, '/books', { token: 'invalid-session' }),
    request(base, '/users', { token: user }),
    request(base, '/users', { token: admin }),
    request(base, '/books', { token: user }),
  ])

  assert.equal(unauthorized.status, 401, 'Catálogo sin sesión')
  assert.equal(invalid.status, 401, 'Catálogo con JWT inválido')
  assert.equal(forbidden.status, 403, 'Lista de usuarios con sesión USER')
  assert.equal(allowed.status, 200, 'Lista de usuarios con sesión ADMIN')
  assert.equal(catalog.status, 200, 'Catálogo con sesión USER')
  console.log(base + ' · sin sesión 401 · JWT inválido 401 · USER 403 · ADMIN 200 · catálogo 200')
}
