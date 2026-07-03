import { useEffect, useMemo, useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import HabitCalendarMatrix from '../../components/habits/HabitCalendarMatrix'
import AuthLoadingScreen from '../../components/ui/AuthLoadingScreen'
import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import Alert from '../../components/ui/Alert'
import { IconButton } from '../../components/ui/Button'
import habitStyles from '../../components/habits/habits.module.css'
import { useAuth } from '../../context/AuthContext'
import {
  formatMonthLabel,
  getCurrentMonth,
  getDateKey,
  getLogLookupKey,
  getMonthEndKey,
  getMonthStartKey,
  isMonthBefore,
  setHabitCompleted,
  subscribeHabitLogsForRange,
} from '../../lib/habitLogs'
import { subscribeUserHabits } from '../../lib/habits'

const LOAD_ERROR_MESSAGE =
  'No se pudieron cargar el calendario. Intenta de nuevo más tarde.'

const SAVE_ERROR_MESSAGE =
  'No se pudo guardar el cumplimiento. Intenta de nuevo.'

function getPreviousMonth({ year, month }) {
  if (month === 1) {
    return { year: year - 1, month: 12 }
  }

  return { year, month: month - 1 }
}

function getNextMonth({ year, month }) {
  if (month === 12) {
    return { year: year + 1, month: 1 }
  }

  return { year, month: month + 1 }
}

function HabitsCalendario() {
  const { user } = useAuth()
  const todayKey = getDateKey()
  const currentMonth = getCurrentMonth()
  const [viewMonth, setViewMonth] = useState(currentMonth)
  const [habits, setHabits] = useState([])
  const [monthLogs, setMonthLogs] = useState([])
  const [completedKeys, setCompletedKeys] = useState(() => new Set())
  const [habitsLoaded, setHabitsLoaded] = useState(false)
  const [logsLoaded, setLogsLoaded] = useState(false)
  const [error, setError] = useState(null)

  const monthStartKey = getMonthStartKey(viewMonth.year, viewMonth.month)
  const monthEndKey = getMonthEndKey(viewMonth.year, viewMonth.month)
  const canGoForward = isMonthBefore(viewMonth, currentMonth)
  const isLoading = !habitsLoaded || !logsLoaded

  useEffect(() => {
    if (!user) return undefined

    setHabitsLoaded(false)

    const unsubscribeHabits = subscribeUserHabits(
      user.uid,
      (data) => {
        setHabits(data)
        setHabitsLoaded(true)
        setError(null)
      },
      () => {
        setHabits([])
        setHabitsLoaded(true)
        setError(LOAD_ERROR_MESSAGE)
      },
    )

    return () => {
      unsubscribeHabits()
      setHabits([])
      setHabitsLoaded(false)
    }
  }, [user])

  useEffect(() => {
    if (!user) return undefined

    setLogsLoaded(false)

    const unsubscribeLogs = subscribeHabitLogsForRange(
      user.uid,
      monthStartKey,
      monthEndKey,
      (data) => {
        setMonthLogs(data)
        setLogsLoaded(true)
      },
      () => {
        setMonthLogs([])
        setLogsLoaded(true)
        setError(LOAD_ERROR_MESSAGE)
      },
    )

    return () => {
      unsubscribeLogs()
      setMonthLogs([])
      setLogsLoaded(false)
    }
  }, [user, monthStartKey, monthEndKey])

  useEffect(() => {
    setCompletedKeys(
      new Set(
        monthLogs.map((log) => getLogLookupKey(log.habitId, log.date)),
      ),
    )
  }, [monthLogs])

  const monthLabel = useMemo(
    () => formatMonthLabel(viewMonth.year, viewMonth.month),
    [viewMonth],
  )

  const goToPreviousMonth = () => {
    setViewMonth((current) => getPreviousMonth(current))
  }

  const goToNextMonth = () => {
    if (!canGoForward) return

    setViewMonth((current) => {
      const nextMonth = getNextMonth(current)
      return isMonthBefore(currentMonth, nextMonth) ? currentMonth : nextMonth
    })
  }

  const toggleHabit = async (habit, dateKey) => {
    if (!user) return

    const lookupKey = getLogLookupKey(habit.id, dateKey)
    const wasCompleted = completedKeys.has(lookupKey)

    setCompletedKeys((current) => {
      const next = new Set(current)
      if (wasCompleted) {
        next.delete(lookupKey)
      } else {
        next.add(lookupKey)
      }
      return next
    })
    setError(null)

    try {
      await setHabitCompleted(user.uid, {
        habitId: habit.id,
        archetypeId: habit.archetypeId,
        dateKey,
        completed: !wasCompleted,
      })
    } catch {
      setCompletedKeys((current) => {
        const next = new Set(current)
        if (wasCompleted) {
          next.add(lookupKey)
        } else {
          next.delete(lookupKey)
        }
        return next
      })
      setError(SAVE_ERROR_MESSAGE)
    }
  }

  if (isLoading) {
    return <AuthLoadingScreen label="Cargando calendario…" />
  }

  return (
    <PageView>
      <PageHeader title="Calendario" />

      {error && <Alert tone="error">{error}</Alert>}

      <section className={habitStyles.calendar}>
        <div className={habitStyles.calendarHeader}>
          <div className={habitStyles.calendarNav}>
            <IconButton onClick={goToPreviousMonth} aria-label="Mes anterior">
              <FiChevronLeft aria-hidden="true" />
            </IconButton>
            <h2 className={`${habitStyles.calendarMonth} ${habitStyles.typeArchetypeName}`}>
              {monthLabel}
            </h2>
            <IconButton
              onClick={goToNextMonth}
              disabled={!canGoForward}
              aria-label="Mes siguiente"
            >
              <FiChevronRight aria-hidden="true" />
            </IconButton>
          </div>

          <div className={habitStyles.calendarLegend}>
            <span className={habitStyles.legendItem}>
              <span className={`${habitStyles.dot} ${habitStyles.dotComplete}`} />
              Completado
            </span>
            <span className={habitStyles.legendItem}>
              <span className={`${habitStyles.dot} ${habitStyles.dotToday}`} />
              Hoy
            </span>
          </div>
        </div>

        <HabitCalendarMatrix
          habits={habits}
          viewMonth={viewMonth}
          todayKey={todayKey}
          completedKeys={completedKeys}
          onToggle={toggleHabit}
        />
      </section>
    </PageView>
  )
}

export default HabitsCalendario
