import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider, configurado } from '../firebase'
import { ADMIN_EMAILS } from '../config'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

const lista = (v) => (Array.isArray(v) ? v.map((x) => String(x).trim().toLowerCase()).filter(Boolean) : [])

// Decide o perfil pelo e-mail: admin > professor > aluno > sem acesso
export function perfilPorEmail(email, acesso) {
  const e = (email || '').toLowerCase()
  const dom = e.split('@')[1] || ''
  if (ADMIN_EMAILS.map((x) => x.toLowerCase()).includes(e)) return 'admin'
  if (!acesso) return null
  if (lista(acesso.dominiosProfessor).includes(dom) || lista(acesso.emailsProfessor).includes(e)) return 'professor'
  if (lista(acesso.dominiosAluno).includes(dom) || lista(acesso.emailsAluno).includes(e)) return 'aluno'
  return null
}

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ carregando: true, user: null, perfil: null, negado: false, erro: '' })

  useEffect(() => {
    if (!configurado) { setEstado((s) => ({ ...s, carregando: false })); return }
    return onAuthStateChanged(auth, async (user) => {
      if (!user) { setEstado({ carregando: false, user: null, perfil: null, negado: false, erro: '' }); return }
      try {
        const acessoSnap = await getDoc(doc(db, 'config', 'acesso'))
        const acesso = acessoSnap.exists() ? acessoSnap.data() : null
        const esperado = perfilPorEmail(user.email, acesso)
        if (!esperado) { setEstado({ carregando: false, user, perfil: null, negado: true, erro: '' }); return }
        const ref = doc(db, 'users', user.uid)
        const snap = await getDoc(ref)
        let perfil
        if (!snap.exists()) {
          perfil = { nome: user.displayName || user.email, email: user.email.toLowerCase(), role: esperado, criadoEm: serverTimestamp() }
          await setDoc(ref, perfil)
        } else {
          perfil = snap.data()
        }
        setEstado({ carregando: false, user, perfil: { uid: user.uid, ...perfil }, negado: false, erro: '' })
      } catch (e) {
        console.error(e)
        setEstado({ carregando: false, user, perfil: null, negado: true, erro: e.message })
      }
    })
  }, [])

  const entrar = async () => {
    try { await signInWithPopup(auth, googleProvider) }
    catch (e) { if (e.code !== 'auth/popup-closed-by-user') alert('Não foi possível entrar: ' + e.message) }
  }
  const sair = () => signOut(auth)

  return <Ctx.Provider value={{ ...estado, entrar, sair }}>{children}</Ctx.Provider>
}
