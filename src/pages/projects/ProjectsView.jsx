import { Navigate, useParams } from 'react-router-dom'
import {
  getDefaultTabSlug,
  getModulePath,
  isValidModuleTab,
} from '../../config/modules'
import ProjectsBacklog from './ProjectsBacklog'
import ProjectsPlaceholder from './ProjectsPlaceholder'

function ProjectsView() {
  const { tab } = useParams()

  if (!isValidModuleTab('projects', tab)) {
    return (
      <Navigate
        to={getModulePath('projects', getDefaultTabSlug('projects'))}
        replace
      />
    )
  }

  if (tab === 'backlog') return <ProjectsBacklog />

  if (tab === 'semana') {
    return (
      <ProjectsPlaceholder
        title="Semana"
        description="Vista semanal de tareas y entregas."
      />
    )
  }

  if (tab === 'timeline') {
    return (
      <ProjectsPlaceholder
        title="Timeline"
        description="Línea de tiempo de proyectos y hitos."
      />
    )
  }

  return (
    <Navigate
      to={getModulePath('projects', getDefaultTabSlug('projects'))}
      replace
    />
  )
}

export default ProjectsView
