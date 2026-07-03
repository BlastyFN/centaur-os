import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import GuestRoute from './components/auth/GuestRoute'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { DEFAULT_LOGIN_PATH } from './config/modules'
import AppShell from './layouts/AppShell'
import LoginPage from './pages/LoginPage'
import ArchetypesView from './pages/archetypes/ArchetypesView'
import HabitsView from './pages/habits/HabitsView'
import ProjectsView from './pages/projects/ProjectsView'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <div className="centauros-app">
          <Routes>
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route index element={<Navigate to={DEFAULT_LOGIN_PATH} replace />} />
                <Route path="habits" element={<Navigate to="/habits/hoy" replace />} />
                <Route path="habits/:tab" element={<HabitsView />} />
                <Route path="projects" element={<Navigate to="/projects/backlog" replace />} />
                <Route path="projects/:tab" element={<ProjectsView />} />
                <Route path="archetypes" element={<Navigate to="/archetypes/inicio" replace />} />
                <Route path="archetypes/:tab" element={<ArchetypesView />} />
                <Route path="perfil" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to={DEFAULT_LOGIN_PATH} replace />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
