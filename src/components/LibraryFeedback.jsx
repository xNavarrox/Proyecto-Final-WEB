export default function LibraryFeedback({ loading, error, message, retry }) {
  if (error) {
    return (
      <div className="library-feedback error" role="alert">
        <p>{error}</p>
        {retry && <button type="button" className="library-button secondary" onClick={retry}>Reintentar</button>}
      </div>
    )
  }

  const text = loading ? 'Cargando…' : message
  return text ? <p className="library-feedback" role="status">{text}</p> : null
}
