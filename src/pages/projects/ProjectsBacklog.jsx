import { useEffect, useMemo, useState } from 'react'
import ProjectGroup from '../../components/projects/ProjectGroup'
import ProjectModal from '../../components/projects/ProjectModal'
import TaskModal from '../../components/projects/TaskModal'
import AuthLoadingScreen from '../../components/ui/AuthLoadingScreen'
import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Alert from '../../components/ui/Alert'
import EmptyState from '../../components/ui/EmptyState'
import projectStyles from '../../components/projects/projects.module.css'
import { useAuth } from '../../context/AuthContext'
import { subscribeUserArchetypes } from '../../lib/archetypes'
import { subscribeUserProjects } from '../../lib/projects'
import { subscribeUserTasks } from '../../lib/tasks'

const LOAD_ERROR_MESSAGE =
  'No se pudieron cargar tus proyectos. Intenta de nuevo más tarde.'

const ORPHAN_ARCHETYPE_ID = 'orphan'

function getArchetypeLabel(archetypeId, archetypeNamesById) {
  if (!archetypeId) return 'Sin arquetipo'
  return archetypeNamesById[archetypeId] ?? 'Arquetipo desconocido'
}

function ProjectsBacklog() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [archetypes, setArchetypes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [taskModalState, setTaskModalState] = useState(null)

  useEffect(() => {
    if (!user) return undefined

    let projectsReady = false
    let tasksReady = false
    let archetypesReady = false

    const maybeFinishLoading = () => {
      if (projectsReady && tasksReady && archetypesReady) {
        setIsLoading(false)
      }
    }

    const unsubscribeProjects = subscribeUserProjects(
      user.uid,
      (data) => {
        setProjects(data)
        projectsReady = true
        setError(null)
        maybeFinishLoading()
      },
      () => {
        setProjects([])
        projectsReady = true
        setIsLoading(false)
        setError(LOAD_ERROR_MESSAGE)
      },
    )

    const unsubscribeTasks = subscribeUserTasks(
      user.uid,
      (data) => {
        setTasks(data)
        tasksReady = true
        maybeFinishLoading()
      },
      () => {
        setTasks([])
        tasksReady = true
        maybeFinishLoading()
      },
    )

    const unsubscribeArchetypes = subscribeUserArchetypes(
      user.uid,
      (data) => {
        setArchetypes(data)
        archetypesReady = true
        maybeFinishLoading()
      },
      () => {
        setArchetypes([])
        archetypesReady = true
        maybeFinishLoading()
      },
    )

    return () => {
      unsubscribeProjects()
      unsubscribeTasks()
      unsubscribeArchetypes()
      setProjects([])
      setTasks([])
      setArchetypes([])
      setIsLoading(true)
    }
  }, [user])

  const archetypeNamesById = useMemo(
    () => Object.fromEntries(archetypes.map((item) => [item.id, item.name])),
    [archetypes],
  )

  const tasksByProjectId = useMemo(() => {
    return tasks.reduce((groups, task) => {
      if (!groups[task.projectId]) groups[task.projectId] = []
      groups[task.projectId].push(task)
      return groups
    }, {})
  }, [tasks])

  const groupedProjects = useMemo(() => {
    const projectsByArchetype = projects.reduce((groups, project) => {
      const key = project.archetypeId || ORPHAN_ARCHETYPE_ID
      if (!groups[key]) groups[key] = []
      groups[key].push(project)
      return groups
    }, {})

    const orderedArchetypeIds = [
      ...archetypes
        .map((archetype) => archetype.id)
        .filter((id) => projectsByArchetype[id]?.length),
      ...(projectsByArchetype[ORPHAN_ARCHETYPE_ID]
        ? [ORPHAN_ARCHETYPE_ID]
        : []),
    ]

    return orderedArchetypeIds.map((archetypeId) => ({
      archetypeId,
      archetypeName: getArchetypeLabel(
        archetypeId === ORPHAN_ARCHETYPE_ID ? '' : archetypeId,
        archetypeNamesById,
      ),
      projects: projectsByArchetype[archetypeId] ?? [],
    }))
  }, [projects, archetypes, archetypeNamesById])

  const handleNewTask = (project) => {
    setTaskModalState({ project, task: null })
  }

  const handleEditTask = (task) => {
    const project = projects.find((item) => item.id === task.projectId)
    if (!project) return
    setTaskModalState({ project, task })
  }

  if (isLoading) {
    return <AuthLoadingScreen label="Cargando proyectos…" />
  }

  return (
    <>
      <PageView>
        <PageHeader
          title="Backlog"
          lead="Proyectos y tareas organizados por arquetipo. Gestiona el avance desde aquí."
          actions={
            <Button
              type="button"
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              Nuevo proyecto
            </Button>
          }
        />

        {error && <Alert tone="error">{error}</Alert>}

        {projects.length === 0 ? (
          <EmptyState message="Aún no tienes proyectos registrados. Crea el primero con el botón de arriba." />
        ) : (
          <div
            className={projectStyles.groupedList}
            aria-label="Proyectos por arquetipo"
          >
            {groupedProjects.map((group) => (
              <ProjectGroup
                key={group.archetypeId}
                archetypeId={group.archetypeId}
                archetypeName={group.archetypeName}
                projects={group.projects}
                tasksByProjectId={tasksByProjectId}
                onEditProject={setEditingProject}
                onNewTask={handleNewTask}
                onEditTask={handleEditTask}
              />
            ))}
          </div>
        )}
      </PageView>

      <ProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <ProjectModal
        isOpen={!!editingProject}
        project={editingProject}
        onClose={() => setEditingProject(null)}
      />

      <TaskModal
        isOpen={!!taskModalState}
        project={taskModalState?.project ?? null}
        task={taskModalState?.task ?? null}
        onClose={() => setTaskModalState(null)}
      />
    </>
  )
}

export default ProjectsBacklog
