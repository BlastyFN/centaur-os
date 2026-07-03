import { Navigate, Outlet } from 'react-router-dom'
import AuthLoadingScreen from '../ui/AuthLoadingScreen'
import { useAuth } from '../../context/AuthContext'
import { DEFAULT_LOGIN_PATH } from '../../config/modules'

function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <AuthLoadingScreen label="Verificando sesion…" />
  }

  if (isAuthenticated) {
    return <Navigate to={DEFAULT_LOGIN_PATH} replace />
  }

  return <Outlet />
}

export default GuestRoute
