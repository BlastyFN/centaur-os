import { useEffect, useMemo, useState } from 'react'
import { PiFlameFill, PiStarFour } from 'react-icons/pi'
import HabitTodayGroup from '../../components/habits/HabitTodayGroup'
import AuthLoadingScreen from '../../components/ui/AuthLoadingScreen'
import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import Alert from '../../components/ui/Alert'
import EmptyState from '../../components/ui/EmptyState'
import ProgressBar from '../../components/ui/ProgressBar'
import habitStyles from '../../components/habits/habits.module.css'
import { useAuth } from '../../context/AuthContext'
import { subscribeUserArchetypes } from '../../lib/archetypes'
import {
  computeCurrentStreak,
  getDateKey,
  getDateKeyOffset,
  setHabitCompleted,
  subscribeHabitLogsForDate,
  subscribeHabitLogsForRange,
} from '../../lib/habitLogs'
import { subscribeUserHabits } from '../../lib/habits'

const STREAK_WINDOW_DAYS = 90

const LOAD_ERROR_MESSAGE =
  'No se pudieron cargar tus hábitos. Intenta de nuevo más tarde.'

const SAVE_ERROR_MESSAGE =
  'No se pudo guardar el cumplimiento. Intenta de nuevo.'

const ORPHAN_ARCHETYPE_ID = 'orphan'

function formatToday() {
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Aplica el cambio de estado con animacion suave de reordenamiento cuando el
// navegador soporta View Transitions y el usuario no pidio movimiento reducido.
function runWithViewTransition(update) {
  if (typeof document !== 'undefined' && document.startViewTransition && !prefersReducedMotion()) {
    document.startViewTransition(update)
  } else {
    update()
  }
}

function HabitsHoy() {
  const { user } = useAuth()
  const todayKey = getDateKey()
  const [habits, setHabits] = useState([])
  const [archetypes, setArchetypes] = useState([])
  const [todayLogs, setTodayLogs] = useState([])
  const [historyLogs, setHistoryLogs] = useState([])
  const [completedIds, setCompletedIds] = useState(() => new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return undefined

    let habitsReady = false
    let archetypesReady = false
    let logsReady = false

    const maybeFinishLoading = () => {
      if (habitsReady && archetypesReady && logsReady) {
        setIsLoading(false)
      }
    }

    const unsubscribeHabits = subscribeUserHabits(
      user.uid,
      (data) => {
        setHabits(data)
        habitsReady = true
        setError(null)
        maybeFinishLoading()
      },
      () => {
        setHabits([])
        habitsReady = true
        setIsLoading(false)
        setError(LOAD_ERROR_MESSAGE)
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

    const unsubscribeLogs = subscribeHabitLogsForDate(
      user.uid,
      todayKey,
      (data) => {
        setTodayLogs(data)
        logsReady = true
        maybeFinishLoading()
      },
      () => {
        setTodayLogs([])
        logsReady = true
        maybeFinishLoading()
      },
    )

    return () => {
      unsubscribeHabits()
      unsubscribeArchetypes()
      unsubscribeLogs()
      setHabits([])
      setArchetypes([])
      setTodayLogs([])
      setIsLoading(true)
    }
  }, [user, todayKey])

  useEffect(() => {
    if (!user) return undefined

    const startKey = getDateKeyOffset(todayKey, -(STREAK_WINDOW_DAYS - 1))

    const unsubscribeHistory = subscribeHabitLogsForRange(
      user.uid,
      startKey,
      todayKey,
      (data) => setHistoryLogs(data),
      () => setHistoryLogs([]),
    )

    return () => {
      unsubscribeHistory()
      setHistoryLogs([])
    }
  }, [user, todayKey])

  useEffect(() => {
    setCompletedIds(new Set(todayLogs.map((log) => log.habitId)))
  }, [todayLogs])

  const streaksByHabitId = useMemo(() => {
    const datesByHabit = new Map()

    for (const log of historyLogs) {
      if (log.date === todayKey) continue
      if (!datesByHabit.has(log.habitId)) datesByHabit.set(log.habitId, new Set())
      datesByHabit.get(log.habitId).add(log.date)
    }

    const result = {}

    for (const habit of habits) {
      const dates = new Set(datesByHabit.get(habit.id) ?? [])
      // Reconciliar hoy con el estado optimista.
      if (completedIds.has(habit.id)) {
        dates.add(todayKey)
      } else {
        dates.delete(todayKey)
      }
      result[habit.id] = computeCurrentStreak(dates, todayKey)
    }

    return result
  }, [historyLogs, habits, completedIds, todayKey])

  const topStreak = useMemo(
    () => Object.values(streaksByHabitId).reduce((max, value) => Math.max(max, value), 0),
    [streaksByHabitId],
  )

  const archetypesById = useMemo(
    () => Object.fromEntries(archetypes.map((item) => [item.id, item])),
    [archetypes],
  )

  const groupedHabits = useMemo(() => {
    const habitsByArchetype = habits.reduce((groups, habit) => {
      const key = habit.archetypeId || ORPHAN_ARCHETYPE_ID
      if (!groups[key]) groups[key] = []
      groups[key].push(habit)
      return groups
    }, {})

    const orderedArchetypeIds = [
      ...archetypes
        .map((archetype) => archetype.id)
        .filter((id) => habitsByArchetype[id]?.length),
      ...(habitsByArchetype[ORPHAN_ARCHETYPE_ID] ? [ORPHAN_ARCHETYPE_ID] : []),
    ]

    return orderedArchetypeIds.map((archetypeId) => {
      const archetype =
        archetypeId === ORPHAN_ARCHETYPE_ID
          ? null
          : archetypesById[archetypeId]

      return {
        archetypeId,
        archetypeName: archetype?.name ?? 'Sin arquetipo',
        archetypeSummary: archetype?.summary ?? '',
        habits: habitsByArchetype[archetypeId] ?? [],
      }
    })
  }, [habits, archetypes, archetypesById])

  const completedCount = habits.filter((habit) => completedIds.has(habit.id)).length
  const progress = habits.length
    ? Math.round((completedCount / habits.length) * 100)
    : 0

  const toggleHabit = async (habitId) => {
    const habit = habits.find((item) => item.id === habitId)
    if (!habit || !user) return

    const wasCompleted = completedIds.has(habitId)

    runWithViewTransition(() => {
      setCompletedIds((current) => {
        const next = new Set(current)
        if (wasCompleted) {
          next.delete(habitId)
        } else {
          next.add(habitId)
        }
        return next
      })
    })
    setError(null)

    try {
      await setHabitCompleted(user.uid, {
        habitId,
        archetypeId: habit.archetypeId,
        dateKey: todayKey,
        completed: !wasCompleted,
      })
    } catch {
      setCompletedIds((current) => {
        const next = new Set(current)
        if (wasCompleted) {
          next.add(habitId)
        } else {
          next.delete(habitId)
        }
        return next
      })
      setError(SAVE_ERROR_MESSAGE)
    }
  }

  if (isLoading) {
    return <AuthLoadingScreen label="Cargando hábitos…" />
  }

  return (
    <PageView>
      <PageHeader
        title="Hoy"
        lead={`${formatToday()} — marca los hábitos que ya completaste.`}
      />

      {error && <Alert tone="error">{error}</Alert>}

      {habits.length > 0 && (
        <section className={habitStyles.todaySummary} aria-label="Progreso de hoy">
          <div className={habitStyles.summaryTopline}>
            <p className={habitStyles.progressLabel}>
              {completedCount} de {habits.length} hábitos completados
            </p>
            {topStreak > 0 && (
              <span
                className={habitStyles.streakBadge}
                title={`Racha más larga: ${topStreak} días`}
              >
                <PiFlameFill aria-hidden="true" />
                {topStreak} {topStreak === 1 ? 'día' : 'días'}
              </span>
            )}
          </div>
          <ProgressBar value={progress} label="Progreso de hábitos de hoy" />
          {progress === 100 ? (
            <span className={habitStyles.dayComplete}>
              <PiStarFour aria-hidden="true" />
              ¡Día completo! Cerraste todos tus hábitos de hoy.
            </span>
          ) : (
            <span className={habitStyles.muted}>{progress}% completado</span>
          )}
        </section>
      )}

      {habits.length === 0 ? (
        <EmptyState message="Aún no tienes hábitos registrados. Crea algunos en la pestaña Lista." />
      ) : (
        <div className={habitStyles.groupedList} aria-label="Hábitos de hoy por arquetipo">
          {groupedHabits.map((group) => (
            <HabitTodayGroup
              key={group.archetypeId}
              archetypeId={group.archetypeId}
              archetypeName={group.archetypeName}
              archetypeSummary={group.archetypeSummary}
              habits={group.habits}
              completedIds={completedIds}
              streaksByHabitId={streaksByHabitId}
              onToggleHabit={toggleHabit}
            />
          ))}
        </div>
      )}
    </PageView>
  )
}

export default HabitsHoy
