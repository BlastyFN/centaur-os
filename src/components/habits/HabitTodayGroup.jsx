import HabitTodayItem from './HabitTodayItem'
import styles from './habits.module.css'

function HabitTodayGroup({
  archetypeId,
  archetypeName,
  archetypeSummary,
  habits,
  completedIds,
  streaksByHabitId = {},
  onToggleHabit,
}) {
  // Pendientes primero, completados al fondo (orden estable dentro de cada grupo).
  const orderedHabits = [...habits].sort((a, b) => {
    const aDone = completedIds.has(a.id) ? 1 : 0
    const bDone = completedIds.has(b.id) ? 1 : 0
    return aDone - bDone
  })

  return (
    <section
      className={styles.group}
      aria-labelledby={`habit-today-group-${archetypeId}`}
    >
      <header className={styles.groupHeader}>
        <h2
          id={`habit-today-group-${archetypeId}`}
          className={`${styles.groupTitle} ${styles.typeArchetypeName}`}
        >
          {archetypeName}
        </h2>
        {archetypeSummary && (
          <p className={`${styles.groupSummary} ${styles.typeArchetypeSummary}`}>
            {archetypeSummary}
          </p>
        )}
      </header>
      <ul className={styles.groupList}>
        {orderedHabits.map((habit) => (
          <HabitTodayItem
            key={habit.id}
            id={habit.id}
            name={habit.name}
            checked={completedIds.has(habit.id)}
            streak={streaksByHabitId[habit.id] ?? 0}
            onToggle={() => onToggleHabit(habit.id)}
          />
        ))}
      </ul>
    </section>
  )
}

export default HabitTodayGroup
