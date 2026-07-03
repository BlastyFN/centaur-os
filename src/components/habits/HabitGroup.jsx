import HabitListItem from './HabitListItem'
import styles from './habits.module.css'

function HabitGroup({ archetypeId, archetypeName, habits, onViewHabit, onEditHabit }) {
  return (
    <section className={styles.group} aria-labelledby={`habit-group-${archetypeId}`}>
      <header className={styles.groupHeader}>
        <h2
          id={`habit-group-${archetypeId}`}
          className={`${styles.groupTitle} ${styles.typeArchetypeName}`}
        >
          {archetypeName}
        </h2>
      </header>
      <ul className={styles.groupList}>
        {habits.map((habit) => (
          <HabitListItem
            key={habit.id}
            name={habit.name}
            onView={() => onViewHabit(habit)}
            onEdit={() => onEditHabit(habit)}
          />
        ))}
      </ul>
    </section>
  )
}

export default HabitGroup
