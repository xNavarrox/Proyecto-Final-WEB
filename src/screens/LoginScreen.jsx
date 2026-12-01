import AuthForm, { Field } from '../components/AuthForm.jsx'

function getCredentials(form) {
  const fields = new FormData(form)
  return { email: fields.get('email').trim(), password: fields.get('password') }
}

export default function LoginScreen({ onLogin }) {
  return (
    <div className="auth-content">
      <AuthForm mode="login" getCredentials={getCredentials} onSuccess={onLogin}>
        <Field
          label="Correo"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="alumno@utr.edu.mx"
        />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••"
        />
      </AuthForm>
      <a className="auth-link" href="/registro">Registrarse</a>
    </div>
  )
}
