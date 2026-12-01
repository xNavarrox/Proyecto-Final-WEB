export function todayDate() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return [date.getFullYear(), month, day].join('-')
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value.slice(0, 10) + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function catalogPath(search, category) {
  const query = new URLSearchParams()
  if (search) query.set('search', search)
  if (category) query.set('categoria', category)
  const filters = query.toString()
  return '/books' + (filters ? '?' + filters : '')
}
