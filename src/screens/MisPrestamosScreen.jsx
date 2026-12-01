import LibraryFeedback from '../components/LibraryFeedback.jsx'
import { useApiResource } from '../hooks/useApi.js'
import { formatDate } from '../library.js'

export default function MisPrestamosScreen({ request, user }) {
  const loans = useApiResource(request, '/loans/books')
  const history = loans.data?.filter((loan) => loan.userId === user.id)

  return (
    <main className="library-page">
      <h1>Mis préstamos</h1>
      <h2>Historial de préstamos</h2>
      <LibraryFeedback loading={loans.loading} error={loans.error} retry={loans.reload} />
      {!loans.loading && history?.length === 0 && <LibraryFeedback message="Todavía no tienes préstamos." />}
      {history?.length > 0 && (
        <div className="table-scroll">
          <table className="library-table">
            <thead>
              <tr><th>Libro</th><th>Fecha de préstamo</th><th>Fecha límite</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {history.map((loan) => (
                <tr key={loan.loanId}>
                  <td>{loan.libro}</td>
                  <td>{formatDate(loan.fechaPrestamo)}</td>
                  <td>{formatDate(loan.fechaDevolucionEstimada)}</td>
                  <td className={'stock ' + (loan.estatus === 'DEVUELTO' ? 'available' : 'unavailable')}>
                    {loan.estatus}{loan.vencido ? ' · Vencido' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
