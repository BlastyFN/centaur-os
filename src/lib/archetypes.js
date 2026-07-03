import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'

function archetypesCollection(uid) {
  return collection(db, 'users', uid, 'archetypes')
}

export function mapArchetypeDoc(docSnap) {
  const data = docSnap.data()

  return {
    id: docSnap.id,
    name: data.name ?? '',
    summary: data.summary ?? '',
    description: data.description ?? '',
    image: data.image ?? null,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  }
}

export function subscribeUserArchetypes(uid, onData, onError) {
  const archetypesQuery = query(
    archetypesCollection(uid),
    orderBy('createdAt', 'desc'),
  )

  return onSnapshot(
    archetypesQuery,
    (snapshot) => {
      onData(snapshot.docs.map(mapArchetypeDoc))
    },
    onError,
  )
}

export async function createArchetype(uid, { name, summary, description }) {
  const now = serverTimestamp()

  const docRef = await addDoc(archetypesCollection(uid), {
    name: name.trim(),
    summary: summary.trim(),
    description: description.trim(),
    image: null,
    createdAt: now,
    updatedAt: now,
  })

  return docRef.id
}

export async function updateArchetype(
  uid,
  archetypeId,
  { name, summary, description },
) {
  const archetypeRef = doc(db, 'users', uid, 'archetypes', archetypeId)

  await updateDoc(archetypeRef, {
    name: name.trim(),
    summary: summary.trim(),
    description: description.trim(),
    updatedAt: serverTimestamp(),
  })
}
