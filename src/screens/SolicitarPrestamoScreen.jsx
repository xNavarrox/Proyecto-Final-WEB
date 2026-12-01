import LibraryFeedback from '../components/LibraryFeedback.jsx'
import { useApiAction, useApiResource } from '../hooks/useApi.js'
import { todayDate } from '../library.js'

export default function SolicitarPrestamoScreen({ request }) {
  const id = Number(new URLSearchParams(window.location.search).get('libro'))
  const book = useApiResource(request, Number.isSafeInteger(id) && id > 0 ? '/books/' + id : null)
  const action = useApiAction(request)
  const earliestDate = todayDate()
  const available = book.data?.stockDisponible > 0

  function confirmLoan(event) {
    event.preventDefault()
    const dueDate = new FormData(event.currentTarget).get('fechaDevolucionEstimada')
    if (!available || !dueDate || dueDate < todayDate()) return
    action.run('/loans/books', {
      method: 'POST',
      body: { bookId: id, fechaDevolucionEstimada: dueDate },
    }, () => {
      window.location.assign('/mis-prestamos')
    })
  }

  return (
    <main className="loan-page">
      <section className="loan-panel" aria-labelledby="loan-title">
        <h1 id="loan-title">Solicitar préstamo</h1>
        <LibraryFeedback loading={book.loading} error={book.error} retry={book.reload} />
        {!book.data && !book.loading && !book.error && (
          <p>Elige un libro disponible en el catálogo para solicitarlo.</p>
        )}
        {book.data && (
          <form onSubmit={confirmLoan}>
            <h2>{book.data.titulo}</h2>
            <p className="muted-text">Autor: {book.data.autor}</p>
            <label className="library-field loan-date">
              Fecha estimada de devolución
              <input
                type="date"
                name="fechaDevolucionEstimada"
                min={earliestDate}
                disabled={action.pending}
                required
              />
            </label>
            {!available && <LibraryFeedback error="Este libro ya no tiene ejemplares disponibles." />}
            <LibraryFeedback error={action.error} />
            <div className="loan-actions">
              <a className="library-button secondary" href="/catalogo">Cancelar</a>
              <button className="library-button" type="submit" disabled={!available || action.pending}>
                {action.pending ? 'Confirmando…' : 'Confirmar'}
              </button>
            </div>
          </form>
        )}
        {!book.data && <a className="library-button secondary" href="/catalogo">Ir al catálogo</a>}
      </section>
    </main>
  )
}
