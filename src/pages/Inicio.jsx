import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useMeusTrabalhos, useParaRevisar, criarTrabalho, excluirTrabalho, useEscola } from '../lib/dados'
import { MODELOS, novoTrabalho } from '../lib/abnt/modelos'
import { Modal, Campo, inputCls, btnPri, btnSec, Selo, dataBR } from '../components/ui'

export default function Inicio() {
  const { perfil } = useAuth()
  const meus = useMeusTrabalhos(perfil.uid)
  const revisar = useParaRevisar(perfil.role !== 'aluno' ? perfil.uid : null)
  const [aba, setAba] = useState(perfil.role === 'aluno' ? 'meus' : 'revisar')
  const [novo, setNovo] = useState(false)
  const ehProf = perfil.role !== 'aluno'
  const pendentes = (revisar || []).filter((d) => d.status === 'enviado').length

  return (
    <main className="mx-auto max-w-7xl p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {ehProf && (
          <div className="flex rounded-lg border bg-white p-1 text-sm">
            <button onClick={() => setAba('revisar')} className={`rounded px-3 py-1.5 ${aba === 'revisar' ? 'bg-emerald-700 text-white' : ''}`}>
              Trabalhos para revisar {pendentes > 0 && <span className="ml-1 rounded-full bg-amber-400 px-1.5 text-xs text-black">{pendentes}</span>}
            </button>
            <button onClick={() => setAba('meus')} className={`rounded px-3 py-1.5 ${aba === 'meus' ? 'bg-emerald-700 text-white' : ''}`}>Meus documentos</button>
          </div>
        )}
        {!ehProf && <h1 className="text-xl font-bold text-slate-800">Meus trabalhos</h1>}
        <button className={`${btnPri} ml-auto`} onClick={() => setNovo(true)}>+ Novo trabalho</button>
      </div>

      {aba === 'meus' && <ListaMeus lista={meus} />}
      {aba === 'revisar' && ehProf && <ListaRevisar lista={revisar} />}
      <NovoTrabalho aberto={novo} onFechar={() => setNovo(false)} />
    </main>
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
                <td className="p-3"><Link to={`/doc/${d.id}`} className="font-medium text-emerald-800 hover:underline">{d.titulo || '(sem título)'}</Link></td>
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
  const [salvando, setSalvando] = useState(false)
  const criar = async () => {
    setSalvando(true)
    try {
      const dados = novoTrabalho(tipo, perfil, escola)
      dados.titulo = titulo.trim()
      const id = await criarTrabalho(dados, perfil)
      onFechar(); nav(`/doc/${id}`)
    } catch (e) { alert('Erro ao criar: ' + e.message) } finally { setSalvando(false) }
  }
  return (
    <Modal titulo="Novo trabalho" aberto={aberto} onFechar={onFechar} largura="max-w-2xl">
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(MODELOS).map(([k, m]) => (
            <button key={k} onClick={() => setTipo(k)}
              className={`rounded-xl border-2 p-4 text-left ${tipo === k ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`}>
              <div className="font-semibold text-slate-800">{m.nome}</div>
              <div className="mt-1 text-xs text-slate-500">{m.descricao}</div>
            </button>
          ))}
        </div>
        <Campo rotulo="Título do trabalho"><input className={inputCls} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Pode alterar depois" /></Campo>
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={salvando} onClick={criar}>{salvando ? 'Criando...' : 'Criar trabalho'}</button>
        </div>
      </div>
    </Modal>
  )
}
