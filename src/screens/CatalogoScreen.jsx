import { useState } from 'react'
import LibraryFeedback from '../components/LibraryFeedback.jsx'
import { useApiResource } from '../hooks/useApi.js'
import { catalogPath } from '../library.js'

export default function CatalogoScreen({ request }) {
  const [path, setPath] = useState('/books')
  const books = useApiResource(request, path)
  const categories = useApiResource(request, '/books/categories')

  function searchBooks(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const nextPath = catalogPath(form.get('search').trim(), form.get('categoria'))
    if (nextPath === path) books.reload()
    else setPath(nextPath)
  }

  function clearSearch() {
    setPath('/books')
  }

  return (
    <main className="library-page">
      <h1>Catálogo</h1>
      <form className="catalog-filters" onSubmit={searchBooks} onReset={clearSearch}>
        <label className="library-field">
          Buscar libro
          <input name="search" type="search" placeholder="Título o autor" />
        </label>
        <label className="library-field">
          Categoría
          <select name="categoria">
            <option value="">Todas las categorías</option>
            {categories.data?.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <div className="catalog-actions">
          <button className="library-button" type="submit">Buscar</button>
          <button className="library-button secondary" type="reset">Limpiar</button>
        </div>
      </form>
      <LibraryFeedback error={categories.error} retry={categories.reload} />
      <LibraryFeedback loading={books.loading} error={books.error} retry={books.reload} />
      {!books.loading && books.data?.length === 0 && (
        <LibraryFeedback message="No encontramos libros con esos filtros." />
      )}
      <div className="book-grid">
        {books.data?.map((book) => (
          <article className="book-card" key={book.id}>
            <div className="book-heading">
              <h2>{book.titulo}</h2>
              <span>{book.autor}</span>
            </div>
            <p>ISBN: {book.isbn}</p>
            <p className="book-category">Categoría: {book.categoria}</p>
            {book.stockDisponible > 0 ? (
              <>
                <p className="stock available">Disponible <span>({book.stockDisponible})</span></p>
                <a className="library-button" href={'/solicitar-prestamo?libro=' + book.id}>Solicitar préstamo</a>
              </>
            ) : (
              <>
                <p className="stock unavailable">No disponible</p>
                <button type="button" className="library-button secondary" disabled>Sin existencias</button>
              </>
            )}
          </article>
        ))}
      </div>
    </main>
  )
}
