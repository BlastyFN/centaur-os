import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'
import { deleteHabitLogsForHabit } from './habitLogs'

function habitsCollection(uid) {
  return collection(db, 'users', uid, 'habits')
}

export function mapHabitDoc(docSnap) {
  const data = docSnap.data()

  return {
    id: docSnap.id,
    name: data.name ?? '',
    description: data.description ?? '',
    strategies: data.strategies ?? '',
    archetypeId: data.archetypeId ?? '',
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  }
}

export function subscribeUserHabits(uid, onData, onError) {
  const habitsQuery = query(
    habitsCollection(uid),
    orderBy('createdAt', 'desc'),
  )

  return onSnapshot(
    habitsQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapHabitDoc))
    },
    onError,
  )
}

export async function createHabit(
  uid,
  { name, description, strategies, archetypeId },
) {
  const now = serverTimestamp()

  const docRef = await addDoc(habitsCollection(uid), {
    name: name.trim(),
    description: description.trim(),
    strategies: strategies.trim(),
    archetypeId,
    createdAt: now,
    updatedAt: now,
  })

  return docRef.id
}

export async function updateHabit(
  uid,
  habitId,
  { name, description, strategies, archetypeId },
) {
  const habitRef = doc(db, 'users', uid, 'habits', habitId)

  await updateDoc(habitRef, {
    name: name.trim(),
    description: description.trim(),
    strategies: strategies.trim(),
    archetypeId,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteHabit(uid, habitId) {
  await deleteHabitLogsForHabit(uid, habitId)
  await deleteDoc(doc(db, 'users', uid, 'habits', habitId))
}
