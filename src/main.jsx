import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import './index.css'
import { AuthProvider, useAuth, PERFIS } from './auth/AuthContext'
import { useState } from 'react'
import { configurado } from './firebase'
import { APP_NOME } from './config'
import Inicio from './pages/Inicio'
import Trabalho from './pages/Trabalho'
import Visualizar from './pages/Visualizar'
import Admin from './pages/Admin'
import Ajuda from './pages/Ajuda'
import { Turmas, TurmaDetalhe } from './pages/Turmas'
import Tutoriais from './pages/Tutoriais'

function Topo() {
  const { perfil, sair, modoAluno, podeVerComoAluno, alternarModoAluno } = useAuth()
  return (
    <>
    {modoAluno && (
      <div className="bg-amber-400 text-sm text-amber-950">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
          <span><b>Ver como aluno · ambiente de teste.</b> Os trabalhos criados aqui ficam marcados como teste e não aparecem para a coordenação. Você pode enviá-los para você mesmo revisar.</span>
          <button onClick={() => alternarModoAluno(false)} className="ml-auto rounded bg-amber-950 px-3 py-1 font-medium text-white hover:bg-black">← Voltar ao perfil de {PERFIS[perfil?.papelReal]?.toLowerCase()}</button>
        </div>
      </div>
    )}
    <header className="bg-emerald-800 text-white shadow">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="rounded bg-white px-1.5 text-emerald-800">Aa</span> {APP_NOME}
        </Link>
        <nav className="flex gap-3 text-sm">
          <Link to="/" className="hover:underline">Meus trabalhos</Link>
          {(perfil?.role === 'professor' || perfil?.role === 'admin') && <Link to="/turmas" className="hover:underline">Minhas turmas</Link>}
          <Link to="/ajuda" className="hover:underline">Guia ABNT</Link>
          {perfil?.role !== 'aluno' && <Link to="/tutoriais" className="hover:underline">▶ Tutoriais</Link>}
          {perfil?.role === 'admin' && <Link to="/admin" className="hover:underline">Administração</Link>}
          {podeVerComoAluno && !modoAluno && (
            <button onClick={() => alternarModoAluno(true)} className="hover:underline" title="Entrar no ambiente do aluno, em modo de teste">👁 Ver como aluno</button>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="hidden sm:inline">{perfil?.nome} · <i className="opacity-80">{PERFIS[perfil?.role]}{modoAluno && ' (teste)'}</i></span>
          <button onClick={sair} className="rounded border border-white/40 px-2 py-1 hover:bg-white/10">Sair</button>
        </div>
      </div>
    </header>
    </>
  )
}

function Entrada() {
  const { entrar } = useAuth()
  return (
    <div className="fundo-escola flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-700 text-2xl font-bold text-white">Aa</div>
        <h1 className="text-2xl font-bold text-slate-800">{APP_NOME}</h1>
        <p className="mt-1 text-slate-600">Trabalhos acadêmicos formatados nas normas da ABNT</p>
        <p className="mt-1 text-sm text-slate-500">Uso exclusivo de professores e alunos do CEDUP Hermann Hering</p>
        <button onClick={entrar} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 font-medium text-slate-700 shadow-sm hover:bg-slate-50">
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Entrar com a conta Google
        </button>
        <p className="mt-4 text-xs text-slate-400">No primeiro acesso, confirme a sua matrícula da escola. Depois, entre sempre com a mesma conta Google.</p>
      </div>
    </div>
  )
}

function Negado() {
  const { user, erro, sair } = useAuth()
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow">
        <h1 className="text-xl font-bold text-red-700">Acesso não autorizado</h1>
        <p className="mt-3 text-slate-600">O e-mail <b>{user?.email}</b> não está autorizado a usar o {APP_NOME}.</p>
        <p className="mt-2 text-sm text-slate-500">Entre com o seu e-mail institucional do CEDUP Hermann Hering. Se o problema continuar, procure o professor responsável pelo sistema.</p>
        {erro && <p className="mt-3 rounded bg-red-50 p-2 text-left text-xs text-red-700">Detalhe técnico: {erro}</p>}
        <button onClick={sair} className="mt-6 rounded-lg bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800">Entrar com outra conta</button>
      </div>
    </div>
  )
}

function ConfirmarMatricula() {
  const { user, confirmarMatricula, sair } = useAuth()
  const [valor, setValor] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const enviar = async (e) => {
    e.preventDefault()
    setErro(''); setEnviando(true)
    try { await confirmarMatricula(valor) } catch (x) { setErro(x) } finally { setEnviando(false) }
  }
  return (
    <div className="fundo-escola flex min-h-screen items-center justify-center p-4">
      <form onSubmit={enviar} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="text-xl font-bold text-slate-800">Primeiro acesso</h1>
        <p className="mt-2 text-sm text-slate-600">Você entrou com <b>{user?.email}</b>. Para liberar o acesso, confirme a sua <b>matrícula</b> (a mesma do sistema da escola). Ela precisa ter sido cadastrada pelo professor da sua turma ou pela administração.</p>
        <label className="mt-5 block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Matrícula</span>
          <input autoFocus value={valor} onChange={(e) => setValor(e.target.value)} inputMode="numeric"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-lg text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200" />
        </label>
        {erro && (
          <div className={`mt-3 rounded-lg border p-3 text-sm ${erro.tipo === 'outraConta' ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-red-200 bg-red-50 text-red-800'}`}>
            <b className="block">{erro.message}</b>
            {erro.detalhe && <span className="mt-1 block">{erro.detalhe}</span>}
          </div>
        )}
        <button disabled={enviando || !valor.trim()} className="mt-5 w-full rounded-lg bg-emerald-700 px-4 py-2.5 font-medium text-white hover:bg-emerald-800 disabled:opacity-50">
          {enviando ? 'Confirmando...' : 'Confirmar matrícula'}
        </button>
        <p className="mt-4 text-xs text-slate-500">A matrícula fica vinculada a esta conta Google. Nos próximos acessos, a matrícula não é mais pedida: basta entrar com <b>esta mesma conta</b>.</p>
        <button type="button" onClick={sair} className="mt-3 text-sm text-emerald-800 underline">Entrar com outra conta</button>
      </form>
    </div>
  )
}

function NaoConfigurado() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="max-w-lg rounded-2xl bg-white p-8 shadow">
        <h1 className="text-xl font-bold text-amber-700">Falta configurar o Firebase</h1>
        <p className="mt-3 text-slate-600">Abra o arquivo <code className="rounded bg-slate-100 px-1">src/firebaseConfig.js</code> e cole as chaves do seu projeto Firebase, conforme o Manual de Instalação (Etapa 3).</p>
      </div>
    </div>
  )
}

function App() {
  const { carregando, user, perfil, negado, precisaMatricula } = useAuth()
  if (!configurado) return <NaoConfigurado />
  if (carregando) return <div className="flex min-h-screen items-center justify-center text-slate-500">Carregando...</div>
  if (!user) return <Entrada />
  if (precisaMatricula) return <ConfirmarMatricula />
  if (negado || !perfil) return <Negado />
  return (
    <Routes>
      <Route path="/doc/:id/visualizar" element={<Visualizar />} />
      <Route path="*" element={
        <>
          <Topo />
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/doc/:id" element={<Trabalho />} />
            <Route path="/ajuda" element={<Ajuda />} />
            <Route path="/tutoriais" element={<Tutoriais />} />
            <Route path="/turmas" element={['professor', 'admin'].includes(perfil.role) ? <Turmas /> : <Navigate to="/" />} />
            <Route path="/turmas/:id" element={['professor', 'admin'].includes(perfil.role) ? <TurmaDetalhe /> : <Navigate to="/" />} />
            <Route path="/admin" element={perfil.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </>
      } />
    </Routes>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <HashRouter><App /></HashRouter>
    </AuthProvider>
  </React.StrictMode>,
)
