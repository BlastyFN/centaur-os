import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useAuth } from './AuthContext'
import { saveUserTheme } from '../lib/userProfile'

const STORAGE_KEY = 'centauros-theme'
const VALID_THEMES = ['light', 'dark']

const ThemeContext = createContext(null)

function readInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme')
    if (VALID_THEMES.includes(attr)) return attr
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (VALID_THEMES.includes(stored)) return stored
  } catch {
    // localStorage no disponible
  }

  return 'light'
}

function applyTheme(theme) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme)
  }

  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // localStorage no disponible
  }
}

function ThemeProvider({ children }) {
  const { user, userProfile } = useAuth()
  const [theme, setThemeState] = useState(readInitialTheme)
  const lastSyncedProfileTheme = useRef(null)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  // Reconciliar con la preferencia guardada en Firestore (fuente cross-device).
  useEffect(() => {
    const profileTheme = userProfile?.theme
    if (!VALID_THEMES.includes(profileTheme)) return
    if (profileTheme === lastSyncedProfileTheme.current) return

    lastSyncedProfileTheme.current = profileTheme
    setThemeState(profileTheme)
  }, [userProfile?.theme])

  const setTheme = useCallback(
    (next) => {
      if (!VALID_THEMES.includes(next)) return

      setThemeState(next)
      lastSyncedProfileTheme.current = next

      if (user) {
        saveUserTheme(user.uid, next).catch(() => {
          // La preferencia local ya se aplico; ignorar fallo de red.
        })
      }
    },
    [user],
  )

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider')
  }
  return context
}

export { ThemeProvider, useTheme }
