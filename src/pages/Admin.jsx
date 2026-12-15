import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { lerAcesso, salvarAcesso, salvarEscola, useEscola, listarUsuarios, alterarPerfil, excluirUsuario } from '../lib/dados'
import { comprimirImagem } from '../lib/imagem'
import { Campo, inputCls, btnPri, btnSec, dataBR } from '../components/ui'

const paraLista = (s) => String(s || '').split(/[\s,;]+/).map((x) => x.trim().toLowerCase().replace(/^@/, '')).filter(Boolean)

export default function Admin() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4">
      <h1 className="text-xl font-bold text-slate-800">Administração</h1>
      <Acesso />
      <Escola />
      <Usuarios />
    </main>
  )
}

function Acesso() {
  const [f, setF] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    lerAcesso().then((a) => setF({
      dominiosAluno: (a.dominiosAluno || []).join('\n'), dominiosProfessor: (a.dominiosProfessor || []).join('\n'),
      emailsAluno: (a.emailsAluno || []).join('\n'), emailsProfessor: (a.emailsProfessor || []).join('\n'),
    }))
  }, [])
  if (!f) return null
  const salvar = async () => {
    try {
      await salvarAcesso({
        dominiosAluno: paraLista(f.dominiosAluno), dominiosProfessor: paraLista(f.dominiosProfessor),
        emailsAluno: paraLista(f.emailsAluno), emailsProfessor: paraLista(f.emailsProfessor),
      })
      setMsg('✓ Acesso salvo.')
    } catch (e) { setMsg('Erro: ' + e.message) }
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">Quem pode entrar</h2>
        <p className="text-sm text-slate-500">Somente contas Google destes domínios (a parte depois do @) ou destes e-mails conseguem usar o sistema. Um por linha.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Domínios dos PROFESSORES" dica="ex.: sed.sc.gov.br"><textarea rows={3} className={inputCls} value={f.dominiosProfessor} onChange={set('dominiosProfessor')} /></Campo>
        <Campo rotulo="Domínios dos ALUNOS" dica="ex.: estudante.sed.sc.gov.br"><textarea rows={3} className={inputCls} value={f.dominiosAluno} onChange={set('dominiosAluno')} /></Campo>
        <Campo rotulo="E-mails avulsos de professores" dica="Para casos de exceção."><textarea rows={3} className={inputCls} value={f.emailsProfessor} onChange={set('emailsProfessor')} /></Campo>
        <Campo rotulo="E-mails avulsos de alunos"><textarea rows={3} className={inputCls} value={f.emailsAluno} onChange={set('emailsAluno')} /></Campo>
      </div>
      <div className="flex items-center gap-3"><button className={btnPri} onClick={salvar}>Salvar acesso</button><span className="text-sm text-emerald-700">{msg}</span></div>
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
                <td className="p-2 text-slate-500">{u.email}</td>
                <td className="p-2">
                  <select className="rounded border px-1 py-0.5" value={u.role} disabled={u.uid === perfil.uid} onChange={(e) => mudar(u, e.target.value)}>
                    <option value="aluno">Aluno(a)</option><option value="professor">Professor(a)</option><option value="admin">Administrador</option>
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
