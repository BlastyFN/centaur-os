import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useNavigate } from 'react-router-dom'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { DEFAULT_LOGIN_PATH } from '../config/modules'
import { auth } from '../lib/firebase'
import { getAuthErrorMessage } from '../lib/authErrors'
import { saveUserProfile, syncUserProfile } from '../lib/userProfile'

const PROFILE_ERROR_MESSAGE =
  'No se pudo cargar tu perfil. Intenta de nuevo mas tarde.'

const SAVE_PROFILE_ERROR_MESSAGE =
  'No se pudo guardar tu perfil. Intenta de nuevo.'

const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [error, setError] = useState(null)
  const [profileSaveMessage, setProfileSaveMessage] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setIsLoading(true)
      setError(null)

      if (!firebaseUser) {
        setUser(null)
        setUserProfile(null)
        setIsLoading(false)
        return
      }

      setUser(firebaseUser)

      try {
        const profile = await syncUserProfile(firebaseUser)
        setUserProfile(profile)
      } catch {
        setUserProfile(null)
        setError(PROFILE_ERROR_MESSAGE)
        await signOut(auth)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    })

    return unsubscribe
  }, [])

  const login = useCallback(
    async (email, password) => {
      setError(null)
      setIsSubmitting(true)

      try {
        await signInWithEmailAndPassword(auth, email, password)
        navigate(DEFAULT_LOGIN_PATH, { replace: true })
      } catch (err) {
        setError(getAuthErrorMessage(err))
        throw err
      } finally {
        setIsSubmitting(false)
      }
    },
    [navigate],
  )

  const logout = useCallback(async () => {
    setError(null)
    setProfileSaveMessage(null)
    setUserProfile(null)
    await signOut(auth)
    navigate('/login', { replace: true })
  }, [navigate])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const updateProfile = useCallback(
    async ({ fullName, alias, manifesto }) => {
      if (!user) return

      setIsSavingProfile(true)
      setProfileSaveMessage(null)
      setError(null)

      try {
        const saved = await saveUserProfile(user.uid, {
          fullName,
          alias,
          manifesto,
        })

        setUserProfile((current) => ({
          ...current,
          fullName: saved.fullName,
          alias: saved.alias,
          manifesto: saved.manifesto,
        }))
        setProfileSaveMessage('Perfil guardado correctamente.')
      } catch {
        setError(SAVE_PROFILE_ERROR_MESSAGE)
        throw new Error(SAVE_PROFILE_ERROR_MESSAGE)
      } finally {
        setIsSavingProfile(false)
      }
    },
    [user],
  )

  const userName = userProfile?.fullName ?? null
  const userAlias = userProfile?.alias ?? null

  const value = useMemo(
    () => ({
      user,
      userProfile,
      userName,
      userAlias,
      isAuthenticated: !!user && !!userProfile,
      isLoading,
      isSubmitting,
      isSavingProfile,
      error,
      profileSaveMessage,
      login,
      logout,
      clearError,
      updateProfile,
    }),
    [
      user,
      userProfile,
      userName,
      userAlias,
      isLoading,
      isSubmitting,
      isSavingProfile,
      error,
      profileSaveMessage,
      login,
      logout,
      clearError,
      updateProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}

export { AuthProvider, useAuth }
