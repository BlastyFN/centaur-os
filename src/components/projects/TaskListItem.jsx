import { FiEdit2 } from 'react-icons/fi'
import { getDateKey } from '../../lib/habitLogs'
import {
  isTaskOverdue,
  TASK_STATUS_LABELS,
  TASK_URGENCY_LABELS,
} from '../../lib/tasks'
import Badge from '../ui/Badge'
import { IconButton } from '../ui/Button'
import styles from './projects.module.css'

function formatDueDate(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day))
}

function getStatusTone(task) {
  if (isTaskOverdue(task, getDateKey())) return 'danger'
  if (task.status === 'completada') return 'success'
  return 'accent'
}

function getStatusLabel(task) {
  if (isTaskOverdue(task, getDateKey())) return 'Vencido'
  return TASK_STATUS_LABELS[task.status] ?? task.status
}

function getUrgencyTone(urgency) {
  if (urgency === 'alta') return 'danger'
  if (urgency === 'media') return 'warning'
  return 'accent'
}

function TaskListItem({ task, onEdit }) {
  return (
    <li className={styles.taskItem}>
      <div className={styles.taskMain}>
        <span className={styles.taskName}>{task.name}</span>
        <div className={styles.taskMeta}>
          <Badge tone={getStatusTone(task)}>{getStatusLabel(task)}</Badge>
          {task.urgency && (
            <Badge tone={getUrgencyTone(task.urgency)}>
              {TASK_URGENCY_LABELS[task.urgency]}
            </Badge>
          )}
          {task.dueDate && (
            <span className={`${styles.taskDue} ${styles.muted}`}>
              {formatDueDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>
      <IconButton
        onClick={() => onEdit(task)}
        aria-label={`Editar tarea ${task.name}`}
      >
        <FiEdit2 aria-hidden="true" />
      </IconButton>
    </li>
  )
}

export default TaskListItem
