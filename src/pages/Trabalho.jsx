import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { salvarArquivo } from '../lib/plataforma'
import PreviaPaginada from '../components/PreviaPaginada'
import { useAuth } from '../auth/AuthContext'
import {
  useTrabalho, atualizarTrabalho, revisarTrabalho, useEscola, listarProfessores, useComentarios, comentar, resolverComentario, apagarComentario,
} from '../lib/dados'
import { MODELOS } from '../lib/abnt/modelos'
import { prepararDocumento } from '../lib/render/estrutura'
import { gerarWord } from '../lib/export/word'
import { tamanhoKB } from '../lib/imagem'
import { definirRefs } from '../editor/extensoes'
import { PARTES, PARTES_ARTIGO, AbaPreTextuais, AbaTextuais, AbaPosTextuais } from './Estrutura'
import { Modal, Campo, inputCls, btnPri, btnSec, Selo, dataBR } from '../components/ui'

const LIMITE_KB = 950

export default function Trabalho() {
  const { id } = useParams()
  const { perfil } = useAuth()
  const { carregando, dados, erro } = useTrabalho(id)
  if (carregando) return <p className="p-8 text-slate-500">Carregando...</p>
  if (erro) return <div className="p-8"><p className="text-red-700">{erro}</p><Link to="/" className="text-emerald-700 underline">Voltar</Link></div>
  return <TelaTrabalho key={id} remoto={dados} perfil={perfil} />
}

function TelaTrabalho({ remoto, perfil }) {
  const nav = useNavigate()
  const escola = useEscola()
  const ehDono = remoto.ownerUid === perfil.uid
  // No modo "ver como aluno", o professor não age como revisor
  const ehRevisor = remoto.reviewerUid === perfil.uid && !perfil.teste
  const bloqueado = remoto.status === 'aprovado'
  // Enquanto aguarda revisão, o texto fica congelado: o professor revisa exatamente a versão enviada
  const emRevisao = remoto.status === 'enviado'
  const podeEditar = ehDono && !bloqueado && !emRevisao

  // Cópia local (o dono edita aqui; salva automaticamente)
  const [local, setLocal] = useState(remoto)
  const [salvo, setSalvo] = useState('salvo') // salvo | pendente | salvando | erro
  const pendente = useRef(null)
  const timer = useRef(null)

  // Quem não edita sempre vê a versão mais recente do banco
  useEffect(() => { if (!podeEditar) setLocal(remoto) }, [remoto, podeEditar])
  // Campos de revisão sempre vêm do banco
  const trabalho = podeEditar
    ? { ...local, status: remoto.status, reviewerUid: remoto.reviewerUid, reviewerNome: remoto.reviewerNome, reviewNote: remoto.reviewNote }
    : remoto

  useEffect(() => { definirRefs(trabalho.referencias) }, [trabalho.referencias])

  const salvarAgora = useCallback(async () => {
    clearTimeout(timer.current)
    if (!pendente.current) return true
    const campos = pendente.current
    pendente.current = null
    setSalvo('salvando')
    try { await atualizarTrabalho(remoto.id, campos); setSalvo('salvo'); return true }
    catch (e) { console.error(e); pendente.current = { ...campos, ...(pendente.current || {}) }; setSalvo('erro'); return false }
  }, [remoto.id])

  const alterar = useCallback((campos) => {
    setLocal((x) => ({ ...x, ...campos }))
    pendente.current = { ...(pendente.current || {}), ...campos }
    setSalvo('pendente')
    clearTimeout(timer.current)
    timer.current = setTimeout(salvarAgora, 4000)
  }, [salvarAgora])

  useEffect(() => {
    const aviso = (e) => { if (pendente.current) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', aviso)
    return () => { window.removeEventListener('beforeunload', aviso); salvarAgora() }
  }, [salvarAgora])

  const tam = useMemo(() => tamanhoKB({ c: local.conteudo, p: local.posTextual, r: local.referencias }), [local.conteudo, local.posTextual, local.referencias])
  const modelo = MODELOS[trabalho.tipo] || MODELOS.trabalho
  const [aba, setAba] = useState(remoto.titulo ? 'texto' : 'pre')
  const [comentariosAbertos, setComentariosAbertos] = useState(ehRevisor || remoto.status === 'devolvido')
  const [trecho, setTrecho] = useState('')
  const [enviar, setEnviar] = useState(false)
  const [baixando, setBaixando] = useState(false)
  const comentarios = useComentarios(remoto.id)
  const abertos = comentarios.filter((c) => !c.resolvido).length
  const prep = useMemo(() => prepararDocumento(trabalho), [trabalho.conteudo, trabalho.posTextual, trabalho.referencias]) // eslint-disable-line

  const baixarWord = async () => {
    setBaixando(true)
    try {
      await salvarAgora()
      const blob = await gerarWord(trabalho, escola)
      await salvarArquivo(blob, `${(trabalho.titulo || 'trabalho').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 60).trim() || 'trabalho'}.docx`)
    } catch (e) { alert('Erro ao gerar o Word: ' + e.message) } finally { setBaixando(false) }
  }

  const abas = modelo.artigo ? PARTES_ARTIGO : PARTES

  return (
    <div>
      <div className="sticky top-0 z-30 border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate font-semibold text-slate-800">{trabalho.titulo || '(sem título)'}</span>
              <Selo status={trabalho.status} />
            </div>
            <div className="text-xs text-slate-500">
              {modelo.nome} · {ehDono ? 'você é o autor' : `de ${remoto.ownerNome}`}{perfil.role === 'coordenador' && ' · modo acompanhamento (somente leitura)'}{remoto.teste && ' · trabalho de teste'}
              {podeEditar && <> · {({ salvo: '✓ salvo', pendente: 'alterações não salvas...', salvando: 'salvando...', erro: '⚠ erro ao salvar — verifique a internet' })[salvo]}</>}
              {tam > LIMITE_KB * 0.8 && <span className="ml-2 text-red-600">⚠ trabalho com {tam} KB (limite {LIMITE_KB} KB): reduza as imagens</span>}
            </div>
          </div>
          <button className={btnSec} onClick={() => setComentariosAbertos((v) => !v)}>💬 Comentários {abertos > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-xs">{abertos}</span>}</button>
          <button className={btnSec} onClick={() => { setAba('previa'); window.scrollTo(0, 0) }}>👁 Visualizar / PDF</button>
          <button className={btnSec} onClick={baixarWord} disabled={baixando}>{baixando ? 'Gerando...' : '⬇ Word'}</button>
          {ehDono && !bloqueado && trabalho.status !== 'enviado' && <button className={btnPri} onClick={() => setEnviar(true)}>Enviar para revisão</button>}
          {ehRevisor && <BotoesRevisor trabalho={trabalho} />}
        </div>
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
          {abas.map((p, i) => (
            <button key={p.id} onClick={() => { setAba(p.id); window.scrollTo(0, 0) }}
              className={`flex shrink-0 items-start gap-2 border-b-2 px-3 py-2 text-left ${aba === p.id ? 'border-emerald-700' : 'border-transparent hover:bg-slate-50'}`}>
              <span className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold ${aba === p.id ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'}`}>{i + 1}</span>
              <span>
                <span className={`block text-sm ${aba === p.id ? 'font-semibold text-emerald-800' : 'text-slate-700'}`}>{p.nome}</span>
                <span className="block text-xs text-slate-500">{p.resumo}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {trabalho.reviewNote && (trabalho.status === 'devolvido' || trabalho.status === 'aprovado') && (
        <div className={`mx-auto mt-3 max-w-7xl rounded-lg px-4 py-3 text-sm ${trabalho.status === 'aprovado' ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900'}`}>
          <b>Parecer de {trabalho.reviewerNome}:</b> {trabalho.reviewNote}
        </div>
      )}
      {emRevisao && ehDono && (
        <div className="mx-auto mt-3 flex max-w-7xl flex-wrap items-center gap-3 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-900">
          <span><b>Enviado para revisão{remoto.reviewerNome ? ` de ${remoto.reviewerNome}` : ''}.</b> A edição fica travada até o professor devolver ou aprovar, para que ele revise exatamente a versão enviada.</span>
          <button className="ml-auto rounded border border-amber-400 bg-white px-3 py-1 font-medium hover:bg-amber-100"
            onClick={async () => {
              if (!confirm('Retirar o trabalho da revisão? Ele volta para rascunho e você poderá editar. Depois, envie de novo.')) return
              try { await atualizarTrabalho(remoto.id, { status: 'rascunho' }) } catch (e) { alert('Não foi possível retirar: ' + e.message) }
            }}>Retirar da revisão</button>
        </div>
      )}
      {bloqueado && ehDono && <div className="mx-auto mt-3 max-w-7xl rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-900">Trabalho aprovado: a edição foi travada. Você ainda pode visualizar e baixar.</div>}

      <div className="mx-auto flex max-w-7xl gap-4 p-4">
        <div className="min-w-0 flex-1">
          {aba === 'pre' && <AbaPreTextuais trabalho={trabalho} alterar={alterar} somenteLeitura={!podeEditar} escola={escola} sumario={prep.sumario} />}
          {aba === 'texto' && <AbaTextuais trabalho={trabalho} alterar={alterar} podeEditar={podeEditar} setTrecho={setTrecho} sumario={prep.sumario} />}
          {aba === 'previa' && <PreviaPaginada trabalho={trabalho} escola={escola} extras={<button className={btnSec} onClick={baixarWord} disabled={baixando}>{baixando ? 'Gerando...' : '⬇ Word'}</button>} />}
          {aba === 'pos' && <AbaPosTextuais trabalho={trabalho} alterar={alterar} podeEditar={podeEditar} setTrecho={setTrecho} naoCitadas={prep.naoCitadas} />}
        </div>
        {comentariosAbertos && (
          <PainelComentarios docId={remoto.id} comentarios={comentarios} perfil={perfil} trecho={trecho}
            podeComentar={ehDono || ehRevisor || perfil.role === 'admin'} ehDono={ehDono} onFechar={() => setComentariosAbertos(false)} />
        )}
      </div>

      <DialogoEnviar aberto={enviar} onFechar={() => setEnviar(false)} trabalho={trabalho}
        onEnviar={async (prof) => {
          await salvarAgora()
          await atualizarTrabalho(remoto.id, { reviewerUid: prof.uid, reviewerNome: prof.nome, status: 'enviado' })
          setEnviar(false)
        }} />
    </div>
  )
}

function BotoesRevisor({ trabalho }) {
  const [acao, setAcao] = useState(null)
  const [nota, setNota] = useState('')
  const confirmar = async () => {
    try { await revisarTrabalho(trabalho.id, { status: acao, reviewNote: nota.trim() }); setAcao(null); setNota('') }
    catch (e) { alert('Erro: ' + e.message) }
  }
  return (
    <>
      <button className={`${btnSec} text-red-700`} onClick={() => setAcao('devolvido')}>↩ Devolver com correções</button>
      <button className={btnPri} onClick={() => setAcao('aprovado')}>✓ Aprovar</button>
      <Modal titulo={acao === 'aprovado' ? 'Aprovar trabalho' : 'Devolver com correções'} aberto={!!acao} onFechar={() => setAcao(null)}>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{acao === 'aprovado' ? 'O aluno não poderá mais editar o trabalho.' : 'O aluno verá os seus comentários e poderá corrigir e reenviar.'}</p>
          <Campo rotulo="Parecer geral (opcional)"><textarea rows={4} className={inputCls} value={nota} onChange={(e) => setNota(e.target.value)} /></Campo>
          <div className="flex justify-end gap-2">
            <button className={btnSec} onClick={() => setAcao(null)}>Cancelar</button>
            <button className={btnPri} onClick={confirmar}>Confirmar</button>
          </div>
        </div>
      </Modal>
    </>
  )
}

function DialogoEnviar({ aberto, onFechar, trabalho, onEnviar }) {
  const [profs, setProfs] = useState(null)
  const [sel, setSel] = useState('')
  const [enviando, setEnviando] = useState(false)
  useEffect(() => {
    if (!aberto) return
    setSel(trabalho.reviewerUid || trabalho.professorTurmaUid || '')
    listarProfessores().then(setProfs).catch(() => setProfs([]))
  }, [aberto, trabalho.reviewerUid])
  const prof = (profs || []).find((p) => p.uid === sel)
  return (
    <Modal titulo="Enviar para revisão" aberto={aberto} onFechar={onFechar}>
      <div className="space-y-4">
        <p className="text-sm text-slate-600">O professor escolhido poderá ler o trabalho, fazer comentários e devolver ou aprovar. Enquanto o trabalho estiver em revisão, a edição fica travada; se precisar mudar algo antes, use “Retirar da revisão”.</p>
        {profs === null ? <p className="text-sm text-slate-500">Carregando professores...</p> : (
          <Campo rotulo="Professor(a) revisor(a)">
            <select className={inputCls} value={sel} onChange={(e) => setSel(e.target.value)}>
              <option value="">Escolha...</option>
              {profs.map((p) => <option key={p.uid} value={p.uid}>{p.nome} ({p.email})</option>)}
            </select>
          </Campo>
        )}
        <div className="flex justify-end gap-2">
          <button className={btnSec} onClick={onFechar}>Cancelar</button>
          <button className={btnPri} disabled={!prof || enviando} onClick={async () => { setEnviando(true); try { await onEnviar(prof) } catch (e) { alert('Erro: ' + e.message) } finally { setEnviando(false) } }}>
            {enviando ? 'Enviando...' : 'Enviar'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

function PainelComentarios({ docId, comentarios, perfil, trecho, podeComentar, onFechar }) {
  const [texto, setTexto] = useState('')
  const [usarTrecho, setUsarTrecho] = useState(true)
  const [mostrarResolvidos, setMostrarResolvidos] = useState(false)
  const enviar = async () => {
    if (!texto.trim()) return
    try {
      await comentar(docId, { texto: texto.trim(), trecho: usarTrecho ? trecho.slice(0, 300) : '', authorUid: perfil.uid, authorNome: perfil.nome, authorRole: perfil.role })
      setTexto('')
    } catch (e) { alert('Erro ao comentar: ' + e.message) }
  }
  const vis = comentarios.filter((c) => mostrarResolvidos || !c.resolvido)
  return (
    <aside className="sticky top-28 h-[calc(100vh-8rem)] w-80 shrink-0 overflow-y-auto rounded-xl border bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">Comentários</h3>
        <button onClick={onFechar} className="text-xl text-slate-400 hover:text-slate-700">×</button>
      </div>
      {podeComentar && (
        <div className="mb-3 space-y-2 rounded-lg bg-slate-50 p-2">
          {trecho && (
            <label className="flex gap-2 text-xs text-slate-600">
              <input type="checkbox" checked={usarTrecho} onChange={(e) => setUsarTrecho(e.target.checked)} />
              <span>Sobre o trecho: <span className="trecho-comentado">“{trecho.slice(0, 120)}{trecho.length > 120 ? '…' : ''}”</span></span>
            </label>
          )}
          {!trecho && <p className="text-xs text-slate-500">Dica: selecione um trecho do texto para comentar sobre ele.</p>}
          <textarea rows={3} className={inputCls} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva um comentário..." />
          <button className={`${btnPri} w-full justify-center`} onClick={enviar} disabled={!texto.trim()}>Comentar</button>
        </div>
      )}
      <label className="mb-2 flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" checked={mostrarResolvidos} onChange={(e) => setMostrarResolvidos(e.target.checked)} /> Mostrar resolvidos</label>
      {!vis.length && <p className="text-sm text-slate-400">Nenhum comentário.</p>}
      <ul className="space-y-2">
        {vis.map((c) => (
          <li key={c.id} className={`rounded-lg border p-2 text-sm ${c.resolvido ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <b className="text-slate-700">{c.authorNome}</b><span>{dataBR(c.criadoEm)}</span>
            </div>
            {c.trecho && <p className="mt-1 rounded bg-amber-50 px-1 text-xs italic text-slate-600">“{c.trecho}”</p>}
            <p className="mt-1 whitespace-pre-wrap text-slate-800">{c.texto}</p>
            <div className="mt-1 flex gap-3 text-xs">
              {podeComentar && <button className="text-emerald-700 hover:underline" onClick={() => resolverComentario(docId, c.id, !c.resolvido)}>{c.resolvido ? 'Reabrir' : '✓ Resolvido'}</button>}
              {c.authorUid === perfil.uid && <button className="text-red-600 hover:underline" onClick={() => confirm('Apagar comentário?') && apagarComentario(docId, c.id)}>Apagar</button>}
            </div>
          </li>
        ))}
      </ul>
    </aside>
  )
}
