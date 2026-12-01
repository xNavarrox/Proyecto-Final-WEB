import { useState } from 'react'
import LibraryFeedback from '../components/LibraryFeedback.jsx'
import { useApiAction, useApiResource } from '../hooks/useApi.js'
import { formatDate } from '../library.js'

function BookForm({ book, action, disabled, onSaved }) {
  function saveBook(event) {
    event.preventDefault()
    if (disabled || action.pending) return

    const form = event.currentTarget
    const values = new FormData(form)
    const body = {
      isbn: values.get('isbn').trim(),
      titulo: values.get('titulo').trim(),
      autor: values.get('autor').trim(),
      categoria: values.get('categoria').trim(),
      stockTotal: Number(values.get('stockTotal')),
    }

    if (book && Object.entries(body).every(([field, value]) => value === book[field])) {
      action.feedback('No hay cambios que guardar.')
      return
    }

    action.run(book ? '/books/' + book.id : '/books', { method: book ? 'PUT' : 'POST', body }, (result) => {
      if (!book) form.reset()
      onSaved(book ? result.book : result)
      return book ? 'Libro actualizado.' : 'Libro agregado.'
    })
  }

  return (
    <form onSubmit={saveBook} aria-busy={action.pending}>
      <fieldset className="admin-book-form" disabled={disabled || action.pending}>
        <label className="library-field">ISBN<input name="isbn" required defaultValue={book?.isbn} placeholder="978-…" /></label>
        <label className="library-field">Título<input name="titulo" required defaultValue={book?.titulo} placeholder="Nombre del libro" /></label>
        <label className="library-field">Autor<input name="autor" required defaultValue={book?.autor} placeholder="Autor" /></label>
        <label className="library-field">Categoría<input name="categoria" required defaultValue={book?.categoria} placeholder="Categoría" /></label>
        <label className="library-field stock-input">
          Stock
          <input name="stockTotal" type="number" min="0" step="1" required defaultValue={book?.stockTotal ?? 0} />
        </label>
        <button className="library-button" type="submit">
          {action.pending ? 'Guardando…' : 'Guardar'}
        </button>
      </fieldset>
      <LibraryFeedback error={action.error} message={action.message} />
    </form>
  )
}

function BookEditor({ request, books }) {
  const [id, setId] = useState('')
  const book = books.data?.find((item) => String(item.id) === id)
  const action = useApiAction(request)

  function selectBook(event) {
    action.feedback()
    setId(event.target.value)
  }

  function updateBook(saved) {
    if (!saved?.id) {
      books.reload()
      return
    }

    books.updateData((items) => items.some((item) => item.id === saved.id)
      ? items.map((item) => item.id === saved.id ? { ...item, ...saved } : item)
      : [...items, saved])
  }

  return (
    <section className="admin-panel">
      <h2>Agregar / editar libro</h2>
      <label className="library-field admin-book-picker">
        Libro
        <select aria-label="Libro" value={id} onChange={selectBook} disabled={action.pending}>
          <option value="">Agregar libro</option>
          {books.data?.map((item) => <option key={item.id} value={item.id}>{item.titulo}</option>)}
        </select>
      </label>
      <LibraryFeedback loading={books.loading} error={books.error} retry={books.reload} />
      <BookForm
        key={book?.id ?? 'new'}
        book={book}
        action={action}
        disabled={books.loading || !books.data}
        onSaved={updateBook}
      />
    </section>
  )
}

function LoanReturns({ request, loans }) {
  const [selected, setSelected] = useState(null)
  const currentLoan = loans.data?.find((loan) => loan.loanId === selected)
  const action = useApiAction(request)

  function registerReturn(event) {
    event.preventDefault()
    if (!currentLoan) return
    const form = event.currentTarget
    const observations = new FormData(form).get('observaciones').trim()

    action.run('/loans/books/' + currentLoan.loanId + '/return', {
      method: 'PATCH',
      body: observations ? { observaciones: observations } : {},
    }, () => {
      form.reset()
      setSelected(null)
      loans.reload()
      return 'Devolución registrada.'
    })
  }

  return (
    <section className="admin-panel">
      <h2>Préstamos activos</h2>
      <LibraryFeedback loading={loans.loading} error={loans.error} retry={loans.reload} />
      {!loans.loading && loans.data?.length === 0 && <LibraryFeedback message="No hay préstamos activos." />}
      <form className="return-form" onSubmit={registerReturn}>
        {loans.data?.length > 0 && (
          <div className="table-scroll">
            <table className="library-table">
              <thead><tr><th>Seleccionar</th><th>Usuario</th><th>Libro</th><th>Fecha límite</th><th>Observaciones</th></tr></thead>
              <tbody>
                {loans.data.map((loan) => (
                  <tr key={loan.loanId}>
                    <td><input
                      type="radio"
                      name="prestamo"
                      aria-label={'Préstamo de ' + loan.usuario + ': ' + loan.libro}
                      checked={selected === loan.loanId}
                      disabled={action.pending}
                      onChange={() => setSelected(loan.loanId)}
                    /></td>
                    <td>{loan.usuario}</td><td>{loan.libro}</td>
                    <td>{formatDate(loan.fechaDevolucionEstimada)}</td>
                    <td>{loan.observaciones || 'Sin observaciones'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <label className="library-field">
          Observaciones
          <input name="observaciones" placeholder="Escribir observación" disabled={!currentLoan || action.pending} />
        </label>
        <button className="library-button" type="submit" disabled={!currentLoan || action.pending}>
          {action.pending ? 'Registrando…' : 'Registrar devolución'}
        </button>
        <LibraryFeedback error={action.error} message={action.message} />
      </form>
    </section>
  )
}

function UsersPanel({ request, user }) {
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState(null)
  const users = useApiResource(request, '/users' + (search ? '?search=' + encodeURIComponent(search) : ''))
  const action = useApiAction(request)

  function searchUsers(event) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('busqueda').trim()
    setDraft(null)
    if (value === search) users.reload()
    else setSearch(value)
  }

  function updateUser(updated) {
    if (!updated?.id) {
      users.reload()
      return
    }
    users.updateData((items) => items.map((item) => item.id === updated.id ? { ...item, ...updated } : item))
  }

  function saveRole() {
    if (!draft || draft.id === user.id) return
    action.run('/users/' + draft.id + '/role', { method: 'PATCH', body: { rol: draft.role } }, (result) => {
      setDraft(null)
      updateUser(result.user)
      return 'Rol actualizado.'
    })
  }

  function changeStatus(item) {
    if (item.id === user.id) return
    const active = !item.activo

    action.run('/users/' + item.id + '/status', { method: 'PATCH', body: { activo: active } }, (result) => {
      updateUser(result.user)
      return active ? 'Usuario reactivado.' : 'Usuario dado de baja.'
    })
  }

  return (
    <section className="admin-panel users-panel">
      <h2>Usuarios</h2>
      <form className="users-search" onSubmit={searchUsers}>
        <label className="library-field">Buscar usuario<input name="busqueda" type="search" placeholder="Nombre o matrícula" /></label>
        <button className="library-button secondary" type="submit" disabled={action.pending}>Buscar</button>
      </form>
      <LibraryFeedback loading={users.loading} error={users.error} retry={users.reload} />
      <LibraryFeedback error={action.error} message={action.message} />
      {!users.loading && users.data?.length === 0 && <LibraryFeedback message="No encontramos usuarios." />}
      {users.data?.length > 0 && (
        <div className="table-scroll">
          <table className="library-table">
            <thead><tr><th>Nombre</th><th>Matrícula</th><th>Correo</th><th>Estado</th><th>Rol</th><th>Acciones</th></tr></thead>
            <tbody>
              {users.data.map((item) => {
                const role = draft?.id === item.id ? draft.role : item.rol
                const isOwnAccount = item.id === user.id
                return (
                  <tr key={item.id}>
                    <td>{item.nombre}</td><td>{item.matricula}</td><td>{item.email}</td>
                    <td>{item.activo ? 'Activo' : 'Inactivo'}</td>
                    <td>
                      <select
                        aria-label={'Rol de ' + item.nombre.trim()}
                        value={role}
                        disabled={isOwnAccount || action.pending}
                        onChange={(event) => setDraft({ id: item.id, role: event.target.value })}
                      >
                        <option value="USER">USER</option><option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>
                      {!isOwnAccount && (
                        <div className="user-actions">
                          {role !== item.rol && (
                            <button className="library-button secondary" type="button" disabled={action.pending} onClick={saveRole}>
                              Guardar rol
                            </button>
                          )}
                          <button
                            className="library-button secondary"
                            type="button"
                            disabled={action.pending || users.loading}
                            aria-label={(item.activo ? 'Dar de baja a ' : 'Reactivar a ') + item.nombre.trim()}
                            onClick={() => changeStatus(item)}
                          >
                            {item.activo ? 'Dar de baja' : 'Reactivar'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default function AdministradorScreen({ request, user }) {
  const books = useApiResource(request, '/books')
  const loans = useApiResource(request, '/loans/books?estatus=PRESTADO')

  return (
    <main className="library-page admin-page">
      <div className="admin-grid">
        <BookEditor request={request} books={books} />
        <LoanReturns request={request} loans={loans} />
      </div>
      <UsersPanel request={request} user={user} />
    </main>
  )
}
