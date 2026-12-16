import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { salvarEscola, useEscola, listarUsuarios, alterarPerfil, excluirUsuario, useMatriculas, criarMatricula, atualizarMatricula, desvincularMatricula, excluirMatricula } from '../lib/dados'
import { comprimirImagem } from '../lib/imagem'
import TutorialInstitucional from '../components/TutorialInstitucional'
import { Campo, inputCls, btnPri, btnSec, dataBR } from '../components/ui'


export default function Admin() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4">
      <h1 className="text-xl font-bold text-slate-800">Administração</h1>
      <Cadastro />
      <TutorialInstitucional />
      <Escola />
      <Usuarios />
    </main>
  )
}

const STATUS_CAD = { professor: 'Professor(a)', coordenador: 'Coordenador(a)' }

function Cadastro() {
  const lista = useMatriculas()
  const vazio = { nome: '', matricula: '', status: 'professor' }
  const [f, setF] = useState(vazio)
  const [editando, setEditando] = useState(null)
  const [msg, setMsg] = useState({ t: '', erro: false })
  const [busca, setBusca] = useState('')
  const aviso = (t, erro = false) => { setMsg({ t, erro }); setTimeout(() => setMsg({ t: '', erro: false }), 6000) }

  const salvar = async (e) => {
    e.preventDefault()
    try {
      if (editando) { await atualizarMatricula(editando, f); aviso('✓ Cadastro atualizado.') }
      else { await criarMatricula(f); aviso(`✓ ${f.nome} cadastrado(a). No primeiro acesso, ele(a) entra com o Google e confirma a matrícula.`) }
      setF(vazio); setEditando(null)
    } catch (x) { aviso(x.message, true) }
  }
  const editar = (m) => { setEditando(m); setF({ nome: m.nome, matricula: m.matricula, status: m.status }); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const desvincular = async (m) => {
    if (!confirm(`Desvincular a matrícula ${m.matricula} da conta ${m.email}? Essa conta perde o acesso, e a matrícula poderá ser confirmada novamente em outra conta Google.`)) return
    try { await desvincularMatricula(m); aviso('✓ Matrícula desvinculada.') } catch (x) { aviso(x.message, true) }
  }
  const excluir = async (m) => {
    if (!confirm(`Excluir o cadastro de ${m.nome} (matrícula ${m.matricula})?${m.uid ? ' A conta vinculada perde o acesso.' : ''}`)) return
    try { await excluirMatricula(m); aviso('✓ Cadastro excluído.') } catch (x) { aviso(x.message, true) }
  }
  const vis = (lista || []).filter((m) => m.status !== 'aluno' && `${m.nome} ${m.matricula} ${m.email || ''}`.toLowerCase().includes(busca.toLowerCase()))

  return (
    <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">Cadastro</h2>
        <p className="text-sm text-slate-500">Cadastre professores e coordenadores pela matrícula. No primeiro acesso, a pessoa entra com a conta Google e confirma a matrícula: a conta fica vinculada e o acesso é liberado automaticamente, com o status definido aqui.</p>
      </div>
      <form onSubmit={salvar} className="grid gap-4 rounded-lg border bg-slate-50 p-4 sm:grid-cols-6">
        <div className="sm:col-span-3"><Campo rotulo="Nome completo"><input required className={inputCls} value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="ex.: Maria Souza" /></Campo></div>
        <div className="sm:col-span-2"><Campo rotulo="Matrícula" dica={editando ? 'Para trocar a matrícula, exclua e cadastre de novo.' : undefined}>
          <input required disabled={!!editando} className={inputCls} value={f.matricula} onChange={(e) => setF({ ...f, matricula: e.target.value })} placeholder="ex.: 0123456" /></Campo></div>
        <div className="sm:col-span-1"><Campo rotulo="Status">
          <select className={inputCls} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
            <option value="professor">Professor(a)</option><option value="coordenador">Coordenador(a)</option>
          </select></Campo></div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-6">
          <button className={btnPri}>{editando ? 'Salvar alterações' : '+ Cadastrar'}</button>
          {editando && <button type="button" className={btnSec} onClick={() => { setEditando(null); setF(vazio) }}>Cancelar</button>}
          {msg.t && <span className={`text-sm ${msg.erro ? 'text-red-700' : 'text-emerald-700'}`}>{msg.t}</span>}
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-medium text-slate-700">Cadastrados ({lista ? lista.filter((m) => m.status !== 'aluno').length : '...'})</h3>
        <input className={`${inputCls} ml-auto max-w-xs`} placeholder="Buscar nome, matrícula ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      {lista && !lista.some((m) => m.status !== 'aluno') && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">Nenhum professor ou coordenador cadastrado ainda.</p>}
      {!!vis.length && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-2">Nome</th><th className="p-2">Matrícula</th><th className="p-2">Status</th><th className="p-2">Acesso</th><th /></tr></thead>
            <tbody>
              {vis.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="p-2 font-medium text-slate-800">{m.nome}</td>
                  <td className="p-2 font-mono">{m.matricula}</td>
                  <td className="p-2">{STATUS_CAD[m.status] || m.status}</td>
                  <td className="p-2">{m.uid
                    ? <span className="text-emerald-700">✓ Vinculada a {m.email}<span className="block text-xs text-slate-400">{dataBR(m.vinculadoEm)}</span></span>
                    : <span className="text-amber-700">Aguardando primeiro acesso</span>}</td>
                  <td className="whitespace-nowrap p-2 text-right text-xs">
                    <button className="mr-3 text-emerald-700 hover:underline" onClick={() => editar(m)}>editar</button>
                    {m.uid && <button className="mr-3 text-amber-700 hover:underline" onClick={() => desvincular(m)}>desvincular</button>}
                    <button className="text-red-600 hover:underline" onClick={() => excluir(m)}>excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900"><b>Alunos:</b> o acesso dos alunos é liberado pelo professor, em <b>Minhas turmas</b> (importando o PDF da turma ou digitando a lista).</p>
    </section>
  )
}

function Escola() {
  const escola = useEscola()
  const [f, setF] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { if (!f && escola) setF(escola) }, [escola, f])
  if (!f) return null
  const img = async (e) => {
    const arq = e.target.files?.[0]
    if (!arq) return
    const r = await comprimirImagem(arq, { maxLado: 1600, png: arq.type === 'image/png' })
    setF({ ...f, cabecalhoImg: r.src })
  }
  const salvar = async () => {
    try { await salvarEscola({ instituicao: f.instituicao, sigla: f.sigla, cidade: f.cidade, cabecalhoImg: f.cabecalhoImg || '' }); setMsg('✓ Dados da escola salvos.') }
    catch (e) { setMsg('Erro: ' + e.message) }
  }
  return (
    <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Dados da escola e cabeçalho da capa</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-3"><Campo rotulo="Nome da instituição (capa)"><input className={inputCls} value={f.instituicao} onChange={(e) => setF({ ...f, instituicao: e.target.value })} /></Campo></div>
        <Campo rotulo="Nome curto (folha de rosto)"><input className={inputCls} value={f.sigla} onChange={(e) => setF({ ...f, sigla: e.target.value })} /></Campo>
        <Campo rotulo="Cidade padrão"><input className={inputCls} value={f.cidade} onChange={(e) => setF({ ...f, cidade: e.target.value })} /></Campo>
      </div>
      <Campo rotulo="Imagem do cabeçalho oficial (Estado de SC / CEDUP)" dica="Aparece no topo da capa. Use PNG ou JPG largo (faixa horizontal).">
        <input type="file" accept="image/png,image/jpeg" onChange={img} className="text-sm" />
      </Campo>
      {f.cabecalhoImg && (
        <div className="space-y-2">
          <img src={f.cabecalhoImg} alt="Cabeçalho" className="max-h-28 rounded border" />
          <button className={btnSec} onClick={() => setF({ ...f, cabecalhoImg: '' })}>Remover imagem</button>
        </div>
      )}
      <div className="flex items-center gap-3"><button className={btnPri} onClick={salvar}>Salvar dados da escola</button><span className="text-sm text-emerald-700">{msg}</span></div>
    </section>
  )
}

function Usuarios() {
  const { perfil } = useAuth()
  const [lista, setLista] = useState(null)
  const [busca, setBusca] = useState('')
  const carregar = () => listarUsuarios().then(setLista).catch((e) => alert(e.message))
  useEffect(() => { carregar() }, [])
  if (!lista) return null
  const vis = lista.filter((u) => `${u.nome} ${u.email}`.toLowerCase().includes(busca.toLowerCase()))
  const mudar = async (u, role) => { await alterarPerfil(u.uid, role); carregar() }
  const remover = async (u) => { if (confirm(`Remover ${u.nome} da lista? (os trabalhos dele continuam guardados; se o e-mail ainda for permitido, ele entra de novo como novo usuário)`)) { await excluirUsuario(u.uid); carregar() } }
  return (
    <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">Usuários ({lista.length})</h2>
        <input className={`${inputCls} ml-auto max-w-xs`} placeholder="Buscar nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-2">Nome</th><th className="p-2">E-mail</th><th className="p-2">Perfil</th><th className="p-2">Desde</th><th /></tr></thead>
          <tbody>
            {vis.map((u) => (
              <tr key={u.uid} className="border-t">
                <td className="p-2">{u.nome}</td>
                <td className="p-2 text-slate-500">{u.email}{u.matricula && <span className="block text-xs">matrícula {u.matricula}</span>}</td>
                <td className="p-2">
                  <select className="rounded border px-1 py-0.5" value={u.role} disabled={u.uid === perfil.uid} onChange={(e) => mudar(u, e.target.value)}>
                    <option value="aluno">Aluno(a)</option><option value="professor">Professor(a)</option><option value="coordenador">Coordenador(a)</option><option value="admin">Administrador</option>
                  </select>
                </td>
                <td className="p-2 text-slate-500">{dataBR(u.criadoEm)}</td>
                <td className="p-2 text-right">{u.uid !== perfil.uid && <button className="text-xs text-red-600 hover:underline" onClick={() => remover(u)}>remover</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
