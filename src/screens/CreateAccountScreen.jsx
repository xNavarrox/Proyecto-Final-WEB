import AuthForm, { Field } from '../components/AuthForm.jsx'

function getCredentials(form) {
  const fields = new FormData(form)
  const nombre = fields.get('nombre').trim()
  const matricula = fields.get('matricula').trim()
  const password = fields.get('password')

  if (password !== fields.get('confirmacion')) {
    form.elements.confirmacion.focus()
    throw new Error('Las contraseñas deben coincidir.')
  }

  if (!nombre || !matricula) {
    throw new Error('Escribe tu nombre y matrícula.')
  }

  return { nombre, matricula, email: fields.get('email').trim(), password }
}

export default function CreateAccountScreen() {
  return (
    <div className="auth-content">
      <AuthForm mode="register" getCredentials={getCredentials}>
        <Field label="Nombre" name="nombre" autoComplete="name" placeholder="Nombre completo" />
        <Field label="Matrícula" name="matricula" placeholder="1234" />
        <Field label="Correo" name="email" type="email" autoComplete="email" placeholder="alumno@utr.edu.mx" />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          placeholder="••••••"
        />
        <Field
          label="Confirmar contraseña"
          name="confirmacion"
          type="password"
          autoComplete="new-password"
          minLength={6}
          placeholder="••••••"
        />
      </AuthForm>
      <a className="auth-link" href="/login">Volver a iniciar sesión</a>
    </div>
  )
}
