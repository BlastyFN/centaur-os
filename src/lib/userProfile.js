import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'

const VALID_THEMES = ['light', 'dark']

function normalizeTheme(value) {
  return VALID_THEMES.includes(value) ? value : null
}

function mapProfileData(data, fallbackEmail = '') {
  return {
    fullName: data.fullName ?? null,
    alias: data.alias ?? null,
    manifesto: data.manifesto ?? null,
    theme: normalizeTheme(data.theme),
    email: data.email ?? fallbackEmail,
  }
}

/**
 * Sincroniza users/{uid} al iniciar sesión.
 */
export async function syncUserProfile(firebaseUser) {
  const userRef = doc(db, 'users', firebaseUser.uid)
  const snap = await getDoc(userRef)
  const now = serverTimestamp()
  const email = firebaseUser.email ?? ''

  if (!snap.exists()) {
    await setDoc(userRef, {
      fullName: null,
      alias: null,
      manifesto: null,
      theme: null,
      email,
      createdAt: now,
      lastLoginAt: now,
    })

    return mapProfileData(
      { fullName: null, alias: null, manifesto: null, theme: null, email },
      email,
    )
  }

  const data = snap.data()
  await updateDoc(userRef, { lastLoginAt: now })

  return mapProfileData(data, email)
}

/**
 * Guarda nombre completo, alias y manifiesto en users/{uid}.
 */
export async function saveUserProfile(uid, { fullName, alias, manifesto }) {
  const userRef = doc(db, 'users', uid)

  const payload = {
    fullName: fullName.trim() || null,
    alias: alias.trim() || null,
    manifesto: manifesto.trim() || null,
  }

  await updateDoc(userRef, payload)

  return {
    fullName: payload.fullName,
    alias: payload.alias,
    manifesto: payload.manifesto,
  }
}

/**
 * Guarda la preferencia de tema (light | dark) en users/{uid}.
 */
export async function saveUserTheme(uid, theme) {
  const normalized = normalizeTheme(theme)
  if (!normalized) return

  const userRef = doc(db, 'users', uid)
  await updateDoc(userRef, { theme: normalized })
}

export { mapProfileData }

