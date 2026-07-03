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
import { deleteTasksForProject } from './tasks'

function projectsCollection(uid) {
  return collection(db, 'users', uid, 'projects')
}

export function mapProjectDoc(docSnap) {
  const data = docSnap.data()

  return {
    id: docSnap.id,
    name: data.name ?? '',
    description: data.description ?? '',
    archetypeId: data.archetypeId ?? '',
    active: data.active ?? true,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  }
}

export function subscribeUserProjects(uid, onData, onError) {
  const projectsQuery = query(
    projectsCollection(uid),
    orderBy('createdAt', 'desc'),
  )

  return onSnapshot(
    projectsQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapProjectDoc))
    },
    onError,
  )
}

export async function createProject(
  uid,
  { name, description, archetypeId, active = true },
) {
  const now = serverTimestamp()

  const docRef = await addDoc(projectsCollection(uid), {
    name: name.trim(),
    description: description.trim(),
    archetypeId,
    active: !!active,
    createdAt: now,
    updatedAt: now,
  })

  return docRef.id
}

export async function updateProject(
  uid,
  projectId,
  { name, description, archetypeId, active },
) {
  const projectRef = doc(db, 'users', uid, 'projects', projectId)

  await updateDoc(projectRef, {
    name: name.trim(),
    description: description.trim(),
    archetypeId,
    active: !!active,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteProject(uid, projectId) {
  await deleteTasksForProject(uid, projectId)
  await deleteDoc(doc(db, 'users', uid, 'projects', projectId))
}
