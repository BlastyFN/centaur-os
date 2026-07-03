import { FiEdit2, FiPlus } from 'react-icons/fi'
import Badge from '../ui/Badge'
import Button, { IconButton } from '../ui/Button'
import ProgressBar from '../ui/ProgressBar'
import TaskListItem from './TaskListItem'
import styles from './projects.module.css'

function getProgress(tasks) {
  if (tasks.length === 0) return 0
  const completed = tasks.filter((task) => task.status === 'completada').length
  return Math.round((completed / tasks.length) * 100)
}

function ProjectCard({
  project,
  tasks,
  onEditProject,
  onNewTask,
  onEditTask,
}) {
  const progress = getProgress(tasks)

  return (
    <article
      className={`${styles.card} ${project.active ? '' : styles.cardInactive}`.trim()}
    >
      <header className={styles.cardHeader}>
        <div className={styles.titleRow}>
          <h3 className={styles.name}>{project.name}</h3>
          <Badge tone={project.active ? 'success' : 'neutral'}>
            {project.active ? 'Activo' : 'Inactivo'}
          </Badge>
        </div>
        {project.description && (
          <p className={`${styles.description} ${styles.muted}`}>
            {project.description}
          </p>
        )}
        <div className={styles.progress}>
          <ProgressBar value={progress} />
          <span className={`${styles.muted} ${styles.progressLabel}`}>
            {progress}% completado
            {tasks.length > 0 && ` · ${tasks.length} tarea${tasks.length === 1 ? '' : 's'}`}
          </span>
        </div>
        <div className={styles.actions}>
          <Button
            type="button"
            variant="secondary"
            compact
            onClick={() => onNewTask(project)}
          >
            <FiPlus aria-hidden="true" />
            Nueva tarea
          </Button>
          <IconButton
            onClick={() => onEditProject(project)}
            aria-label={`Editar proyecto ${project.name}`}
          >
            <FiEdit2 aria-hidden="true" />
          </IconButton>
        </div>
      </header>

      {tasks.length === 0 ? (
        <p className={`${styles.empty} ${styles.muted}`}>
          Sin tareas. Añade la primera con el botón de arriba.
        </p>
      ) : (
        <ul className={styles.tasks}>
          {tasks.map((task) => (
            <TaskListItem key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </ul>
      )}
    </article>
  )
}

export default ProjectCard
