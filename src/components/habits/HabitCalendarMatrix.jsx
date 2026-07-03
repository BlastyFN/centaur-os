import {
  canToggleHabitOnDate,
  getDateKeyForDay,
  getLogLookupKey,
  getWeekdayInitial,
  isWeekEnd,
  isWeekStart,
} from '../../lib/habitLogs'
import EmptyState from '../ui/EmptyState'
import styles from './habits.module.css'

function getDayColumnClasses({ isToday, isWeekStartDay, isWeekEndDay }) {
  return [
    isToday ? styles.dayHeaderToday : '',
    isWeekStartDay ? styles.dayHeaderWeekStart : '',
    isWeekEndDay ? styles.dayHeaderWeekEnd : '',
  ]
    .filter(Boolean)
    .join(' ')
}

function getCellColumnClasses({ isWeekStartDay, isWeekEndDay, canEdit }) {
  return [
    !canEdit ? styles.cellDisabled : '',
    isWeekStartDay ? styles.cellWeekStart : '',
    isWeekEndDay ? styles.cellWeekEnd : '',
  ]
    .filter(Boolean)
    .join(' ')
}

function HabitCalendarMatrix({
  habits,
  viewMonth,
  todayKey,
  completedKeys,
  onToggle,
}) {
  const days = Array.from(
    { length: new Date(viewMonth.year, viewMonth.month, 0).getDate() },
    (_, index) => index + 1,
  )

  if (habits.length === 0) {
    return (
      <EmptyState message="Aún no tienes hábitos registrados. Crea algunos en la pestaña Lista." />
    )
  }

  return (
    <div className={styles.matrixScroll}>
      <table className={styles.matrix}>
        <thead>
          <tr>
            <th scope="col" className={styles.habitHeader}>
              Hábito
            </th>
            {days.map((day) => {
              const dateKey = getDateKeyForDay(viewMonth.year, viewMonth.month, day)
              const weekdayInitial = getWeekdayInitial(
                viewMonth.year,
                viewMonth.month,
                day,
              )
              const isToday = dateKey === todayKey
              const isWeekStartDay = isWeekStart(
                viewMonth.year,
                viewMonth.month,
                day,
              )
              const isWeekEndDay = isWeekEnd(viewMonth.year, viewMonth.month, day)

              return (
                <th
                  key={day}
                  scope="col"
                  className={`${styles.dayHeader} ${getDayColumnClasses({
                    isToday,
                    isWeekStartDay,
                    isWeekEndDay,
                  })}`.trim()}
                >
                  <span className={styles.weekday}>{weekdayInitial}</span>
                  <span className={styles.dayNumber}>{day}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {habits.map((habit) => (
            <tr key={habit.id}>
              <th scope="row" className={`${styles.habitName} ${styles.typeHabitName}`}>
                {habit.name}
              </th>
              {days.map((day) => {
                const dateKey = getDateKeyForDay(
                  viewMonth.year,
                  viewMonth.month,
                  day,
                )
                const weekdayInitial = getWeekdayInitial(
                  viewMonth.year,
                  viewMonth.month,
                  day,
                )
                const lookupKey = getLogLookupKey(habit.id, dateKey)
                const isCompleted = completedKeys.has(lookupKey)
                const canEdit = canToggleHabitOnDate(dateKey, todayKey)
                const isWeekStartDay = isWeekStart(
                  viewMonth.year,
                  viewMonth.month,
                  day,
                )
                const isWeekEndDay = isWeekEnd(viewMonth.year, viewMonth.month, day)

                return (
                  <td
                    key={day}
                    className={`${styles.cell} ${getCellColumnClasses({
                      isWeekStartDay,
                      isWeekEndDay,
                      canEdit,
                    })}`.trim()}
                  >
                    <button
                      type="button"
                      className={`${styles.checkbox} ${styles.todayCheckbox} ${
                        isCompleted ? styles.checked : ''
                      }`.trim()}
                      disabled={!canEdit}
                      onClick={() => onToggle(habit, dateKey)}
                      aria-label={`${habit.name}, ${weekdayInitial} ${day} — ${
                        isCompleted ? 'completado' : 'pendiente'
                      }`}
                      aria-pressed={isCompleted}
                    />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default HabitCalendarMatrix
