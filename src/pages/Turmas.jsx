// Cadastro de turmas e alunos pelo professor.
// O aluno cadastrado aqui entra com a conta Google e confirma a matrícula no primeiro acesso.
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import {
  useMinhasTurmas, useTurma, criarTurma, adicionarAlunos, removerAluno, renomearTurma, excluirTurma, situacaoAlunos,
} from '../lib/dados'
import { lerPdfTurma, interpretarColado } from '../lib/listaTurma'
import { Modal, Campo, inputCls, btnPri, btnSec, btnPerigo } from '../components/ui'

// ---------- Lista de turmas ----------
export function Turmas() {
  const { perfil } = useAuth()
  const turmas = useMinhasTurmas(perfil.uid)
  const [nova, setNova] = useState(false)
  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Minhas turmas</h1>
          <p className="text-sm text-slate-500">Cadastre as turmas e os alunos. O aluno entra com a conta Google e confirma a matrícula no primeiro acesso.</p>
        </div>
        <button className={`${btnPri} ml-auto`} onClick={() => setNova(true)}>+ Nova turma</button>
      </div>
      {turmas === null && <p className="text-slate-500">Carregando...</p>}
      {turmas && !turmas.length && (
        <div className="rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">
          Nenhuma turma ainda. Clique em <b>+ Nova turma</b> e importe o PDF "Estudantes da Turma" do sistema da escola.
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(turmas || []).map((t) => (
          <Link key={t.id} to={`/turmas/${t.id}`} className="rounded-xl border bg-white p-4 shadow-sm hover:border-emerald-600">
            <div className="font-semibold text-slate-800">{t.nome}</div>
            <div className="mt-1 text-sm text-slate-500">{(t.alunos || []).length} alunos</div>
          </Link>
        ))}
      </div>
      <NovaTurma aberto={nova} onFechar={() => setNova(false)} />
    </main>
  )
}

// Lê a lista de alunos de um PDF ou de um texto colado
function EntradaAlunos({ onLista, onTurma }) {
  const [modo, setModo] = useState('pdf')
  const [texto, setTexto] = useState('')
  const [msg, setMsg] = useState('')
  const pdf = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setMsg('Lendo o PDF...')
    try {
      const r = await lerPdfTurma(f)
      if (!r.alunos.length) { setMsg('Não encontrei estudantes neste PDF. Confira se é a lista "Estudantes da Turma" do sistema da escola.'); return }
      onLista(r.alunos); if (r.turma) onTurma?.(r.turma)
      setMsg(`✓ ${r.alunos.length} estudantes encontrados${r.turma ? ` na turma ${r.turma}` : ''}.`)
    } catch (x) { console.error(x); setMsg('Não foi possível ler o PDF: ' + x.message) }
  }
  return (
    <div className="space-y-3">
      <div className="flex gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="radio" checked={modo === 'pdf'} onChange={() => setModo('pdf')} /> Importar o PDF "Estudantes da Turma"</label>
        <label className="flex items-center gap-2"><input type="radio" checked={modo === 'colar'} onChange={() => setModo('colar')} /> Digitar ou colar a lista</label>
      </div>
      {modo === 'pdf' ? (
        <input type="file" accept="application/pdf" onChange={pdf} className="text-sm" />
      ) : (
        <Campo rotulo="Um aluno por linha: nome e matrícula" dica="Ex.: BIANCA ALVES ROQUE 4550366191 — também aceita a lista copiada do sistema da escola.">
          <textarea rows={6} className={inputCls} value={texto} onChange={(e) => { setTexto(e.target.value); const l = interpretarColado(e.target.value); onLista(l); setMsg(l.length ? `${l.length} alunos reconhecidos.` : '') }} />
        </Campo>
      )}
      {msg && <p className={`text-sm ${msg.startsWith('✓') || /reconhecidos/.test(msg) ? 'text-emerald-700' : 'text-slate-600'}`}>{msg}</p>}
    </div>
  )
}

function PreviaAlunos({ alunos }) {
  if (!alunos.length) return null
  return (
    <div className="max-h-56 overflow-y-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-slate-50 text-left text-slate-600"><tr><th className="p-2">#</th><th className="p-2">Nome</th><th className="p-2">Matrícula</th></tr></thead>
        <tbody>{alunos.map((a, i) => <tr key={a.matricula} className="border-t"><td className="p-2 text-slate-400">{i + 1}</td><td className="p-2">{a.nome}</td><td className="p-2 font-mono">{a.matricula}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

function NovaTurma({ aberto, onFechar }) {
  const { perfil } = useAuth()
  const nav = useNavigate()
  const [nome, setNome] = useState('')
  const [alunos, setAlunos] = useState([])
  const [salvando, setSalvando] = useState(false)
  useEffect(() => { if (aberto) { setNome(''); setAlunos([]) } }, [aberto])
  const criar = async () => {
    setSalvando(true)
    try {
      const { id, erros } = await criarTurma(nome, alunos, perfil)
      if (erros.length) alert('Alguns alunos não foram cadastrados:\n' + erros.join('\n'))
      onFechar(); nav(`/turmas/${id}`)
    } catch (e) { alert('Erro ao criar a turma: ' + e.message) } finally { setSalvando(false) }
  }
  return (
    <Modal titulo="Nova turma" aberto={aberto} onFechar={onFechar} largura="max-w-2xl">
      <div className="space-y-4">
        <EntradaAlunos onLista={setAlunos} onTurma={(t) => setNome((n) => n || t)} />
        <Campo rotulo="Nome da turma" dica="Preenchido pelo PDF; pode ajustar.">
          <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="ex.: 4741-N-2 - MÓDULO-2-ADMINISTRAÇÃO FINANCEIRA" />
        </Campo>
        <PreviaAlunos alunos={alunos} />
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={!nome.trim() || salvando} onClick={criar}>{salvando ? 'Cadastrando...' : `Criar turma${alunos.length ? ` com ${alunos.length} alunos` : ''}`}</button>
        </div>
      </div>
    </Modal>
  )
}

// ---------- Detalhe da turma ----------
export function TurmaDetalhe() {
  const { id } = useParams()
  const { perfil } = useAuth()
  const nav = useNavigate()
  const turma = useTurma(id)
  const [situacao, setSituacao] = useState({})
  const [nome, setNome] = useState('')
  const [add, setAdd] = useState(false)
  const [busca, setBusca] = useState('')
  const qtd = turma?.alunos?.length
  useEffect(() => { if (turma) { setNome(turma.nome); situacaoAlunos(turma.alunos).then(setSituacao) } }, [turma?.id, qtd]) // eslint-disable-line

  if (turma === undefined) return <p className="p-8 text-slate-500">Carregando...</p>
  if (turma === null) return <p className="p-8 text-red-700">Turma não encontrada. <Link to="/turmas" className="underline">Voltar</Link></p>
  const vinculados = Object.values(situacao).filter(Boolean).length
  const vis = (turma.alunos || []).filter((a) => `${a.nome} ${a.matricula}`.toLowerCase().includes(busca.toLowerCase()))

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4">
      <Link to="/turmas" className="text-sm text-emerald-800 hover:underline">← Minhas turmas</Link>
      <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <Campo rotulo="Nome da turma">
          <div className="flex gap-2">
            <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} />
            {nome.trim() && nome !== turma.nome && <button className={btnPri} onClick={() => renomearTurma(turma, nome, perfil)}>Salvar</button>}
          </div>
        </Campo>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-lg bg-slate-100 px-3 py-1.5"><b>{qtd}</b> alunos</span>
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-800"><b>{vinculados}</b> já acessaram</span>
          <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-800"><b>{qtd - vinculados}</b> aguardando o primeiro acesso</span>
        </div>
      </section>

      <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">Alunos</h2>
          <input className={`${inputCls} ml-auto max-w-xs`} placeholder="Buscar nome ou matrícula" value={busca} onChange={(e) => setBusca(e.target.value)} />
          <button className={btnPri} onClick={() => setAdd(true)}>+ Adicionar alunos</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-2">#</th><th className="p-2">Nome</th><th className="p-2">Matrícula</th><th className="p-2">Acesso</th><th /></tr></thead>
            <tbody>
              {vis.map((a, i) => (
                <tr key={a.matricula} className="border-t">
                  <td className="p-2 text-slate-400">{i + 1}</td>
                  <td className="p-2 font-medium text-slate-800">{a.nome}</td>
                  <td className="p-2 font-mono">{a.matricula}</td>
                  <td className="p-2">{situacao[a.matricula] ? <span className="text-emerald-700">✓ {situacao[a.matricula]}</span> : <span className="text-amber-700">Aguardando primeiro acesso</span>}</td>
                  <td className="p-2 text-right"><button className="text-xs text-red-600 hover:underline" onClick={() => confirm(`Retirar ${a.nome} desta turma?`) && removerAluno(turma, a.matricula)}>retirar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
          Oriente os alunos: acessar <b>{window.__URL_SISTEMA || location.origin + location.pathname}</b>, clicar em <b>Entrar com a conta Google</b> e digitar a <b>matrícula</b>. Os trabalhos criados por eles já vêm com esta turma e com você como professor(a) revisor(a).
        </p>
      </section>

      <div className="flex justify-end">
        <button className={btnPerigo} onClick={async () => {
          if (prompt(`Para excluir a turma "${turma.nome}", digite EXCLUIR. Os trabalhos dos alunos não são apagados.`) !== 'EXCLUIR') return
          await excluirTurma(turma); nav('/turmas')
        }}>Excluir turma</button>
      </div>
      <AdicionarAlunos aberto={add} onFechar={() => setAdd(false)} turma={turma} />
    </main>
  )
}

function AdicionarAlunos({ aberto, onFechar, turma }) {
  const { perfil } = useAuth()
  const [alunos, setAlunos] = useState([])
  const [salvando, setSalvando] = useState(false)
  useEffect(() => { if (aberto) setAlunos([]) }, [aberto])
  const ja = new Set((turma.alunos || []).map((a) => a.matricula))
  const novos = alunos.filter((a) => !ja.has(a.matricula))
  return (
    <Modal titulo="Adicionar alunos" aberto={aberto} onFechar={onFechar} largura="max-w-2xl">
      <div className="space-y-4">
        <EntradaAlunos onLista={setAlunos} />
        {alunos.length > 0 && <p className="text-sm text-slate-600">{novos.length} novos · {alunos.length - novos.length} já estão na turma (serão ignorados)</p>}
        <PreviaAlunos alunos={novos} />
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={!novos.length || salvando} onClick={async () => {
            setSalvando(true)
            try { const erros = await adicionarAlunos(turma, novos, perfil); if (erros.length) alert('Alguns alunos não foram cadastrados:\n' + erros.join('\n')); onFechar() }
            catch (e) { alert('Erro: ' + e.message) } finally { setSalvando(false) }
          }}>{salvando ? 'Cadastrando...' : `Adicionar ${novos.length} alunos`}</button>
        </div>
      </div>
    </Modal>
  )
}
