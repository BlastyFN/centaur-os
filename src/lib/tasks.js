import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'
import { getDateKey } from './habitLogs'

export const TASK_STATUSES = ['pendiente', 'en_progreso', 'completada']

export const TASK_URGENCIES = ['baja', 'media', 'alta']

export const TASK_STATUS_LABELS = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  completada: 'Completada',
}

export const TASK_URGENCY_LABELS = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
}

function tasksCollection(uid) {
  return collection(db, 'users', uid, 'tasks')
}

export function mapTaskDoc(docSnap) {
  const data = docSnap.data()

  return {
    id: docSnap.id,
    name: data.name ?? '',
    description: data.description ?? null,
    projectId: data.projectId ?? '',
    status: data.status ?? 'pendiente',
    urgency: data.urgency ?? null,
    dueDate: data.dueDate ?? null,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  }
}

export function isTaskOverdue(task, todayKey = getDateKey()) {
  if (!task.dueDate || task.status === 'completada') return false
  return task.dueDate < todayKey
}

export function subscribeUserTasks(uid, onData, onError) {
  const tasksQuery = query(tasksCollection(uid), orderBy('createdAt', 'desc'))

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapTaskDoc))
    },
    onError,
  )
}

export function subscribeProjectTasks(uid, projectId, onData, onError) {
  const tasksQuery = query(
    tasksCollection(uid),
    where('projectId', '==', projectId),
    orderBy('createdAt', 'desc'),
  )

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapTaskDoc))
    },
    onError,
  )
}

export async function createTask(
  uid,
  { name, description, projectId, status = 'pendiente', urgency, dueDate },
) {
  const now = serverTimestamp()

  const docRef = await addDoc(tasksCollection(uid), {
    name: name.trim(),
    description: description?.trim() || null,
    projectId,
    status,
    urgency: urgency || null,
    dueDate: dueDate || null,
    createdAt: now,
    updatedAt: now,
  })

  return docRef.id
}

export async function updateTask(
  uid,
  taskId,
  { name, description, projectId, status, urgency, dueDate },
) {
  const taskRef = doc(db, 'users', uid, 'tasks', taskId)

  await updateDoc(taskRef, {
    name: name.trim(),
    description: description?.trim() || null,
    projectId,
    status,
    urgency: urgency || null,
    dueDate: dueDate || null,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteTask(uid, taskId) {
  await deleteDoc(doc(db, 'users', uid, 'tasks', taskId))
}

export async function deleteTasksForProject(uid, projectId) {
  const tasksQuery = query(
    tasksCollection(uid),
    where('projectId', '==', projectId),
  )
  const snapshot = await getDocs(tasksQuery)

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
