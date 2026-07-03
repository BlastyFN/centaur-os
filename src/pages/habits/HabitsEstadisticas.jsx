import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import AuthLoadingScreen from '../../components/ui/AuthLoadingScreen'
import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import Alert from '../../components/ui/Alert'
import EmptyState from '../../components/ui/EmptyState'
import Card from '../../components/ui/Card'
import { Select } from '../../components/ui/Field'
import {
  computeCurrentStreak,
  getDateKey,
  getDateKeyOffset,
  subscribeHabitLogsForRange,
} from '../../lib/habitLogs'
import { subscribeUserHabits } from '../../lib/habits'
import { useAuth } from '../../context/AuthContext'
import styles from './HabitsEstadisticas.module.css'

const CompletionCalendar = lazy(
  () => import('../../components/habits/charts/CompletionCalendar'),
)
const CompletionTrend = lazy(
  () => import('../../components/habits/charts/CompletionTrend'),
)
const HabitRanking = lazy(() => import('../../components/habits/charts/HabitRanking'))

const HISTORY_DAYS = 365
const PERIOD_OPTIONS = [
  { value: '30', label: 'Últimos 30 días' },
  { value: '90', label: 'Últimos 90 días' },
  { value: '365', label: 'Último año' },
]

const LOAD_ERROR_MESSAGE =
  'No se pudieron cargar las estadísticas. Intenta de nuevo más tarde.'

function getMondayOfWeek(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const dayOfWeek = date.getDay()
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  return getDateKeyOffset(dateKey, diff)
}

function formatWeekLabel(weekStartKey) {
  const [year, month, day] = weekStartKey.split('-').map(Number)
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day))
}

function countDaysInclusive(startKey, endKey) {
  let count = 0
  let cursor = startKey
  while (cursor <= endKey) {
    count += 1
    cursor = getDateKeyOffset(cursor, 1)
  }
  return count
}

function filterLogsInRange(logs, startKey, endKey) {
  return logs.filter((log) => log.date >= startKey && log.date <= endKey)
}

function buildCalendarData(logs) {
  const countsByDay = new Map()

  for (const log of logs) {
    countsByDay.set(log.date, (countsByDay.get(log.date) ?? 0) + 1)
  }

  return Array.from(countsByDay.entries()).map(([day, value]) => ({ day, value }))
}

function buildWeeklyTrend(logs, habitCount, startKey, endKey) {
  if (habitCount === 0) return [{ id: 'Cumplimiento', data: [] }]

  const completionsByDay = new Map()
  for (const log of logs) {
    if (log.date < startKey || log.date > endKey) continue
    completionsByDay.set(log.date, (completionsByDay.get(log.date) ?? 0) + 1)
  }

  const weeks = new Map()
  let cursor = startKey
  while (cursor <= endKey) {
    const weekStart = getMondayOfWeek(cursor)
    if (!weeks.has(weekStart)) {
      weeks.set(weekStart, { completions: 0, days: 0 })
    }
    const week = weeks.get(weekStart)
    week.completions += completionsByDay.get(cursor) ?? 0
    week.days += 1
    cursor = getDateKeyOffset(cursor, 1)
  }

  const data = Array.from(weeks.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, { completions, days }]) => ({
      x: formatWeekLabel(weekStart),
      y: Math.round((completions / (habitCount * days)) * 100),
    }))

  return [{ id: 'Cumplimiento', data }]
}

function buildHabitRanking(logs, habits) {
  const counts = habits.map((habit) => ({
    habit: habit.name,
    cumplimientos: logs.filter((log) => log.habitId === habit.id).length,
  }))

  return counts.sort((a, b) => b.cumplimientos - a.cumplimientos)
}

function buildStreaksByHabitId(logs, habits, todayKey) {
  const datesByHabit = new Map()

  for (const log of logs) {
    if (!datesByHabit.has(log.habitId)) {
      datesByHabit.set(log.habitId, new Set())
    }
    datesByHabit.get(log.habitId).add(log.date)
  }

  const result = {}
  for (const habit of habits) {
    result[habit.id] = computeCurrentStreak(
      datesByHabit.get(habit.id) ?? new Set(),
      todayKey,
    )
  }
  return result
}

function ChartFallback() {
  return <div className={styles.chartFallback}>Cargando gráfica…</div>
}

function HabitsEstadisticas() {
  const { user } = useAuth()
  const todayKey = getDateKey()
  const historyStartKey = getDateKeyOffset(todayKey, -(HISTORY_DAYS - 1))

  const [habits, setHabits] = useState([])
  const [historyLogs, setHistoryLogs] = useState([])
  const [periodDays, setPeriodDays] = useState('90')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const periodStartKey = getDateKeyOffset(todayKey, -(Number(periodDays) - 1))

  useEffect(() => {
    if (!user) return undefined

    let habitsReady = false
    let logsReady = false

    const maybeFinishLoading = () => {
      if (habitsReady && logsReady) {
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

    const unsubscribeHistory = subscribeHabitLogsForRange(
      user.uid,
      historyStartKey,
      todayKey,
      (data) => {
        setHistoryLogs(data)
        logsReady = true
        maybeFinishLoading()
      },
      () => {
        setHistoryLogs([])
        logsReady = true
        maybeFinishLoading()
        setError(LOAD_ERROR_MESSAGE)
      },
    )

    return () => {
      unsubscribeHabits()
      unsubscribeHistory()
      setHabits([])
      setHistoryLogs([])
      setIsLoading(true)
    }
  }, [user, historyStartKey, todayKey])

  const periodLogs = useMemo(
    () => filterLogsInRange(historyLogs, periodStartKey, todayKey),
    [historyLogs, periodStartKey, todayKey],
  )

  const calendarData = useMemo(
    () => buildCalendarData(historyLogs),
    [historyLogs],
  )

  const trendData = useMemo(
    () => buildWeeklyTrend(periodLogs, habits.length, periodStartKey, todayKey),
    [periodLogs, habits.length, periodStartKey, todayKey],
  )

  const rankingData = useMemo(
    () => buildHabitRanking(periodLogs, habits),
    [periodLogs, habits],
  )

  const streaksByHabitId = useMemo(
    () => buildStreaksByHabitId(historyLogs, habits, todayKey),
    [historyLogs, habits, todayKey],
  )

  const kpis = useMemo(() => {
    const habitCount = habits.length
    const daysInPeriod = countDaysInclusive(periodStartKey, todayKey)
    const totalCompletions = periodLogs.length
    const activeDays = new Set(periodLogs.map((log) => log.date)).size
    const bestStreak = Object.values(streaksByHabitId).reduce(
      (max, value) => Math.max(max, value),
      0,
    )
    const completionRate = habitCount
      ? Math.round((totalCompletions / (habitCount * daysInPeriod)) * 100)
      : 0

    return { totalCompletions, activeDays, bestStreak, completionRate, daysInPeriod }
  }, [habits.length, periodLogs, periodStartKey, todayKey, streaksByHabitId])

  const periodLabel =
    PERIOD_OPTIONS.find((option) => option.value === periodDays)?.label ?? ''

  if (isLoading) {
    return <AuthLoadingScreen label="Cargando estadísticas…" />
  }

  return (
    <PageView>
      <PageHeader
        title="Estadísticas"
        lead="Visualiza tu progreso y patrones de cumplimiento."
        actions={
          <div className={styles.periodField}>
            <span className={styles.periodLabel} id="stats-period-label">
              Periodo
            </span>
            <Select
              className={styles.periodSelect}
              value={periodDays}
              onChange={(event) => setPeriodDays(event.target.value)}
              aria-labelledby="stats-period-label"
            >
              {PERIOD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      {error && <Alert tone="error">{error}</Alert>}

      {habits.length === 0 ? (
        <EmptyState message="Aún no tienes hábitos registrados. Crea algunos en la pestaña Lista para ver estadísticas." />
      ) : (
        <>
          <section className={styles.kpiGrid} aria-label="Indicadores clave">
            <Card className={styles.kpiCard}>
              <p className={styles.kpiLabel}>Cumplimientos</p>
              <p className={styles.kpiValue}>{kpis.totalCompletions}</p>
              <p className={styles.kpiHint}>{periodLabel}</p>
            </Card>
            <Card className={styles.kpiCard}>
              <p className={styles.kpiLabel}>Mejor racha</p>
              <p className={styles.kpiValue}>{kpis.bestStreak}</p>
              <p className={styles.kpiHint}>
                {kpis.bestStreak === 1 ? 'día consecutivo' : 'días consecutivos'}
              </p>
            </Card>
            <Card className={styles.kpiCard}>
              <p className={styles.kpiLabel}>Días activos</p>
              <p className={styles.kpiValue}>{kpis.activeDays}</p>
              <p className={styles.kpiHint}>de {kpis.daysInPeriod} en el periodo</p>
            </Card>
            <Card className={styles.kpiCard}>
              <p className={styles.kpiLabel}>% cumplimiento</p>
              <p className={styles.kpiValue}>{kpis.completionRate}%</p>
              <p className={styles.kpiHint}>promedio del periodo</p>
            </Card>
          </section>

          <div className={styles.chartsGrid}>
            <section
              className={`${styles.chartSection} ${styles.chartSectionFull}`}
              aria-label="Mapa de calor anual"
            >
              <Card className={styles.chartCard}>
                <h3>Actividad anual</h3>
                <div className={styles.chartContainerCalendar}>
                  <Suspense fallback={<ChartFallback />}>
                    <CompletionCalendar
                      data={calendarData}
                      from={historyStartKey}
                      to={todayKey}
                    />
                  </Suspense>
                </div>
              </Card>
            </section>

            <section className={styles.chartSection} aria-label="Tendencia semanal">
              <Card className={styles.chartCard}>
                <h3>Tendencia semanal</h3>
                <div className={styles.chartContainer}>
                  <Suspense fallback={<ChartFallback />}>
                    <CompletionTrend data={trendData} />
                  </Suspense>
                </div>
              </Card>
            </section>

            <section className={styles.chartSection} aria-label="Ranking por hábito">
              <Card
                className={styles.chartCard}
                style={{ '--ranking-rows': rankingData.length }}
              >
                <h3>Ranking por hábito</h3>
                <div className={styles.chartContainerRanking}>
                  <Suspense fallback={<ChartFallback />}>
                    <HabitRanking data={rankingData} />
                  </Suspense>
                </div>
              </Card>
            </section>
          </div>
        </>
      )}
    </PageView>
  )
}

export default HabitsEstadisticas
