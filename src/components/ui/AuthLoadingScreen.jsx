import { PiStarFour } from 'react-icons/pi'
import styles from './AuthLoadingScreen.module.css'

function AuthLoadingScreen({ label = 'Cargando…' }) {
  return (
    <div className={styles.screen} role="status" aria-busy="true" aria-live="polite">
      <PiStarFour className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  )
}

export default AuthLoadingScreen
