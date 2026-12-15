import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { firebaseConfig } from './firebaseConfig'

export const configurado = !String(firebaseConfig.apiKey).includes('COLE-AQUI')
export const app = configurado ? initializeApp(firebaseConfig) : null
export const auth = configurado ? getAuth(app) : null
export const db = configurado ? getFirestore(app) : null
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
