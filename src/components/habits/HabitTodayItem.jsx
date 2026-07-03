import { PiCheckBold, PiFlameFill } from 'react-icons/pi'
import styles from './habits.module.css'

function HabitTodayItem({ id, name, checked, streak = 0, onToggle }) {
  return (
    <li
      className={`${styles.todayItem} ${checked ? styles.todayItemDone : ''}`.trim()}
      style={id ? { viewTransitionName: `habit-${id}` } : undefined}
    >
      <button
        type="button"
        className={styles.todayButton}
        onClick={onToggle}
        aria-pressed={checked}
      >
        <span
          className={`${styles.todayCheckbox} ${checked ? styles.checked : ''}`.trim()}
          aria-hidden="true"
        >
          <PiCheckBold className={styles.todayCheckIcon} />
        </span>
        <span className={`${styles.todayName} ${styles.typeHabitName}`}>{name}</span>
        {streak > 0 && (
          <span
            className={styles.streakBadge}
            title={`Racha de ${streak} días`}
            aria-label={`Racha de ${streak} días`}
          >
            <PiFlameFill aria-hidden="true" />
            {streak}
          </span>
        )}
      </button>
    </li>
  )
}

export default HabitTodayItem
