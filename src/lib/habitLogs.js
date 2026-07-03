import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'

function habitLogsCollection(uid) {
  return collection(db, 'users', uid, 'habitLogs')
}

export function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getCurrentMonth(date = new Date()) {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  }
}

export function isSameMonth(a, b) {
  return a.year === b.year && a.month === b.month
}

export function isMonthBefore(a, b) {
  if (a.year !== b.year) return a.year < b.year
  return a.month < b.month
}

export function getMonthStartKey(year, month) {
  return `${year}-${String(month).padStart(2, '0')}-01`
}

export function getMonthEndKey(year, month) {
  const lastDay = new Date(year, month, 0).getDate()
  return `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
}

export function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

export function getDateKeyForDay(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function getDateKeyOffset(dateKey, deltaDays) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day + deltaDays)
  return getDateKey(date)
}

/**
 * Cuenta dias consecutivos completados terminando en hoy. Si hoy aun no esta
 * completado, la racha sigue viva desde ayer. Se detiene al primer dia sin
 * registro en el Set (limitado por la ventana de historial cargada).
 */
export function computeCurrentStreak(completedDatesSet, todayKey = getDateKey()) {
  if (!completedDatesSet || completedDatesSet.size === 0) return 0

  let streak = 0
  let cursor = completedDatesSet.has(todayKey)
    ? todayKey
    : getDateKeyOffset(todayKey, -1)

  while (completedDatesSet.has(cursor)) {
    streak += 1
    cursor = getDateKeyOffset(cursor, -1)
  }

  return streak
}

export function formatMonthLabel(year, month) {
  const label = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, 1))

  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function getLogLookupKey(habitId, dateKey) {
  return `${habitId}_${dateKey}`
}

export function canToggleHabitOnDate(dateKey, todayKey = getDateKey()) {
  return dateKey <= todayKey
}

const WEEKDAY_INITIALS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export function getWeekdayIndex(year, month, day) {
  return new Date(year, month - 1, day).getDay()
}

export function getWeekdayInitial(year, month, day) {
  return WEEKDAY_INITIALS[getWeekdayIndex(year, month, day)]
}

export function isWeekStart(year, month, day) {
  return getWeekdayIndex(year, month, day) === 0
}

export function isWeekEnd(year, month, day) {
  return getWeekdayIndex(year, month, day) === 6
}

export function getHabitLogId(habitId, dateKey) {
  return `${habitId}_${dateKey}`
}

export function mapHabitLogDoc(docSnap) {
  const data = docSnap.data()

  return {
    id: docSnap.id,
    habitId: data.habitId ?? '',
    archetypeId: data.archetypeId ?? '',
    date: data.date ?? '',
    completedAt: data.completedAt ?? null,
  }
}

export function subscribeHabitLogsForDate(uid, dateKey, onData, onError) {
  const logsQuery = query(
    habitLogsCollection(uid),
    where('date', '==', dateKey),
  )

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapHabitLogDoc))
    },
    onError,
  )
}

export function subscribeHabitLogsForRange(
  uid,
  startKey,
  endKey,
  onData,
  onError,
) {
  const logsQuery = query(
    habitLogsCollection(uid),
    where('date', '>=', startKey),
    where('date', '<=', endKey),
  )

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapHabitLogDoc))
    },
    onError,
  )
}

export async function deleteHabitLogsForHabit(uid, habitId) {
  const logsQuery = query(
    habitLogsCollection(uid),
    where('habitId', '==', habitId),
  )
  const snapshot = await getDocs(logsQuery)

  if (snapshot.empty) return

  const batchSize = 500

  for (let index = 0; index < snapshot.docs.length; index += batchSize) {
    const batch = writeBatch(db)

    snapshot.docs.slice(index, index + batchSize).forEach((docSnap) => {
      batch.delete(docSnap.ref)
    })

    await batch.commit()
  }
}

export async function setHabitCompleted(
  uid,
  { habitId, archetypeId, dateKey = getDateKey(), completed },
) {
  const logId = getHabitLogId(habitId, dateKey)
  const logRef = doc(db, 'users', uid, 'habitLogs', logId)

  if (completed) {
    await setDoc(logRef, {
      habitId,
      archetypeId,
      date: dateKey,
      completedAt: serverTimestamp(),
    })
  } else {
    await deleteDoc(logRef)
  }
}
