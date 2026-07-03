import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyAwsYxmFBvPKfxgJ007hVsnKb-Bf7FZMvQ',
  authDomain: 'centauros-f6024.firebaseapp.com',
  projectId: 'centauros-f6024',
  storageBucket: 'centauros-f6024.firebasestorage.app',
  messagingSenderId: '63117458020',
  appId: '1:63117458020:web:d8e6eef8f1ccc6ef71fd71',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
