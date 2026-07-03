import { NavLink, useLocation } from 'react-router-dom'
import { FiChevronLeft, FiChevronRight, FiLogOut } from 'react-icons/fi'
import BrandMark from '../ui/BrandMark'
import ThemeToggle from '../ui/ThemeToggle'
import { useAuth } from '../../context/AuthContext'
import {
  getDefaultTabSlug,
  getModulePath,
  moduleIds,
  modules,
  PROFILE_PATH,
} from '../../config/modules'
import styles from './Sidebar.module.css'

function SidebarGeometry() {
  return (
    <svg
      className={styles.geometry}
      viewBox="0 0 260 700"
      preserveAspectRatio="xMidYMax slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="centauros-flower"
          x="0"
          y="0"
          width="40"
          height="69.28"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="0" cy="0" r="40" fill="none" stroke="currentColor" strokeWidth="0.45" />
          <circle cx="40" cy="0" r="40" fill="none" stroke="currentColor" strokeWidth="0.45" />
          <circle cx="20" cy="34.64" r="40" fill="none" stroke="currentColor" strokeWidth="0.45" />
          <circle cx="0" cy="69.28" r="40" fill="none" stroke="currentColor" strokeWidth="0.45" />
          <circle cx="40" cy="69.28" r="40" fill="none" stroke="currentColor" strokeWidth="0.45" />
        </pattern>
      </defs>

      <rect width="260" height="700" fill="url(#centauros-flower)" opacity="0.45" />

      <circle cx="130" cy="510" r="220" fill="none" stroke="currentColor" strokeWidth="0.28" />
      <circle cx="130" cy="510" r="165" fill="none" stroke="currentColor" strokeWidth="0.32" />
      <circle cx="130" cy="510" r="110" fill="none" stroke="currentColor" strokeWidth="0.38" />

      <g stroke="currentColor" strokeWidth="0.28">
        <line x1="130" y1="510" x2="130" y2="290" />
        <line x1="130" y1="510" x2="321" y2="400" />
        <line x1="130" y1="510" x2="321" y2="620" />
        <line x1="130" y1="510" x2="130" y2="730" />
        <line x1="130" y1="510" x2="-61" y2="620" />
        <line x1="130" y1="510" x2="-61" y2="400" />
      </g>

      <g fill="none" stroke="currentColor" strokeWidth="0.42">
        <circle cx="130" cy="400" r="55" />
        <circle cx="225.3" cy="455" r="55" />
        <circle cx="225.3" cy="565" r="55" />
        <circle cx="130" cy="620" r="55" />
        <circle cx="34.7" cy="565" r="55" />
        <circle cx="34.7" cy="455" r="55" />
      </g>

      <g fill="none" stroke="currentColor" strokeWidth="0.48">
        <polygon points="130,455 177.6,537.5 82.4,537.5" />
        <polygon points="130,565 177.6,482.5 82.4,482.5" />
      </g>

      <polygon
        points="130,455 177.6,482.5 177.6,537.5 130,565 82.4,537.5 82.4,482.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.38"
      />

      <g fill="none" stroke="currentColor" strokeWidth="0.72">
        <circle cx="130" cy="510" r="55" />
        <circle cx="130" cy="455" r="55" />
        <circle cx="177.6" cy="482.5" r="55" />
        <circle cx="177.6" cy="537.5" r="55" />
        <circle cx="130" cy="565" r="55" />
        <circle cx="82.4" cy="537.5" r="55" />
        <circle cx="82.4" cy="482.5" r="55" />
      </g>

      <circle cx="130" cy="510" r="27.5" fill="none" stroke="currentColor" strokeWidth="0.48" />
      <circle cx="130" cy="510" r="10" fill="none" stroke="currentColor" strokeWidth="0.48" />
      <circle cx="130" cy="510" r="3" fill="currentColor" />
    </svg>
  )
}

function getProfileLabel(alias) {
  if (alias?.trim()) return alias.trim()
  return 'Perfil'
}

function Sidebar({ collapsed, onToggle }) {
  const { logout, userAlias } = useAuth()
  const location = useLocation()
  const profileLabel = getProfileLabel(userAlias)

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`.trim()}>
      <SidebarGeometry />

      <button
        type="button"
        className={styles.toggle}
        onClick={onToggle}
        aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
      >
        {collapsed ? (
          <FiChevronRight className={styles.toggleIcon} aria-hidden="true" />
        ) : (
          <FiChevronLeft className={styles.toggleIcon} aria-hidden="true" />
        )}
      </button>

      <div className={styles.header}>
        <BrandMark variant="sidebar" showText={!collapsed} collapsed={collapsed} />
      </div>

      <ul className={styles.moduleList}>
        {moduleIds.map((id) => {
          const module = modules[id]
          const Icon = module.icon

          return (
            <li key={id}>
              <NavLink
                to={getModulePath(id, getDefaultTabSlug(id))}
                className={() =>
                  `${styles.moduleButton} ${location.pathname.startsWith(`/${id}/`) ? styles.active : ''}`.trim()
                }
                title={collapsed ? module.label : undefined}
              >
                <Icon className={styles.moduleIcon} aria-hidden="true" />
                {!collapsed && <span className={styles.moduleText}>{module.label}</span>}
              </NavLink>
            </li>
          )
        })}
      </ul>

      <div className={styles.footer}>
        <NavLink
          to={PROFILE_PATH}
          className={() =>
            `${styles.profileLink} ${location.pathname.startsWith(PROFILE_PATH) ? styles.active : ''}`.trim()
          }
          title={collapsed ? profileLabel : undefined}
        >
          {!collapsed && (
            <span className={styles.profileName}>{profileLabel}</span>
          )}
          {collapsed && (
            <span className={styles.profileInitial} aria-hidden="true">
              {profileLabel.charAt(0).toUpperCase()}
            </span>
          )}
        </NavLink>

        <ThemeToggle />

        <button
          type="button"
          className={styles.logoutBtn}
          onClick={logout}
          aria-label="Cerrar sesion"
          title="Cerrar sesion"
        >
          <FiLogOut className={styles.moduleIcon} aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
