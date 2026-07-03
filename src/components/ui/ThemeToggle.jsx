import { FiMoon, FiSun } from 'react-icons/fi'
import { useTheme } from '../../context/ThemeContext'
import styles from './ThemeToggle.module.css'

function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()
  const label = isDark ? 'Activar modo claro' : 'Activar modo oscuro'

  return (
    <button
      type="button"
      className={`${styles.themeToggle} ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {isDark ? (
        <FiSun className={styles.icon} aria-hidden="true" />
      ) : (
        <FiMoon className={styles.icon} aria-hidden="true" />
      )}
    </button>
  )
}

export default ThemeToggle
