import { submitAuth } from '../auth.js'
import { useApiAction } from '../hooks/useApi.js'

export function Field({ label, name, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} required {...inputProps} />
    </label>
  )
}

function requestAuth(mode, { body, signal }) {
  return submitAuth(mode, body, signal)
}

export default function AuthForm({ mode, getCredentials, onSuccess, children }) {
  const action = useApiAction(requestAuth)
  const isRegister = mode === 'register'

  function handleSubmit(event) {
    event.preventDefault()
    if (action.pending) return

    const form = event.currentTarget
    let credentials
    try {
      credentials = getCredentials(form)
    } catch (error) {
      action.feedback(error.message, true)
      return
    }

    action.run(mode, { body: credentials }, (data) => {
      if (isRegister) {
        form.reset()
        return 'Cuenta creada. Ya puedes iniciar sesión.'
      }
      onSuccess(data)
    })
  }

  const submitLabel = isRegister ? 'Registrarse' : 'Iniciar sesión'
  const pendingLabel = isRegister ? 'Creando cuenta…' : 'Iniciando sesión…'

  return (
    <form className="auth-form" onSubmit={handleSubmit} aria-busy={action.pending}>
      {children}
      {action.error && <p className="feedback error" role="alert">{action.error}</p>}
      {action.message && <p className="feedback" role="status">{action.message}</p>}
      <button className="primary-button" type="submit" disabled={action.pending}>
        {action.pending ? pendingLabel : submitLabel}
      </button>
    </form>
  )
}
