import { FiEdit2, FiEye } from 'react-icons/fi'
import { IconButton } from '../ui/Button'
import styles from './habits.module.css'

function HabitListItem({ name, onView, onEdit }) {
  return (
    <li className={styles.listItem}>
      <span className={`${styles.listItemName} ${styles.typeHabitName}`}>{name}</span>
      <div className={styles.listItemActions}>
        <IconButton onClick={onView} aria-label={`Visualizar hábito ${name}`}>
          <FiEye aria-hidden="true" />
        </IconButton>
        <IconButton onClick={onEdit} aria-label={`Editar hábito ${name}`}>
          <FiEdit2 aria-hidden="true" />
        </IconButton>
      </div>
    </li>
  )
}

export default HabitListItem
