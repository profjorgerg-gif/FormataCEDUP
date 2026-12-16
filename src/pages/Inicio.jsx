import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useMeusTrabalhos, useParaRevisar, useTodosTrabalhos, criarTrabalho, excluirTrabalho, useEscola } from '../lib/dados'
import { MODELOS, novoTrabalho } from '../lib/abnt/modelos'
import { Modal, Campo, inputCls, btnPri, btnSec, Selo, dataBR } from '../components/ui'

export default function Inicio() {
  const { perfil } = useAuth()
  const coord = perfil.role === 'coordenador'
  if (coord) return <main className="mx-auto max-w-7xl p-4"><Acompanhamento /></main>
  return <InicioPadrao perfil={perfil} />
}

function InicioPadrao({ perfil }) {
  const meusTodos = useMeusTrabalhos(perfil.uid)
  // No modo "ver como aluno" só aparecem os trabalhos de teste; fora dele, só os reais
  const meus = meusTodos && meusTodos.filter((d) => !!d.teste === !!perfil.teste)
  const revisar = useParaRevisar(perfil.role !== 'aluno' ? perfil.uid : null)
  const [aba, setAba] = useState(perfil.role === 'aluno' ? 'meus' : 'revisar')
  const [novo, setNovo] = useState(false)
  const ehProf = perfil.role !== 'aluno'
  const pendentes = (revisar || []).filter((d) => d.status === 'enviado').length
  const abas = [['revisar', 'Trabalhos para revisar'], ['meus', 'Meus documentos'], ...(perfil.role === 'admin' ? [['todos', 'Acompanhamento geral']] : [])]

  return (
    <main className="mx-auto max-w-7xl p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {ehProf && (
          <div className="flex rounded-lg border bg-white p-1 text-sm">
            {abas.map(([k, v]) => (
              <button key={k} onClick={() => setAba(k)} className={`rounded px-3 py-1.5 ${aba === k ? 'bg-emerald-700 text-white' : ''}`}>
                {v} {k === 'revisar' && pendentes > 0 && <span className="ml-1 rounded-full bg-amber-400 px-1.5 text-xs text-black">{pendentes}</span>}
              </button>
            ))}
          </div>
        )}
        {!ehProf && <h1 className="text-xl font-bold text-slate-800">Meus trabalhos</h1>}
        <button className={`${btnPri} ml-auto`} onClick={() => setNovo(true)}>+ Novo trabalho</button>
      </div>

      {aba === 'meus' && <ListaMeus lista={meus} />}
      {aba === 'revisar' && ehProf && <ListaRevisar lista={revisar} />}
      {aba === 'todos' && <Acompanhamento />}
      <NovoTrabalho aberto={novo} onFechar={() => setNovo(false)} />
    </main>
  )
}

// Visão de acompanhamento (coordenação e administração): todos os trabalhos, somente leitura
function Acompanhamento() {
  const todos = useTodosTrabalhos()
  const lista = todos && todos.filter((d) => !d.teste)
  const [status, setStatus] = useState('todos')
  const [turma, setTurma] = useState('')
  const [revisor, setRevisor] = useState('')
  const [busca, setBusca] = useState('')
  if (lista === null) return <p className="text-slate-500">Carregando...</p>
  const turmas = [...new Set(lista.map((d) => d.meta?.turma).filter(Boolean))].sort()
  const revisores = [...new Set(lista.map((d) => d.reviewerNome).filter(Boolean))].sort()
  const conta = (st) => lista.filter((d) => d.status === st).length
  const vis = lista.filter((d) => (status === 'todos' || d.status === status)
    && (!turma || d.meta?.turma === turma)
    && (!revisor || (revisor === '-' ? !d.reviewerNome : d.reviewerNome === revisor))
    && `${d.titulo} ${d.ownerNome}`.toLowerCase().includes(busca.toLowerCase()))
  const cards = [['todos', 'Total', lista.length, 'text-slate-800'], ['rascunho', 'Em elaboração', conta('rascunho'), 'text-slate-600'],
    ['enviado', 'Aguardando revisão', conta('enviado'), 'text-amber-700'], ['devolvido', 'Devolvidos', conta('devolvido'), 'text-red-700'], ['aprovado', 'Aprovados', conta('aprovado'), 'text-emerald-700']]
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Acompanhamento dos trabalhos</h1>
        <p className="text-sm text-slate-500">Visão geral de todos os trabalhos e das revisões. Somente leitura: clique em um trabalho para visualizá-lo.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {cards.map(([k, r, n, cor]) => (
          <button key={k} onClick={() => setStatus(k)} className={`rounded-xl border bg-white p-4 text-left shadow-sm ${status === k ? 'ring-2 ring-emerald-600' : ''}`}>
            <div className={`text-3xl font-bold ${cor}`}>{n}</div><div className="text-sm text-slate-600">{r}</div>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 rounded-xl border bg-white p-3">
        <select className={`${inputCls} max-w-[12rem]`} value={turma} onChange={(e) => setTurma(e.target.value)}>
          <option value="">Todas as turmas</option>{turmas.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className={`${inputCls} max-w-[16rem]`} value={revisor} onChange={(e) => setRevisor(e.target.value)}>
          <option value="">Todos os professores</option><option value="-">Sem revisor</option>{revisores.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input className={`${inputCls} max-w-xs`} placeholder="Buscar aluno ou título" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-white">
        {!vis.length ? <p className="p-8 text-center text-slate-500">Nenhum trabalho encontrado.</p> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr><th className="p-3">Aluno(a)</th><th className="p-3">Turma</th><th className="p-3">Trabalho</th><th className="p-3">Tipo</th><th className="p-3">Professor revisor</th><th className="p-3">Situação</th><th className="p-3">Atualizado</th></tr>
            </thead>
            <tbody>
              {vis.map((d) => (
                <tr key={d.id} className="border-t hover:bg-slate-50">
                  <td className="p-3">{d.ownerNome}</td>
                  <td className="p-3">{d.meta?.turma || '–'}</td>
                  <td className="p-3"><Link to={`/doc/${d.id}`} className="font-medium text-emerald-800 hover:underline">{d.titulo || '(sem título)'}</Link></td>
                  <td className="p-3">{MODELOS[d.tipo]?.nome}</td>
                  <td className="p-3">{d.reviewerNome || '–'}</td>
                  <td className="p-3"><Selo status={d.status} /></td>
                  <td className="p-3 text-slate-500">{dataBR(d.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function ListaMeus({ lista }) {
  if (lista === null) return <p className="text-slate-500">Carregando...</p>
  if (!lista.length) return (
    <div className="rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">
      Você ainda não tem trabalhos. Clique em <b>+ Novo trabalho</b> para começar.
    </div>
  )
  const apagar = async (d) => {
    if (prompt(`Para excluir "${d.titulo || 'sem título'}" definitivamente, digite EXCLUIR`) === 'EXCLUIR') await excluirTrabalho(d.id)
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {lista.map((d) => (
        <div key={d.id} className="flex flex-col rounded-xl border bg-white p-4 shadow-sm">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase text-emerald-700">{MODELOS[d.tipo]?.nome}</span>
            <Selo status={d.status} />
          </div>
          <Link to={`/doc/${d.id}`} className="font-semibold text-slate-800 hover:text-emerald-700">{d.titulo || '(sem título)'}</Link>
          <p className="mt-1 text-xs text-slate-500">Alterado em {dataBR(d.updatedAt)}</p>
          {d.reviewerNome && <p className="text-xs text-slate-500">Revisor(a): {d.reviewerNome}</p>}
          <div className="mt-auto flex gap-2 pt-3">
            <Link to={`/doc/${d.id}`} className={btnSec}>Abrir</Link>
            <button className={`${btnSec} text-red-700`} onClick={() => apagar(d)}>Excluir</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ListaRevisar({ lista }) {
  const [filtro, setFiltro] = useState('enviado')
  if (lista === null) return <p className="text-slate-500">Carregando...</p>
  const vis = lista.filter((d) => filtro === 'todos' || d.status === filtro)
  return (
    <div className="rounded-xl border bg-white">
      <div className="flex flex-wrap gap-2 border-b p-3 text-sm">
        {[['enviado', 'Aguardando revisão'], ['devolvido', 'Devolvidos'], ['aprovado', 'Aprovados'], ['todos', 'Todos']].map(([k, v]) => (
          <button key={k} onClick={() => setFiltro(k)} className={`rounded-full px-3 py-1 ${filtro === k ? 'bg-emerald-100 text-emerald-900' : 'text-slate-600 hover:bg-slate-100'}`}>{v}</button>
        ))}
      </div>
      {!vis.length ? <p className="p-8 text-center text-slate-500">Nenhum trabalho nesta lista.</p> : (
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr><th className="p-3">Aluno(a)</th><th className="p-3">Trabalho</th><th className="p-3">Tipo</th><th className="p-3">Situação</th><th className="p-3">Atualizado</th></tr>
          </thead>
          <tbody>
            {vis.map((d) => (
              <tr key={d.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{d.ownerNome}<div className="text-xs text-slate-400">{d.meta?.turma}</div></td>
                <td className="p-3"><Link to={`/doc/${d.id}`} className="font-medium text-emerald-800 hover:underline">{d.titulo || '(sem título)'}</Link>
                  {d.teste && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">teste</span>}</td>
                <td className="p-3">{MODELOS[d.tipo]?.nome}</td>
                <td className="p-3"><Selo status={d.status} /></td>
                <td className="p-3 text-slate-500">{dataBR(d.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function NovoTrabalho({ aberto, onFechar }) {
  const { perfil } = useAuth()
  const escola = useEscola()
  const nav = useNavigate()
  const [tipo, setTipo] = useState('trabalho')
  const [titulo, setTitulo] = useState('')
  const turmas = perfil.turmas || []
  const [turmaId, setTurmaId] = useState('')
  useEffect(() => { if (aberto) setTurmaId(turmas.length === 1 ? turmas[0].id : '') }, [aberto]) // eslint-disable-line
  const [salvando, setSalvando] = useState(false)
  const criar = async () => {
    setSalvando(true)
    try {
      const dados = novoTrabalho(tipo, perfil, escola)
      dados.titulo = titulo.trim()
      if (perfil.teste) dados.teste = true
      const t = turmas.find((x) => x.id === turmaId)
      if (t) {
        dados.turmaId = t.id
        dados.professorTurmaUid = t.professorUid
        dados.professorTurmaNome = t.professorNome
        dados.meta = { ...dados.meta, turma: t.nome, orientador: t.professorNome }
      }
      const id = await criarTrabalho(dados, perfil)
      onFechar(); nav(`/doc/${id}`)
    } catch (e) { alert('Erro ao criar: ' + e.message) } finally { setSalvando(false) }
  }
  return (
    <Modal titulo="Novo trabalho" aberto={aberto} onFechar={onFechar} largura="max-w-2xl">
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(MODELOS).map(([k, m], i, todos) => (
            <button key={k} onClick={() => setTipo(k)}
              className={`rounded-xl border-2 p-4 text-left ${i === todos.length - 1 && todos.length % 2 ? 'sm:col-span-2' : ''} ${tipo === k ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`}>
              <div className="font-semibold text-slate-800">{m.nome}</div>
              <div className="mt-1 text-xs text-slate-500">{m.descricao}</div>
            </button>
          ))}
        </div>
        {turmas.length > 0 && (
          <Campo rotulo="Turma" dica="O trabalho fica ligado à turma e ao professor dela.">
            <select className={inputCls} value={turmaId} onChange={(e) => setTurmaId(e.target.value)}>
              <option value="">Sem turma</option>
              {turmas.map((t) => <option key={t.id} value={t.id}>{t.nome} — {t.professorNome}</option>)}
            </select>
          </Campo>
        )}
        <Campo rotulo="Título do trabalho"><input className={inputCls} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Pode alterar depois" /></Campo>
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={salvando} onClick={criar}>{salvando ? 'Criando...' : 'Criar trabalho'}</button>
        </div>
      </div>
    </Modal>
  )
}
