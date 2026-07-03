import { NavLink, useLocation } from 'react-router-dom'
import {
  getModuleIdFromPathname,
  getModulePath,
  modules,
  PROFILE_PATH,
} from '../../config/modules'
import styles from './ModuleNavbar.module.css'

function ModuleNavbar() {
  const location = useLocation()

  if (location.pathname.startsWith(PROFILE_PATH)) {
    return (
      <header className={styles.navbar}>
        <h2 className={styles.title}>Perfil</h2>
      </header>
    )
  }

  const moduleId = getModuleIdFromPathname(location.pathname)

  if (!moduleId) return null

  const config = modules[moduleId]

  return (
    <header className={styles.navbar}>
      <h2 className={styles.title}>{config.title}</h2>
      <nav className={styles.tabs} aria-label={`Secciones de ${config.title}`}>
        {config.tabs.map((item) => (
          <NavLink
            key={item.slug}
            to={getModulePath(moduleId, item.slug)}
            className={({ isActive }) =>
              `${styles.tab} ${isActive ? styles.active : ''}`.trim()
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export default ModuleNavbar
