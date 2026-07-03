import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import PageView from '../components/ui/PageView'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { Field, Input, Textarea, FormActions } from '../components/ui/Field'
import styles from './ProfilePage.module.css'

function ProfilePage() {
  const {
    userProfile,
    updateProfile,
    isSavingProfile,
    error,
    profileSaveMessage,
    clearError,
  } = useAuth()
  const { theme, setTheme } = useTheme()

  const [fullName, setFullName] = useState('')
  const [alias, setAlias] = useState('')
  const [manifesto, setManifesto] = useState('')

  useEffect(() => {
    if (!userProfile) return

    setFullName(userProfile.fullName ?? '')
    setAlias(userProfile.alias ?? '')
    setManifesto(userProfile.manifesto ?? '')
  }, [userProfile])

  const handleSubmit = async (event) => {
    event.preventDefault()
    clearError()

    try {
      await updateProfile({ fullName, alias, manifesto })
    } catch {
      // error expuesto via context
    }
  }

  return (
    <PageView>
      <PageHeader title="Perfil" lead="Tu identidad dentro de CentaurOS" />

      <Card className={styles.card}>
        <h3>Apariencia</h3>
        <p className={styles.muted}>Elige cómo se ve CentaurOS en este dispositivo.</p>
        <div className={styles.themeOptions}>
          <Button
            type="button"
            variant={theme === 'light' ? 'primary' : 'secondary'}
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
          >
            Claro
          </Button>
          <Button
            type="button"
            variant={theme === 'dark' ? 'primary' : 'secondary'}
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
          >
            Oscuro
          </Button>
        </div>
      </Card>

      <Card className={styles.card}>
        <h3>Cuenta</h3>
        <p className={styles.muted}>{userProfile?.email}</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {error && <Alert tone="error">{error}</Alert>}

          {profileSaveMessage && (
            <Alert tone="success">{profileSaveMessage}</Alert>
          )}

          <Field label="Nombre completo" htmlFor="profile-full-name">
            <Input
              id="profile-full-name"
              name="fullName"
              type="text"
              placeholder="Tu nombre completo"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              disabled={isSavingProfile}
            />
          </Field>

          <Field label="Alias" htmlFor="profile-alias">
            <Input
              id="profile-alias"
              name="alias"
              type="text"
              placeholder="Como te identificas en el sistema"
              value={alias}
              onChange={(event) => setAlias(event.target.value)}
              autoComplete="off"
              disabled={isSavingProfile}
            />
          </Field>

          <Field label="Manifiesto" htmlFor="profile-manifesto">
            <Textarea
              id="profile-manifesto"
              name="manifesto"
              rows={8}
              placeholder="Escribe tu manifiesto personal: intenciones, principios o la direccion que guia tus proyectos y habitos."
              value={manifesto}
              onChange={(event) => setManifesto(event.target.value)}
              disabled={isSavingProfile}
            />
          </Field>

          <FormActions>
            <Button type="submit" variant="primary" disabled={isSavingProfile}>
              {isSavingProfile ? 'Guardando…' : 'Guardar perfil'}
            </Button>
          </FormActions>
        </form>
      </Card>
    </PageView>
  )
}

export default ProfilePage
