import { useEffect, useState } from 'react'
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore'
import { db } from '../firebase'
import { PADRAO_ESCOLA } from '../config'

// ---------- Configurações da escola (cabeçalho, nome, cidade) ----------
export function useEscola() {
  const [escola, setEscola] = useState(PADRAO_ESCOLA)
  useEffect(() => onSnapshot(doc(db, 'config', 'escola'), (s) => {
    setEscola(s.exists() ? { ...PADRAO_ESCOLA, ...s.data() } : PADRAO_ESCOLA)
  }, () => {}), [])
  return escola
}
export const salvarEscola = (dados) => setDoc(doc(db, 'config', 'escola'), dados, { merge: true })

// ---------- Cadastro de professores e coordenadores (por matrícula) ----------
const normMat = (m) => String(m || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase()

export function useMatriculas() {
  const [lista, setLista] = useState(null)
  useEffect(() => onSnapshot(collection(db, 'matriculas'), (s) => {
    setLista(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR')))
  }, (e) => { console.error(e); setLista([]) }), [])
  return lista
}

export async function criarMatricula({ matricula, nome, status }) {
  const id = normMat(matricula)
  if (!id) throw new Error('Informe a matrícula.')
  const ref = doc(db, 'matriculas', id)
  if ((await getDoc(ref)).exists()) throw new Error(`A matrícula ${id} já está cadastrada.`)
  await setDoc(ref, { matricula: id, nome: nome.trim(), status, uid: null, email: null, criadoEm: serverTimestamp() })
}

// Altera nome/status; se a matrícula já estiver vinculada, atualiza também o perfil do usuário
export async function atualizarMatricula(m, { nome, status }) {
  await updateDoc(doc(db, 'matriculas', m.id), { nome: nome.trim(), status })
  if (m.uid) await updateDoc(doc(db, 'users', m.uid), { nome: nome.trim(), role: status })
}

// Libera a matrícula para ser vinculada a outra conta Google (e retira o acesso da conta atual)
export async function desvincularMatricula(m) {
  if (m.uid) await deleteDoc(doc(db, 'users', m.uid))
  await updateDoc(doc(db, 'matriculas', m.id), { uid: null, email: null, vinculadoEm: null })
}

export async function excluirMatricula(m) {
  if (m.uid) await deleteDoc(doc(db, 'users', m.uid))
  await deleteDoc(doc(db, 'matriculas', m.id))
}

export async function lerAcesso() {
  const s = await getDoc(doc(db, 'config', 'acesso'))
  return s.exists() ? s.data() : { dominiosAluno: [], dominiosProfessor: [], emailsAluno: [], emailsProfessor: [] }
}
export const salvarAcesso = (dados) => setDoc(doc(db, 'config', 'acesso'), dados)

// ---------- Usuários ----------
export async function listarUsuarios() {
  const s = await getDocs(collection(db, 'users'))
  return s.docs.map((d) => ({ uid: d.id, ...d.data() })).sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'))
}
export async function listarProfessores() {
  const s = await getDocs(query(collection(db, 'users'), where('role', 'in', ['professor', 'admin'])))
  return s.docs.map((d) => ({ uid: d.id, ...d.data() })).sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'))
}
export const alterarPerfil = (uid, role) => updateDoc(doc(db, 'users', uid), { role })
export const excluirUsuario = (uid) => deleteDoc(doc(db, 'users', uid))

// ---------- Trabalhos ----------
export function useMeusTrabalhos(uid) {
  const [lista, setLista] = useState(null)
  useEffect(() => {
    if (!uid) return
    return onSnapshot(query(collection(db, 'documents'), where('ownerUid', '==', uid)), (s) => {
      setLista(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0)))
    }, (e) => { console.error(e); setLista([]) })
  }, [uid])
  return lista
}

export function useParaRevisar(uid) {
  const [lista, setLista] = useState(null)
  useEffect(() => {
    if (!uid) return
    return onSnapshot(query(collection(db, 'documents'), where('reviewerUid', '==', uid)), (s) => {
      setLista(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0)))
    }, (e) => { console.error(e); setLista([]) })
  }, [uid])
  return lista
}

// Todos os trabalhos (coordenação e administração; somente leitura)
export function useTodosTrabalhos() {
  const [lista, setLista] = useState(null)
  useEffect(() => onSnapshot(collection(db, 'documents'), (s) => {
    setLista(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0)))
  }, (e) => { console.error(e); setLista([]) }), [])
  return lista
}

export async function criarTrabalho(dados, perfil) {
  const r = await addDoc(collection(db, 'documents'), {
    ...dados,
    ownerUid: perfil.uid, ownerNome: perfil.nome, ownerEmail: perfil.email,
    reviewerUid: null, reviewerNome: '', reviewNote: '',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
  return r.id
}

export function useTrabalho(id) {
  const [estado, setEstado] = useState({ carregando: true, dados: null, erro: '' })
  useEffect(() => onSnapshot(doc(db, 'documents', id), (s) => {
    setEstado({ carregando: false, dados: s.exists() ? { id: s.id, ...s.data() } : null, erro: s.exists() ? '' : 'Trabalho não encontrado.' })
  }, (e) => setEstado({ carregando: false, dados: null, erro: e.code === 'permission-denied' ? 'Você não tem permissão para abrir este trabalho.' : e.message })), [id])
  return estado
}

export const atualizarTrabalho = (id, campos) => updateDoc(doc(db, 'documents', id), { ...campos, updatedAt: serverTimestamp() })
export const revisarTrabalho = (id, campos) => updateDoc(doc(db, 'documents', id), { ...campos, reviewedAt: serverTimestamp() })
export const excluirTrabalho = (id) => deleteDoc(doc(db, 'documents', id))

// ---------- Comentários ----------
export function useComentarios(docId) {
  const [lista, setLista] = useState([])
  useEffect(() => onSnapshot(query(collection(db, 'documents', docId, 'comments'), orderBy('criadoEm', 'asc')),
    (s) => setLista(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setLista([])), [docId])
  return lista
}
export const comentar = (docId, c) => addDoc(collection(db, 'documents', docId, 'comments'), { ...c, resolvido: false, criadoEm: serverTimestamp() })
export const resolverComentario = (docId, id, resolvido) => updateDoc(doc(db, 'documents', docId, 'comments', id), { resolvido })
export const apagarComentario = (docId, id) => deleteDoc(doc(db, 'documents', docId, 'comments', id))
