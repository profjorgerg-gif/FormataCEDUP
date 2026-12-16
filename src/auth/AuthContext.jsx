import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, limit, query, setDoc, updateDoc, where, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider, configurado } from '../firebase'
import { ADMIN_EMAILS } from '../config'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export const PERFIS = { admin: 'Administrador', coordenador: 'Coordenador(a)', professor: 'Professor(a)', aluno: 'Aluno(a)' }
// "professor.silva@gmail.com" -> "pr•••@gmail.com"
export const mascararEmail = (e) => { const [u, d] = String(e || '').toLowerCase().split('@'); return `${u.slice(0, 2)}•••@${d || ''}` }
function erroAcesso(titulo, detalhe = '', tipo = '') { const e = new Error(titulo); e.detalhe = detalhe; e.tipo = tipo; return e }
export const normMatricula = (m) => String(m || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase()
const ehAdminEmail = (email) => ADMIN_EMAILS.map((x) => x.toLowerCase()).includes(String(email || '').toLowerCase())

// Cria o perfil do usuário a partir da matrícula já vinculada à conta Google
async function criarPerfil(user, mat) {
  const perfil = {
    nome: mat.nome, email: user.email.toLowerCase(), role: mat.status, matricula: mat.matricula, criadoEm: serverTimestamp(),
  }
  await setDoc(doc(db, 'users', user.uid), perfil)
  return perfil
}

// Alunos: carrega as turmas em que o professor os cadastrou
async function comTurmas(perfil) {
  if (perfil.role !== 'aluno' || !perfil.matricula) return perfil
  try {
    const s = await getDoc(doc(db, 'matriculas', perfil.matricula))
    const t = s.exists() ? s.data().turmas || {} : {}
    return { ...perfil, turmas: Object.entries(t).map(([id, v]) => ({ id, ...v })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) }
  } catch { return { ...perfil, turmas: [] } }
}

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ carregando: true, user: null, perfil: null, negado: false, precisaMatricula: false, erro: '' })

  async function carregar(user) {
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (snap.exists()) return comTurmas({ uid: user.uid, ...snap.data() })
    if (ehAdminEmail(user.email)) {
      const perfil = { nome: user.displayName || user.email, email: user.email.toLowerCase(), role: 'admin', criadoEm: serverTimestamp() }
      await setDoc(ref, perfil)
      return { uid: user.uid, ...perfil }
    }
    // Matrícula já vinculada a esta conta (ex.: primeiro acesso interrompido)
    const q = await getDocs(query(collection(db, 'matriculas'), where('uid', '==', user.uid), limit(1)))
    if (!q.empty) return comTurmas({ uid: user.uid, ...(await criarPerfil(user, q.docs[0].data())) })
    return null
  }

  useEffect(() => {
    if (!configurado) { setEstado((s) => ({ ...s, carregando: false })); return }
    return onAuthStateChanged(auth, async (user) => {
      if (!user) { setEstado({ carregando: false, user: null, perfil: null, negado: false, precisaMatricula: false, erro: '' }); return }
      try {
        const perfil = await carregar(user)
        setEstado({ carregando: false, user, perfil, negado: false, precisaMatricula: !perfil, erro: '' })
      } catch (e) {
        console.error(e)
        setEstado({ carregando: false, user, perfil: null, negado: true, precisaMatricula: false, erro: e.message })
      }
    })
  }, [])

  // Primeiro acesso de professor/coordenador: confirma a matrícula cadastrada pelo administrador
  const confirmarMatricula = async (valor) => {
    const user = estado.user
    const id = normMatricula(valor)
    if (!id) throw erroAcesso('Digite a sua matrícula.')

    // Ajuda a explicar o motivo quando a matrícula não pode ser usada nesta conta
    const recusar = async () => {
      let vinc = null
      try { const v = await getDoc(doc(db, 'vinculos', id)); vinc = v.exists() ? v.data() : null } catch { /* */ }
      if (vinc) {
        throw erroAcesso(`Esta matrícula já está vinculada a outra conta Google (${vinc.emailMascarado}).`,
          'Entre com a mesma conta Google usada no primeiro acesso. Se você não tem mais acesso a ela, peça ao administrador do sistema para desvincular a matrícula.', 'outraConta')
      }
      throw erroAcesso('Matrícula não cadastrada ou ainda não liberada.',
        'Professores e coordenadores: entrem em contato com o administrador do sistema para liberar o cadastro. Alunos: procurem o professor da turma. Confira também se o número foi digitado corretamente.', 'naoLiberada')
    }
    let snap
    try { snap = await getDoc(doc(db, 'matriculas', id)) } catch { return recusar() }
    if (!snap.exists()) return recusar()
    const mat = snap.data()
    if (mat.uid && mat.uid !== user.uid) return recusar()
    if (!mat.uid) {
      await updateDoc(snap.ref, { uid: user.uid, email: user.email.toLowerCase(), vinculadoEm: serverTimestamp() })
      try { await setDoc(doc(db, 'vinculos', id), { emailMascarado: mascararEmail(user.email), em: serverTimestamp() }) } catch (e) { console.error(e) }
    }
    const perfil = await comTurmas({ uid: user.uid, ...(await criarPerfil(user, { ...mat, matricula: id })) })
    setEstado({ carregando: false, user, perfil, negado: false, precisaMatricula: false, erro: '' })
  }

  const entrar = async () => {
    try { await signInWithPopup(auth, googleProvider) }
    catch (e) { if (e.code !== 'auth/popup-closed-by-user') alert('Não foi possível entrar: ' + e.message) }
  }
  const sair = () => { alternarModoAluno(false); signOut(auth) }

  // ---------- "Ver como aluno": ambiente de teste para professor/administrador ----------
  const [modoAluno, setModoAluno] = useState(() => { try { return sessionStorage.getItem('fc-modo-aluno') === '1' } catch { return false } })
  const [turmasTeste, setTurmasTeste] = useState([])
  const podeVerComoAluno = ['professor', 'admin'].includes(estado.perfil?.role)
  const ativo = modoAluno && podeVerComoAluno
  useEffect(() => {
    if (!ativo) return
    getDocs(query(collection(db, 'turmas'), where('professorUid', '==', estado.perfil.uid)))
      .then((s) => setTurmasTeste(s.docs.map((d) => ({ id: d.id, nome: d.data().nome, professorUid: estado.perfil.uid, professorNome: estado.perfil.nome }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))))
      .catch(() => setTurmasTeste([]))
  }, [ativo, estado.perfil?.uid]) // eslint-disable-line
  function alternarModoAluno(v) {
    setModoAluno(v)
    try { v ? sessionStorage.setItem('fc-modo-aluno', '1') : sessionStorage.removeItem('fc-modo-aluno') } catch { /* */ }
    if (location.hash !== '#/') location.hash = '#/'
  }
  const perfil = ativo
    ? { ...estado.perfil, role: 'aluno', papelReal: estado.perfil.role, teste: true, turmas: turmasTeste }
    : estado.perfil

  return (
    <Ctx.Provider value={{ ...estado, perfil, entrar, sair, confirmarMatricula, modoAluno: ativo, podeVerComoAluno, alternarModoAluno }}>
      {children}
    </Ctx.Provider>
  )
}
