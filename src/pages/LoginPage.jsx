import { useState } from 'react'
import BrandMark from '../components/ui/BrandMark'
import AuthLoadingScreen from '../components/ui/AuthLoadingScreen'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import { useAuth } from '../context/AuthContext'
import styles from './LoginPage.module.css'

function LoginPage() {
  const { login, isSubmitting, error, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    clearError()

    try {
      await login(email, password)
    } catch {
      // El error ya se expone via context.error
    }
  }

  if (isSubmitting) {
    return <AuthLoadingScreen label="Iniciando sesion…" />
  }

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-label="Acceso a CentaurOS">
        <header className={styles.brand}>
          <BrandMark variant="login" />
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          {error && <Alert tone="error">{error}</Alert>}

          <Field label="Correo" htmlFor="email">
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="correo@centauros.app"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>

          <Field label="Contrasena" htmlFor="password">
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>

          <Button type="submit" variant="primary">
            Iniciar sesion
          </Button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
